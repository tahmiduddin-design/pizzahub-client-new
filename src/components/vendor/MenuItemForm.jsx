"use client";

import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { uploadImageToImgBB } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const selectClass =
  "flex h-10 w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900";

// Shared create/edit form for vendor menu items. If a new image file is
// chosen it is uploaded through Express to ImgBB first; otherwise the
// pasted/existing image URL is used.
export default function MenuItemForm({
  initialItem = null,
  submitLabel = "Save Menu Item",
  onSubmit,
  submitting = false,
}) {
  const [name, setName] = useState(initialItem?.name || "");
  const [description, setDescription] = useState(initialItem?.description || "");
  const [price, setPrice] = useState(initialItem?.price ?? "");
  const [category, setCategory] = useState(initialItem?.category || MENU_CATEGORIES[0]);
  const [location, setLocation] = useState(initialItem?.location || "");
  const [imageUrl, setImageUrl] = useState(initialItem?.image || "");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(initialItem?.image || "");
  const [isActive, setIsActive] = useState(initialItem ? initialItem.isActive !== false : true);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) return toast.error("Name is required.");
    const priceValue = Number(price);
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      return toast.error("Price must be a positive number.");
    }
    if (!MENU_CATEGORIES.includes(category)) {
      return toast.error("Please choose a valid category.");
    }
    if (!location.trim()) return toast.error("Location is required.");

    let finalImageUrl = imageUrl.trim();
    if (imageFile) {
      setUploading(true);
      try {
        finalImageUrl = await uploadImageToImgBB(imageFile);
      } catch (err) {
        setUploading(false);
        return toast.error(
          `Image upload failed (${err.message}). Paste an image URL instead, or try again.`,
        );
      }
      setUploading(false);
    }
    if (!finalImageUrl) {
      return toast.error("Please upload an image or paste an image URL.");
    }

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      price: priceValue,
      category,
      location: location.trim(),
      image: finalImageUrl,
      isActive,
    });
  }

  const busy = submitting || uploading;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="itemName">Item Name</Label>
        <Input
          id="itemName"
          placeholder="e.g. Margherita Classica"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemDescription">Description</Label>
        <textarea
          id="itemDescription"
          rows={3}
          placeholder="Ingredients, crust, why it's great…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="flex w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="itemPrice">Price ($)</Label>
          <Input
            id="itemPrice"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="12.99"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="itemCategory">Category</Label>
          <select
            id="itemCategory"
            className={selectClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemLocation">Location</Label>
        <Input
          id="itemLocation"
          placeholder="e.g. Downtown"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemImageFile">
          Item Image <span className="text-stone-400">(upload via ImgBB)</span>
        </Label>
        <div className="flex items-center gap-3">
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagePreview}
              alt="Item preview"
              className="h-16 w-16 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-stone-800">
              <ImagePlus className="h-6 w-6" />
            </span>
          )}
          <Input
            id="itemImageFile"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setImageFile(file);
              setImagePreview(URL.createObjectURL(file));
            }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="itemImageUrl">…or paste an image URL</Label>
        <Input
          id="itemImageUrl"
          placeholder="https://…"
          value={imageUrl}
          onChange={(e) => {
            setImageUrl(e.target.value);
            if (!imageFile) setImagePreview(e.target.value.trim());
          }}
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded accent-red-600"
        />
        Active (visible for ordering once approved)
      </label>

      <Button type="submit" variant="warm" size="lg" className="w-full" disabled={busy}>
        {busy ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {uploading ? "Uploading image…" : "Saving…"}
          </>
        ) : (
          submitLabel
        )}
      </Button>
      <p className="text-center text-xs text-stone-400">
        New and re-edited rejected items need admin approval before they are
        publicly listed.
      </p>
    </form>
  );
}
