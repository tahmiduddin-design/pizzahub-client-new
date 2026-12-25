"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  Mail,
  Pizza,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, signIn, signUp } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/api";
import { dashboardPathForRole } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function validatePassword(password) {
  return {
    length: password.length >= 6,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
  };
}

function PasswordRule({ ok, text }) {
  return (
    <li className={cn("flex items-center gap-1.5", ok ? "text-emerald-600" : "text-stone-400")}>
      {ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
      {text}
    </li>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("customer");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const rules = validatePassword(password);
  const passwordOk = rules.length && rules.upper && rules.lower;

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!passwordOk) {
      toast.error(
        "Password must be at least 6 characters with one uppercase and one lowercase letter.",
      );
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await signUp.email({
        name: name.trim(),
        email,
        password,
        role,
      });
      if (error) {
        toast.error(error.message || "Sign up failed. Please try again.");
        return;
      }
      const userId = data?.user?.id;

      // Optional profile image: signup creates the (signed-in) account
      // first, then the image is uploaded through Express to ImgBB and
      // saved to the profile.
      if (imageFile && userId) {
        try {
          const imageUrl = await uploadImageToImgBB(imageFile);
          await authClient.updateUser({ image: imageUrl });
        } catch (uploadErr) {
          toast.warning(
            `Account created, but the profile image could not be uploaded (${uploadErr.message}). You can add it later in Profile Settings.`,
          );
        }
      }

      toast.success("Account created — welcome to PizzaHub!");
      router.push(dashboardPathForRole(role));
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
    if (error) {
      toast.error(error.message || "Google sign up failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-lg">
            <Pizza className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Create Account</h1>
          <p className="mt-2 text-sm text-stone-500">
            Join as a customer to order, or as a vendor to sell your pizzas.
          </p>
        </div>

        <Card className="p-6 shadow-lg sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <Input
                  id="name"
                  required
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <ul className="space-y-1 text-xs">
                <PasswordRule ok={rules.length} text="At least 6 characters" />
                <PasswordRule ok={rules.upper} text="One uppercase letter" />
                <PasswordRule ok={rules.lower} text="One lowercase letter" />
              </ul>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">I am signing up as</Label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="flex h-10 w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-900"
              >
                <option value="customer">Customer — I want to order pizza</option>
                <option value="vendor">Vendor — I want to sell pizza</option>
              </select>
              <p className="text-xs text-stone-400">
                Admin accounts are created by the PizzaHub team only.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profileImage">
                Profile Image <span className="text-stone-400">(optional)</span>
              </Label>
              <div className="flex items-center gap-3">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Profile preview"
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-stone-800">
                    <ImagePlus className="h-5 w-5" />
                  </span>
                )}
                <Input
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </div>
              <p className="text-xs text-stone-400">
                Uploaded securely via ImgBB after your account is created.
              </p>
            </div>

            <Button type="submit" variant="warm" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account…
                </>
              ) : (
                "Sign Up"
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs uppercase text-stone-400">
            <span className="h-px flex-1 bg-orange-100 dark:bg-stone-800" />
            or
            <span className="h-px flex-1 bg-orange-100 dark:bg-stone-800" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full gap-3"
            onClick={handleGoogle}
            disabled={googleLoading || loading}
          >
            {googleLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            Continue with Google
          </Button>

          <p className="mt-6 text-center text-sm text-stone-500">
            Already have an account?{" "}
            <Link href="/sign-in" className="font-semibold text-red-600 hover:underline">
              Sign In
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
