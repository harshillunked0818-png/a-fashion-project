"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import type { Order, PaymentMethod } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { UpiPaymentPanel } from "@/components/store/upi-payment-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Step = "details" | "upi" | "processing" | "success";

function formatCardNumber(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(v: string) {
  const digits = v.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return digits.slice(0, 2) + "/" + digits.slice(2);
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, placeOrder, validateDiscount, settings } = useStore();

  const [step, setStep] = useState<Step>("details");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [upiRef, setUpiRef] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(
    null
  );

  const discountAmount = appliedCoupon
    ? Math.round((cartSubtotal * appliedCoupon.percent) / 100)
    : 0;
  const shipping =
    cartSubtotal === 0 || cartSubtotal - discountAmount >= settings.freeShippingAbove
      ? 0
      : settings.shippingFee;
  const total = Math.max(0, cartSubtotal - discountAmount + shipping);

  const paymentOptions = useMemo(
    () =>
      [
        {
          id: "card" as PaymentMethod,
          label: "Credit / Debit Card",
          desc: "Visa, Mastercard, RuPay · Secure gateway",
          icon: CreditCard,
          enabled: settings.cardEnabled,
        },
        {
          id: "upi" as PaymentMethod,
          label: "UPI",
          desc: "GPay, PhonePe, Paytm & more",
          icon: Smartphone,
          enabled: settings.upiEnabled,
        },
        {
          id: "cod" as PaymentMethod,
          label: "Cash on Delivery",
          desc: "Pay when your order arrives",
          icon: Banknote,
          enabled: settings.codEnabled,
        },
      ].filter((o) => o.enabled),
    [settings]
  );

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: "" }));
  };

  const applyCoupon = () => {
    const code = couponInput.trim();
    if (!code) return;
    const found = validateDiscount(code);
    if (found) {
      setAppliedCoupon({ code: found.code, percent: found.percent });
      toast.success(`${found.code} applied — ${found.percent}% off`);
    } else {
      toast.error("That code isn't valid. Try WELCOME10");
    }
  };

  const validate = (): boolean => {
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = "Please enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = "Enter a valid email";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, "")))
      er.phone = "Enter a valid 10-digit mobile number";
    if (form.address.trim().length < 8) er.address = "Please enter your full address";
    if (form.city.trim().length < 2) er.city = "Enter your city";
    if (!/^\d{6}$/.test(form.pincode.trim())) er.pincode = "Enter a 6-digit PIN code";

    if (payment === "card") {
      if (card.number.replace(/\s/g, "").length !== 16)
        er.cardNumber = "Enter a valid 16-digit card number";
      if (card.name.trim().length < 2) er.cardName = "Name on card is required";
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) er.cardExpiry = "MM/YY";
      if (card.cvv.length !== 3) er.cardCvv = "3-digit CVV";
    }
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const buildOrder = (ref?: string): Order => ({
    id: "AFP" + Date.now().toString(36).toUpperCase().slice(-8),
    customerName: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    city: form.city.trim(),
    pincode: form.pincode.trim(),
    items: cart.map((c) => ({ ...c })),
    subtotal: cartSubtotal,
    discount: discountAmount,
    discountCode: appliedCoupon?.code,
    shipping,
    total,
    paymentMethod: payment,
    paymentStatus: payment === "cod" ? "COD" : "Paid",
    upiTransactionRef: ref,
    status: "Pending",
    createdAt: new Date().toISOString(),
  });

  const finalizeOrder = (order: Order) => {
    placeOrder(order);
    clearCart();
    setPlacedOrder(order);
    setStep("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePay = () => {
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    // UPI goes through the gateway panel (QR scanner + app deep links)
    if (payment === "upi") {
      setUpiRef("AFP" + Date.now().toString(36).toUpperCase().slice(-8));
      setStep("upi");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setStep("processing");
    window.setTimeout(() => finalizeOrder(buildOrder()), 1800);
  };

  const handleUpiPaid = () => {
    setStep("processing");
    window.setTimeout(() => finalizeOrder(buildOrder(upiRef)), 1200);
  };

  /* ---------- SUCCESS ---------- */
  if (step === "success" && placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] bg-card p-8 text-center shadow-lg ring-1 ring-border/70 sm:p-12">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-coral/15">
            <CheckCircle2 className="h-11 w-11 text-coral" />
          </span>
          <h1 className="mt-6 font-serif text-4xl font-bold text-aqua-dark">
            Order placed, {placedOrder.customerName.split(" ")[0]}!
          </h1>
          <p className="mt-3 text-muted-foreground">
            Thank you for shopping with A Fashion Project. A confirmation has been sent to{" "}
            <span className="font-semibold text-foreground">{placedOrder.email}</span>.
          </p>

          <div className="mx-auto mt-8 max-w-md space-y-3 rounded-2xl bg-secondary/70 p-5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-bold text-aqua-dark">{placedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items</span>
              <span className="font-semibold">
                {placedOrder.items.reduce((s, i) => s + i.qty, 0)} item(s)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-semibold">
                {placedOrder.paymentMethod === "card"
                  ? "Card"
                  : placedOrder.paymentMethod === "upi"
                    ? "UPI"
                    : "Cash on Delivery"}{" "}
                · {placedOrder.paymentStatus}
              </span>
            </div>
            {placedOrder.upiTransactionRef && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">UPI Transaction Ref</span>
                <span className="font-semibold">{placedOrder.upiTransactionRef}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Deliver to</span>
              <span className="text-right font-semibold">
                {placedOrder.city} — {placedOrder.pincode}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-base">
              <span className="font-semibold">Total</span>
              <span className="font-bold text-aqua-dark">{formatINR(placedOrder.total)}</span>
            </div>
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Truck className="h-4 w-4 text-coral" />
            Estimated delivery in 3–5 business days. Track it anytime from your order email.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="rounded-full bg-aqua px-7 py-5 font-semibold text-white hover:bg-aqua-dark"
            >
              <Link href="/shop">Continue Shopping</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-coral/40 px-7 py-5 font-semibold text-coral-dark hover:bg-secondary"
            >
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- UPI GATEWAY ---------- */
  if (step === "upi") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">
          UPI Payment Gateway
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-aqua-dark">Complete your payment</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Scan the QR code with any UPI app, or open your UPI app directly — the amount is already
          filled in, just enter your PIN.
        </p>

        <div className="mt-8">
          <UpiPaymentPanel
            amount={total}
            payeeVpa={settings.upiId}
            payeeName={settings.storeName}
            transactionRef={upiRef}
            onPaid={handleUpiPaid}
            onCancel={() => {
              setStep("details");
              toast.info("UPI payment cancelled — your bag is unchanged.");
            }}
          />
        </div>
      </div>
    );
  }

  /* ---------- EMPTY CART ---------- */
  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
          <CreditCard className="h-9 w-9 text-coral/60" />
        </span>
        <h1 className="font-serif text-3xl font-bold text-aqua-dark">Your bag is empty</h1>
        <p className="text-muted-foreground">
          Add something beautiful first — checkout will be right here waiting.
        </p>
        <Button
          asChild
          className="rounded-full bg-aqua px-7 py-5 font-semibold text-white hover:bg-aqua-dark"
          onClick={() => router.push("/shop")}
        >
          <Link href="/shop">Browse the Collection</Link>
        </Button>
      </div>
    );
  }

  /* ---------- CHECKOUT FORM ---------- */
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-32 sm:px-6 lg:px-8 lg:pb-10">
      <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">Secure Checkout</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-aqua-dark sm:text-5xl">
        Almost yours
      </h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Lock className="h-4 w-4 text-coral" />
        Payments are encrypted and processed securely. We never store your card details.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        {/* Left: details + payment */}
        <div className="space-y-6">
          {/* Delivery */}
          <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/70 sm:p-8">
            <h2 className="flex items-center gap-2.5 font-serif text-2xl font-semibold text-aqua-dark">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">
                1
              </span>
              Delivery Details
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={set("name")}
                  placeholder="e.g. Ananya Sharma"
                  className="mt-1.5 rounded-xl"
                />
                {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={set("email")}
                  placeholder="you@example.com"
                  className="mt-1.5 rounded-xl"
                />
                {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
              </div>
              <div>
                <Label htmlFor="phone">Mobile number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={set("phone")}
                  placeholder="10-digit mobile"
                  inputMode="tel"
                  className="mt-1.5 rounded-xl"
                />
                {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={set("address")}
                  placeholder="Flat, street, landmark…"
                  className="mt-1.5 rounded-xl"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-destructive">{errors.address}</p>
                )}
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={set("city")}
                  placeholder="Mumbai"
                  className="mt-1.5 rounded-xl"
                />
                {errors.city && <p className="mt-1 text-xs text-destructive">{errors.city}</p>}
              </div>
              <div>
                <Label htmlFor="pincode">PIN code</Label>
                <Input
                  id="pincode"
                  value={form.pincode}
                  onChange={set("pincode")}
                  placeholder="400050"
                  inputMode="numeric"
                  className="mt-1.5 rounded-xl"
                />
                {errors.pincode && (
                  <p className="mt-1 text-xs text-destructive">{errors.pincode}</p>
                )}
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/70 sm:p-8">
            <h2 className="flex items-center gap-2.5 font-serif text-2xl font-semibold text-aqua-dark">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">
                2
              </span>
              Payment Method
            </h2>

            <div className="mt-6 space-y-3">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const selected = payment === opt.id;
                return (
                  <div
                    key={opt.id}
                    className={cn(
                      "rounded-2xl ring-1 transition-all",
                      selected
                        ? "bg-secondary/60 ring-coral"
                        : "bg-card ring-border hover:ring-coral/40"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setPayment(opt.id)}
                      className="flex min-h-16 w-full items-center gap-4 p-4 text-left"
                    >
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                          selected ? "bg-aqua text-white" : "bg-secondary text-aqua-dark"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold text-aqua-dark">{opt.label}</span>
                        <span className="block text-sm text-muted-foreground">{opt.desc}</span>
                      </span>
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full ring-2",
                          selected ? "ring-coral" : "ring-border"
                        )}
                      >
                        {selected && <span className="h-2.5 w-2.5 rounded-full bg-coral" />}
                      </span>
                    </button>

                    {selected && opt.id === "card" && (
                      <div className="grid gap-4 border-t border-border/70 p-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <Label htmlFor="cardNumber">Card number</Label>
                          <Input
                            id="cardNumber"
                            value={card.number}
                            onChange={(e) => {
                              setCard((c) => ({ ...c, number: formatCardNumber(e.target.value) }));
                              setErrors((er) => ({ ...er, cardNumber: "" }));
                            }}
                            placeholder="1234 5678 9012 3456"
                            inputMode="numeric"
                            className="mt-1.5 rounded-xl bg-card"
                          />
                          {errors.cardNumber && (
                            <p className="mt-1 text-xs text-destructive">{errors.cardNumber}</p>
                          )}
                        </div>
                        <div className="sm:col-span-2">
                          <Label htmlFor="cardName">Name on card</Label>
                          <Input
                            id="cardName"
                            value={card.name}
                            onChange={(e) => {
                              setCard((c) => ({ ...c, name: e.target.value }));
                              setErrors((er) => ({ ...er, cardName: "" }));
                            }}
                            placeholder="As printed on card"
                            className="mt-1.5 rounded-xl bg-card"
                          />
                          {errors.cardName && (
                            <p className="mt-1 text-xs text-destructive">{errors.cardName}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="cardExpiry">Expiry (MM/YY)</Label>
                          <Input
                            id="cardExpiry"
                            value={card.expiry}
                            onChange={(e) => {
                              setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }));
                              setErrors((er) => ({ ...er, cardExpiry: "" }));
                            }}
                            placeholder="12/28"
                            inputMode="numeric"
                            className="mt-1.5 rounded-xl bg-card"
                          />
                          {errors.cardExpiry && (
                            <p className="mt-1 text-xs text-destructive">{errors.cardExpiry}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="cardCvv">CVV</Label>
                          <Input
                            id="cardCvv"
                            type="password"
                            value={card.cvv}
                            onChange={(e) => {
                              setCard((c) => ({
                                ...c,
                                cvv: e.target.value.replace(/\D/g, "").slice(0, 3),
                              }));
                              setErrors((er) => ({ ...er, cardCvv: "" }));
                            }}
                            placeholder="•••"
                            inputMode="numeric"
                            className="mt-1.5 rounded-xl bg-card"
                          />
                          {errors.cardCvv && (
                            <p className="mt-1 text-xs text-destructive">{errors.cardCvv}</p>
                          )}
                        </div>
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground sm:col-span-2">
                          <ShieldCheck className="h-3.5 w-3.5 text-coral" />
                          Demo gateway — use any 16-digit number, e.g. 4242 4242 4242 4242.
                        </p>
                      </div>
                    )}

                    {selected && opt.id === "upi" && (
                      <div className="border-t border-border/70 p-4">
                        <p className="text-sm text-muted-foreground">
                          Pay <span className="font-bold text-aqua-dark">{formatINR(total)}</span>{" "}
                          instantly — scan the QR code with any UPI app, or tap to open GPay /
                          PhonePe / Paytm directly with the amount pre-filled. You&apos;ll only
                          need to enter your UPI PIN.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {["GPay", "PhonePe", "Paytm", "BHIM"].map((app) => (
                            <span
                              key={app}
                              className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-aqua-dark"
                            >
                              {app}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {selected && opt.id === "cod" && (
                      <div className="border-t border-border/70 p-4">
                        <p className="text-sm text-muted-foreground">
                          Pay <span className="font-bold text-aqua-dark">{formatINR(total)}</span>{" "}
                          in cash (or UPI) when your order is delivered. Please keep exact change
                          handy.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: summary */}
        <aside className="h-fit rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/70 lg:sticky lg:top-32">
          <h2 className="font-serif text-2xl font-semibold text-aqua-dark">Order Summary</h2>

          <ul className="mt-5 space-y-4">
            {cart.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-coral">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.color} · {item.size} · Qty {item.qty}
                  </p>
                </div>
                <p className="text-sm font-bold text-aqua-dark">
                  {formatINR(item.price * item.qty)}
                </p>
              </li>
            ))}
          </ul>

          <Separator className="my-5" />

          {/* Coupon */}
          {appliedCoupon ? (
            <div className="flex items-center justify-between rounded-2xl bg-coral/15 px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-coral-dark">
                <BadgePercent className="h-4 w-4" />
                {appliedCoupon.code} · {appliedCoupon.percent}% off applied
              </span>
              <button
                type="button"
                onClick={() => setAppliedCoupon(null)}
                className="flex min-h-11 items-center px-2 text-xs font-semibold text-destructive hover:underline"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Discount code (try WELCOME10)"
                className="min-h-11 rounded-full bg-card uppercase"
                onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
              />
              <Button
                type="button"
                onClick={applyCoupon}
                variant="outline"
                className="min-h-11 shrink-0 rounded-full border-coral/40 font-semibold text-coral hover:bg-secondary"
              >
                Apply
              </Button>
            </div>
          )}

          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold">{formatINR(cartSubtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-coral">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="font-semibold">−{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-semibold">
                {shipping === 0 ? (
                  <span className="text-coral">FREE</span>
                ) : (
                  formatINR(shipping)
                )}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg">
              <span className="font-bold text-aqua-dark">Total</span>
              <span className="font-bold text-aqua-dark">{formatINR(total)}</span>
            </div>
          </div>

          <Button
            onClick={handlePay}
            disabled={step === "processing"}
            className="mt-6 hidden min-h-12 w-full rounded-full bg-aqua py-6 text-base font-bold text-white shadow-lg shadow-black/20 hover:bg-aqua-dark disabled:opacity-70 lg:inline-flex"
          >
            {step === "processing" ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing payment…
              </>
            ) : payment === "cod" ? (
              <>
                <Banknote className="h-5 w-5" />
                Place Order · Pay {formatINR(total)} on Delivery
              </>
            ) : payment === "upi" ? (
              <>
                <Smartphone className="h-5 w-5" />
                Pay {formatINR(total)} with UPI
              </>
            ) : (
              <>
                <Lock className="h-5 w-5" />
                Pay {formatINR(total)} Securely
              </>
            )}
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-coral" />
            256-bit encrypted · PCI-DSS compliant gateway
          </p>
        </aside>
      </div>

      {/* Mobile sticky pay bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(11,59,77,0.12)] backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 shrink-0">
            <p className="text-[11px] leading-tight font-semibold tracking-wider text-muted-foreground uppercase">
              Total
            </p>
            <p className="text-lg leading-tight font-bold text-aqua-dark">{formatINR(total)}</p>
          </div>
          <Button
            onClick={handlePay}
            disabled={step === "processing"}
            className="min-h-12 flex-1 rounded-full bg-aqua text-base font-bold text-white shadow-lg shadow-black/20 hover:bg-aqua-dark disabled:opacity-70"
          >
            {step === "processing" ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing…
              </>
            ) : payment === "cod" ? (
              <>
                <Banknote className="h-5 w-5" />
                Place Order · Pay on Delivery
              </>
            ) : payment === "upi" ? (
              <>
                <Smartphone className="h-5 w-5" />
                Pay with UPI
              </>
            ) : (
              <>
                <Lock className="h-5 w-5" />
                Pay Securely
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
