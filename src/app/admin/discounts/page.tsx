"use client";

import { useState } from "react";
import { BadgePercent, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store-context";
import type { DiscountCode } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminDiscountsPage() {
  const { discounts, upsertDiscount, deleteDiscount, hydrated } = useStore();
  const [form, setForm] = useState({ code: "", percent: "", description: "" });

  const create = () => {
    const code = form.code.trim().toUpperCase();
    const percent = Number(form.percent);
    if (!code) return toast.error("Enter a discount code");
    if (!percent || percent <= 0 || percent > 90)
      return toast.error("Percent must be between 1 and 90");
    upsertDiscount({
      code,
      percent,
      active: true,
      description: form.description.trim() || `${percent}% off`,
    });
    toast.success(`Code ${code} is live`);
    setForm({ code: "", percent: "", description: "" });
  };

  const toggle = (d: DiscountCode) => {
    upsertDiscount({ ...d, active: !d.active });
    toast.success(d.active ? `${d.code} paused` : `${d.code} activated`);
  };

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">Owner Control</p>
      <h1 className="mt-1.5 font-serif text-4xl font-bold text-burgundy-dark">Discount Codes</h1>
      <p className="mt-1 text-muted-foreground">
        Create promo codes customers can apply at checkout. Toggle them on or off anytime.
      </p>

      {/* Create form */}
      <Card className="mt-6 rounded-3xl border-border/70 bg-card shadow-sm">
        <CardContent className="p-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-burgundy-dark">
            <BadgePercent className="h-5 w-5 text-burgundy" /> New Discount Code
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_140px_1fr_auto] sm:items-end">
            <div>
              <Label>Code</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="e.g. FESTIVE25"
                className="mt-1.5 rounded-xl bg-ivory uppercase"
              />
            </div>
            <div>
              <Label>Percent off</Label>
              <Input
                type="number"
                min={1}
                max={90}
                value={form.percent}
                onChange={(e) => setForm((f) => ({ ...f, percent: e.target.value }))}
                placeholder="20"
                className="mt-1.5 rounded-xl bg-ivory"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="20% off sitewide"
                className="mt-1.5 rounded-xl bg-ivory"
              />
            </div>
            <Button
              onClick={create}
              className="rounded-full bg-burgundy px-6 text-ivory shadow-md shadow-burgundy/25 hover:bg-burgundy-dark"
            >
              <Plus className="h-4 w-4" /> Create
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {!hydrated ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
      ) : discounts.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-card px-6 py-16 text-center ring-1 ring-border/70">
          <BadgePercent className="mx-auto h-10 w-10 text-burgundy/50" />
          <p className="mt-3 font-serif text-2xl font-semibold text-burgundy-dark">
            No discount codes yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first code above — try WELCOME10 for new customers.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {discounts.map((d) => (
            <div
              key={d.code}
              className="flex flex-wrap items-center gap-4 rounded-3xl bg-card p-5 shadow-sm ring-1 ring-border/70"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-burgundy/10">
                <BadgePercent className="h-6 w-6 text-burgundy" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-bold tracking-wide text-burgundy-dark">
                    {d.code}
                  </span>
                  <Badge className="rounded-full bg-gold text-burgundy-dark">
                    {d.percent}% OFF
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={
                      d.active
                        ? "rounded-full bg-emerald-700/10 text-emerald-800"
                        : "rounded-full bg-muted text-muted-foreground"
                    }
                  >
                    {d.active ? "Active" : "Paused"}
                  </Badge>
                </p>
                <p className="text-sm text-muted-foreground">{d.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <Switch checked={d.active} onCheckedChange={() => toggle(d)} aria-label={`Toggle ${d.code}`} />
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    deleteDiscount(d.code);
                    toast.success(`${d.code} deleted`);
                  }}
                  aria-label={`Delete ${d.code}`}
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
