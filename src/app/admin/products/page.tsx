"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store-context";
import type { Category, Product } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const EMPTY_FORM = {
  name: "",
  tagline: "",
  description: "",
  category: "Women" as Category,
  price: "",
  compareAtPrice: "",
  image: "",
  colors: "",
  sizes: "",
  stock: "10",
  featured: false,
  isNew: false,
  bestseller: false,
  fabric: "",
  care: "",
};

export default function AdminProductsPage() {
  const { products, upsertProduct, deleteProduct, hydrated } = useStore();
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q)
    );
  }, [products, query]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      category: p.category,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
      image: p.image,
      colors: p.colors.join(", "),
      sizes: p.sizes.join(", "),
      stock: String(p.stock),
      featured: p.featured,
      isNew: !!p.isNew,
      bestseller: !!p.bestseller,
      fabric: p.fabric ?? "",
      care: p.care ?? "",
    });
    setDialogOpen(true);
  };

  const save = () => {
    const price = Number(form.price);
    if (!form.name.trim()) return toast.error("Product name is required");
    if (!form.image.trim()) return toast.error("Image URL is required");
    if (!price || price <= 0) return toast.error("Enter a valid price");

    const product: Product = {
      id: editing?.id ?? `p${Date.now()}`,
      name: form.name.trim(),
      tagline: form.tagline.trim() || "A one-of-a-kind piece",
      description: form.description.trim(),
      category: form.category,
      price,
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      image: form.image.trim(),
      gallery: editing?.gallery?.length ? editing.gallery : [form.image.trim()],
      colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
      stock: Math.max(0, Number(form.stock) || 0),
      rating: editing?.rating ?? 4.8,
      reviews: editing?.reviews ?? 0,
      featured: form.featured,
      isNew: form.isNew,
      bestseller: form.bestseller,
      fabric: form.fabric.trim() || undefined,
      care: form.care.trim() || undefined,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    if (product.colors.length === 0) product.colors = ["Ivory"];
    if (product.sizes.length === 0) product.sizes = ["M"];

    upsertProduct(product);
    toast.success(editing ? "Product updated" : "Product added to the store");
    setDialogOpen(false);
  };

  const set = (key: keyof typeof EMPTY_FORM) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">
            Owner Control
          </p>
          <h1 className="mt-1.5 font-serif text-4xl font-bold text-aqua-dark">
            Products &amp; Stock
          </h1>
          <p className="mt-1 text-muted-foreground">
            {products.length} pieces in the catalogue. Changes appear in the store instantly.
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="min-h-11 w-full rounded-full bg-aqua text-white shadow-md shadow-black/25 hover:bg-aqua-dark sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="relative mt-6 w-full max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products…"
          className="min-h-11 rounded-full bg-card pl-10"
        />
      </div>

      {!hydrated ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-card px-6 py-16 text-center ring-1 ring-border/70">
          <p className="font-serif text-2xl font-semibold text-aqua-dark">No pieces found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another search, or add your first product.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex gap-4 rounded-3xl bg-card p-4 shadow-sm ring-1 ring-border/70"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.image}
                alt={p.name}
                className="h-28 w-22 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate font-serif text-lg font-semibold text-aqua-dark">
                    {p.name}
                  </p>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11 rounded-full text-coral hover:bg-secondary sm:h-9 sm:w-9"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11 rounded-full text-destructive hover:bg-destructive/10 sm:h-9 sm:w-9"
                      onClick={() => setToDelete(p)}
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs font-semibold tracking-wide text-coral-dark uppercase">
                  {p.category}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-bold text-aqua-dark">{formatINR(p.price)}</span>
                  {p.compareAtPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatINR(p.compareAtPrice)}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge
                    className={cn(
                      "rounded-full",
                      p.stock === 0
                        ? "bg-destructive text-destructive-foreground"
                        : p.stock <= 5
                          ? "bg-coral text-white"
                          : "bg-coral/15 text-coral-dark"
                    )}
                  >
                    {p.stock === 0 ? "Sold out" : `${p.stock} in stock`}
                  </Badge>
                  {p.featured && (
                    <Badge className="rounded-full bg-aqua text-white">
                      <Sparkles className="mr-1 h-3 w-3" /> Featured
                    </Badge>
                  )}
                  {p.isNew && (
                    <Badge variant="secondary" className="rounded-full">
                      New
                    </Badge>
                  )}
                  {p.bestseller && (
                    <Badge variant="secondary" className="rounded-full">
                      Bestseller
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl bg-card sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-aqua-dark">
              {editing ? "Edit Product" : "Add a New Piece"}
            </DialogTitle>
            <DialogDescription>
              Fill in the details — it goes live in the store the moment you save.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Product name *</Label>
              <Input value={form.name} onChange={set("name")} placeholder="e.g. Scarlet Silk Slip Dress" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div className="sm:col-span-2">
              <Label>Tagline</Label>
              <Input value={form.tagline} onChange={set("tagline")} placeholder="e.g. Liquid light, poured over you" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={set("description")} rows={3} placeholder="Tell the story of this piece…" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v as Category }))}
              >
                <SelectTrigger className="mt-1.5 rounded-xl bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Women">Women</SelectItem>
                  <SelectItem value="Men">Men</SelectItem>
                  <SelectItem value="Accessories">Accessories</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Stock quantity</Label>
              <Input type="number" min={0} value={form.stock} onChange={set("stock")} className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div>
              <Label>Price (₹) *</Label>
              <Input type="number" min={0} value={form.price} onChange={set("price")} placeholder="8999" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div>
              <Label>Compare-at price (₹)</Label>
              <Input type="number" min={0} value={form.compareAtPrice} onChange={set("compareAtPrice")} placeholder="12999 (optional)" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div className="sm:col-span-2">
              <Label>Image URL *</Label>
              <Input value={form.image} onChange={set("image")} placeholder="https://images.unsplash.com/…" className="mt-1.5 rounded-xl bg-card" />
              {form.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image} alt="Preview" className="mt-2 h-32 w-full rounded-xl object-cover" />
              )}
            </div>
            <div>
              <Label>Colours (comma separated)</Label>
              <Input value={form.colors} onChange={set("colors")} placeholder="Burgundy, Ivory, Noir" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div>
              <Label>Sizes (comma separated)</Label>
              <Input value={form.sizes} onChange={set("sizes")} placeholder="XS, S, M, L, XL" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div>
              <Label>Fabric</Label>
              <Input value={form.fabric} onChange={set("fabric")} placeholder="100% Mulberry silk" className="mt-1.5 rounded-xl bg-card" />
            </div>
            <div>
              <Label>Care instructions</Label>
              <Input value={form.care} onChange={set("care")} placeholder="Dry clean only" className="mt-1.5 rounded-xl bg-card" />
            </div>

            <div className="flex flex-wrap gap-6 rounded-2xl bg-secondary/70 p-4 sm:col-span-2">
              <label className="flex items-center gap-2.5 text-sm font-medium">
                <Switch checked={form.featured} onCheckedChange={(v) => setForm((f) => ({ ...f, featured: v }))} />
                Featured piece
              </label>
              <label className="flex items-center gap-2.5 text-sm font-medium">
                <Switch checked={form.isNew} onCheckedChange={(v) => setForm((f) => ({ ...f, isNew: v }))} />
                New arrival
              </label>
              <label className="flex items-center gap-2.5 text-sm font-medium">
                <Switch checked={form.bestseller} onCheckedChange={(v) => setForm((f) => ({ ...f, bestseller: v }))} />
                Bestseller
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button className="rounded-full bg-aqua text-white hover:bg-aqua-dark" onClick={save}>
              {editing ? "Save Changes" : "Add Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent className="rounded-3xl bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-aqua-dark">
              Delete “{toDelete?.name}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This piece will be removed from the store immediately. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (toDelete) {
                  deleteProduct(toDelete.id);
                  toast.success("Product deleted");
                }
                setToDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
