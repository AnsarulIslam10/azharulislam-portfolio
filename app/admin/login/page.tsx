import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aperture } from "lucide-react";
import { auth } from "@/auth";
import { LoginForm } from "@/components/admin/login-form";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect("/admin");
  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center px-4">
      <div className="w-full max-w-sm rounded-3xl border bg-card p-8 shadow-sm">
        <Aperture className="mb-4 h-7 w-7 text-brand" aria-hidden />
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mb-6 mt-1 text-sm text-muted-foreground">Manage the {site.name} portfolio.</p>
        <LoginForm />
      </div>
    </main>
  );
}
