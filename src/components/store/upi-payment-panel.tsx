"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  QrCode,
  ScanLine,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { buildUpiAppUrl, buildUpiUrl, isMobileDevice, UPI_APPS, type UpiApp } from "@/lib/upi";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface UpiPaymentPanelProps {
  /** Payable amount in INR */
  amount: number;
  /** Store UPI ID (VPA) from settings */
  payeeVpa: string;
  /** Store name shown as payee in the UPI app */
  payeeName: string;
  /** Unique transaction reference for this order */
  transactionRef: string;
  /** Called when the customer confirms they have paid */
  onPaid: () => void;
  /** Called when the customer cancels the UPI payment */
  onCancel: () => void;
}

type Tab = "qr" | "app";

export function UpiPaymentPanel({
  amount,
  payeeVpa,
  payeeName,
  transactionRef,
  onPaid,
  onCancel,
}: UpiPaymentPanelProps) {
  const [tab, setTab] = useState<Tab>("qr");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [launchedApp, setLaunchedApp] = useState<string | null>(null);

  const request = useMemo(
    () => ({
      payeeVpa,
      payeeName,
      amount,
      note: `Payment for order ${transactionRef}`,
      transactionRef,
    }),
    [payeeVpa, payeeName, amount, transactionRef]
  );

  const upiUrl = useMemo(() => buildUpiUrl(request), [request]);

  // On phones, default to the app deep-link tab; on desktop, the QR scanner.
  useEffect(() => {
    if (isMobileDevice()) setTab("app");
  }, []);

  // Generate the scannable UPI QR for this exact amount + payee.
  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(upiUrl, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#0B3B4D", light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [upiUrl]);

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(payeeVpa);
      setCopied(true);
      toast.success("UPI ID copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — please note the UPI ID below");
    }
  };

  const openApp = (app: UpiApp) => {
    setLaunchedApp(app.label);
    window.location.href = buildUpiAppUrl(request, app);
    toast.info(`Opening ${app.label}… complete your payment there, then come back.`);
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border/70">
      {/* Header */}
      <div className="flex items-center justify-between bg-aqua-dark px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Smartphone className="h-5 w-5 text-white" />
          </span>
          <div>
            <p className="font-serif text-lg leading-tight font-bold text-white">Pay with UPI</p>
            <p className="text-xs text-white/70">GPay · PhonePe · Paytm · BHIM</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold tracking-wider text-white/60 uppercase">
            Amount payable
          </p>
          <p className="font-serif text-xl leading-tight font-bold text-white">
            {formatINR(amount)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 px-5 pt-5 sm:px-6">
        <button
          type="button"
          onClick={() => setTab("qr")}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all",
            tab === "qr"
              ? "bg-aqua text-white shadow-md shadow-black/20"
              : "bg-secondary text-foreground/70 hover:text-coral-dark"
          )}
        >
          <QrCode className="h-4 w-4" />
          Scan QR Code
        </button>
        <button
          type="button"
          onClick={() => setTab("app")}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all",
            tab === "app"
              ? "bg-aqua text-white shadow-md shadow-black/20"
              : "bg-secondary text-foreground/70 hover:text-coral-dark"
          )}
        >
          <Smartphone className="h-4 w-4" />
          Pay with UPI App
        </button>
      </div>

      <div className="px-5 py-6 sm:px-6">
        {tab === "qr" ? (
          <div className="flex flex-col items-center text-center">
            <div className="relative rounded-3xl bg-white p-4 ring-1 ring-border shadow-sm">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`UPI QR code to pay ${formatINR(amount)} to ${payeeName}`}
                  className="h-auto w-56 max-w-[70vw] sm:h-64 sm:w-64"
                />
              ) : (
                <div className="flex h-56 w-56 max-w-[70vw] items-center justify-center sm:h-64 sm:w-64">
                  <Loader2 className="h-8 w-8 animate-spin text-aqua" />
                </div>
              )}
              <span className="absolute -top-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-coral text-white shadow-md">
                <ScanLine className="h-4.5 w-4.5" />
              </span>
            </div>

            <p className="mt-5 max-w-sm text-sm text-muted-foreground">
              Open any UPI app (GPay, PhonePe, Paytm…) and scan this code with{" "}
              <span className="font-semibold text-foreground">{formatINR(amount)}</span> already
              filled in — just enter your PIN to pay.
            </p>

            <div className="mt-4 flex w-full max-w-sm items-center justify-between gap-2 rounded-2xl bg-secondary/70 px-4 py-3">
              <div className="min-w-0 text-left">
                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Paying to
                </p>
                <p className="truncate text-sm font-bold text-aqua-dark">{payeeName}</p>
                <p className="truncate text-xs text-muted-foreground">{payeeVpa}</p>
              </div>
              <button
                type="button"
                onClick={copyUpiId}
                className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-card px-3.5 py-1.5 text-xs font-semibold text-coral-dark ring-1 ring-coral/40 transition-colors hover:bg-coral/10 sm:min-h-9"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy UPI ID"}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-center text-sm text-muted-foreground">
              Tap your UPI app below — it opens with{" "}
              <span className="font-semibold text-foreground">{formatINR(amount)}</span> pre-filled
              to <span className="font-semibold text-foreground">{payeeName}</span>. You only need
              to enter your PIN.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {UPI_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app)}
                  className="group flex items-center gap-3 rounded-2xl p-4 text-left text-white shadow-md transition-transform hover:scale-[1.02] active:scale-[0.99]"
                  style={{ backgroundColor: app.color }}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{app.label}</span>
                    <span className="block text-xs text-white/80">
                      {launchedApp === app.label ? "Opening…" : "Tap to pay"}
                    </span>
                  </span>
                  <ExternalLink className="h-4 w-4 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              On a computer? Switch to the <span className="font-semibold">Scan QR</span> tab and
              pay from your phone.
            </p>
          </div>
        )}

        {/* Confirm / cancel */}
        <div className="mt-6 space-y-3 border-t border-border/70 pt-5">
          <Button
            type="button"
            onClick={onPaid}
            className="w-full rounded-full bg-aqua py-6 text-base font-bold text-white shadow-lg shadow-black/20 hover:bg-aqua-dark"
          >
            <Check className="h-5 w-5" />
            I&apos;ve Completed the Payment
          </Button>
          <button
            type="button"
            onClick={onCancel}
            className="mx-auto flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-destructive"
          >
            <X className="h-4 w-4" />
            Cancel UPI payment
          </button>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-coral" />
            Secured by UPI · Ref {transactionRef}
          </p>
        </div>
      </div>
    </div>
  );
}
