import Link from "next/link";
import { Suspense } from "react";
import { Aperture } from "lucide-react";
import { auth } from "@/auth";
import { site } from "@/lib/site";
import { NavLinks } from "@/components/site/nav-links";
import { SearchBar } from "@/components/site/search-bar";
import { UserMenu } from "@/components/site/user-menu";
import { MobileMenu } from "@/components/site/mobile-menu";

export async function Navbar() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-2 px-3 sm:gap-3 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-full p-1.5 font-semibold tracking-tight" aria-label={`${site.name} home`}>
          <Aperture className="h-6 w-6 text-brand" aria-hidden />
          <span className="hidden text-lg sm:inline">{site.name}</span>
        </Link>
        <NavLinks />
        <Suspense fallback={<div className="h-11 min-w-0 flex-1 rounded-full bg-secondary" />}>
          <SearchBar />
        </Suspense>
        <UserMenu isAdmin={isAdmin} name={session?.user?.name ?? session?.user?.email ?? ""} />
        <MobileMenu />
      </div>
    </header>
  );
}

