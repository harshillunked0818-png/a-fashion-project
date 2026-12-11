"use client";

import { useEffect, useState } from "react";
import { CreditCard, RotateCcw, Save, Smartphone, Banknote } from "lucide-react";
import { useStore } from "@/lib/store-context";
import type { StoreSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const { settings, updateSettings, resetStore, hydrated } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);

  useEffect(() => {
    if (hydrated) setForm(settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const save = () => {
    updateSettings(form);
    toast.success("Store settings saved");
  };

  const set = (key: keyof StoreSettings) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const setNum = (key: "freeShippingAbove" | "shippingFee") => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => setForm((f) => ({ ...f, [key]: Number(e.target.value) || 0 }));

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">Owner Control</p>
      <h1 className="mt-1.5 font-serif text-4xl font-bold text-burgundy-dark">Store Settings</h1>
      <p className="mt-1 text-muted-foreground">
        Control what customers see and how they pay — changes apply instantly.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* General */}
        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-burgundy-dark">General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Store name</Label>
              <Input value={form.storeName} onChange={set("storeName")} className="mt-1.5 rounded-xl bg-ivory" />
            </div>
            <div>
              <Label>Announcement bar text</Label>
              <Input value={form.announcement} onChange={set("announcement")} className="mt-1.5 rounded-xl bg-ivory" />
              <p className="mt-1 text-xs text-muted-foreground">
                Shown at the very top of every storefront page.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Free shipping above (₹)</Label>
                <Input type="number" min={0} value={form.freeShippingAbove} onChange={setNum("freeShippingAbove")} className="mt-1.5 rounded-xl bg-ivory" />
              </div>
              <div>
                <Label>Shipping fee (₹)</Label>
                <Input type="number" min={0} value={form.shippingFee} onChange={setNum("shippingFee")} className="mt-1.5 rounded-xl bg-ivory" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payments */}
        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-burgundy-dark">Payment Gateway</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-secondary/70 p-4">
              <span className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-burgundy" />
                <span>
                  <span className="block font-semibold">Card payments</span>
                  <span className="block text-xs text-muted-foreground">Credit / debit cards</span>
                </span>
              </span>
              <Switch
                checked={form.cardEnabled}
                onCheckedChange={(v) => setForm((f) => ({ ...f, cardEnabled: v }))}
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-secondary/70 p-4">
              <span className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-burgundy" />
                <span>
                  <span className="block font-semibold">UPI payments</span>
                  <span className="block text-xs text-muted-foreground">GPay, PhonePe, Paytm…</span>
                </span>
              </span>
              <Switch
                checked={form.upiEnabled}
                onCheckedChange={(v) => setForm((f) => ({ ...f, upiEnabled: v }))}
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-secondary/70 p-4">
              <span className="flex items-center gap-3">
                <Banknote className="h-5 w-5 text-burgundy" />
                <span>
                  <span className="block font-semibold">Cash on Delivery</span>
                  <span className="block text-xs text-muted-foreground">Pay at the door</span>
                </span>
              </span>
              <Switch
                checked={form.codEnabled}
                onCheckedChange={(v) => setForm((f) => ({ ...f, codEnabled: v }))}
              />
            </div>
            <div>
              <Label>Store UPI ID (for receiving payments)</Label>
              <Input value={form.upiId} onChange={set("upiId")} className="mt-1.5 rounded-xl bg-ivory" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button
          onClick={save}
          className="rounded-full bg-burgundy px-7 py-5 font-semibold text-ivory shadow-md shadow-burgundy/25 hover:bg-burgundy-dark"
        >
          <Save className="h-4 w-4" /> Save Settings
        </Button>

        <Separator orientation="vertical" className="hidden h-8 sm:block" />

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="rounded-full border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              <RotateCcw className="h-4 w-4" /> Reset Demo Store
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl bg-ivory">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-serif text-burgundy-dark">
                Reset the store?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This restores the original catalogue, clears your cart and orders, and resets all
                settings and sales history. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  resetStore();
                  toast.success("Store reset to demo data");
                }}
              >
                Reset Store
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
