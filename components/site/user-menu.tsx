"use client";
import Link from "next/link";
import { LayoutDashboard, LogOut, Plus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/lib/actions/auth";

export function UserMenu({ isAdmin, name }: { isAdmin: boolean; name: string }) {
  if (!isAdmin) {
    return (
      <Button asChild variant="ghost" size="icon" className="shrink-0">
        <Link href="/admin/login" aria-label="Admin login"><UserRound className="h-5 w-5" /></Link>
      </Button>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" className="shrink-0 bg-brand text-brand-foreground hover:bg-brand/90" aria-label="Account menu">
          {(name[0] ?? "A").toUpperCase()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="max-w-[14rem] truncate">{name}</DropdownMenuLabel>
        <DropdownMenuItem asChild><Link href="/admin"><LayoutDashboard className="h-4 w-4" />Dashboard</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/admin/projects/new"><Plus className="h-4 w-4" />New project</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOutAction()}><LogOut className="h-4 w-4" />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
