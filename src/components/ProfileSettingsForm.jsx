"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/api";
import { formatDate } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function ProfileSettingsForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;

  // null = untouched; fall back to the session name until edited.
  const [name, setName] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const displayName = name ?? user.name ?? "";

  const previewSrc = imagePreview || user.image;

  async function handleSave(event) {
    event.preventDefault();
    if (!displayName.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      let image = user.image || undefined;
      if (imageFile) {
        image = await uploadImageToImgBB(imageFile);
      }
      const { error } = await authClient.updateUser({
        name: displayName.trim(),
        ...(image ? { image } : {}),
      });
      if (error) {
        toast.error(error.message || "Could not update your profile.");
        return;
      }
      toast.success("Profile updated!");
      setImageFile(null);
      setImagePreview("");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Profile Settings</h1>
        <p className="mt-1 text-sm text-stone-500">
          Update your display name and profile photo. Role and subscription
          are managed by PizzaHub and vendors respectively.
        </p>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt={user.name || "Profile"}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-2xl font-bold text-white">
              {(user.name || user.email || "P")[0].toUpperCase()}
            </span>
          )}
          <div>
            <p className="flex items-center gap-2 text-lg font-semibold">
              {user.name}
              {user.emailVerified && <BadgeCheck className="h-4 w-4 text-emerald-600" />}
            </p>
            <p className="text-sm text-stone-500">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="warm" className="capitalize">{user.role}</Badge>
              <Badge variant={user.subscriptionPlan === "premium" ? "default" : "muted"}>
                {user.subscriptionPlan || "free"} plan
              </Badge>
              {user.isBlocked ? <Badge variant="destructive">Blocked</Badge> : null}
            </div>
            {user.createdAt && (
              <p className="mt-2 text-xs text-stone-400">
                Member since {formatDate(user.createdAt)}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="profileName">Full Name</Label>
            <Input
              id="profileName"
              value={displayName}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profileImage">Profile Image</Label>
            <Input
              id="profileImage"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImageFile(file);
                setImagePreview(URL.createObjectURL(file));
              }}
            />
            <p className="text-xs text-stone-400">
              Uploaded through the PizzaHub server to ImgBB.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="profileEmail">Email</Label>
            <Input id="profileEmail" value={user.email} disabled />
            <p className="text-xs text-stone-400">Email cannot be changed here.</p>
          </div>
          <Button type="submit" variant="warm" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> Save Changes
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
