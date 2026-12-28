import { Suspense } from "react";
import { SearchBar } from "@/components/site/search-bar";
import { AuthMenu } from "@/components/site/auth-menu";


export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-3 px-3 sm:px-5">
        <Suspense fallback={<div className="h-11 min-w-0 flex-1 rounded-full bg-secondary" />}>
          <SearchBar />
        </Suspense>
        <AuthMenu />
      </div>
    </header>
  );
}