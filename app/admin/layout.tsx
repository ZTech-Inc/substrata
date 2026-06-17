import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";

/*
  Admin layout: wraps every /admin/* route in the AdminShell (the persistent
  warm-dim sidebar + slim topbar framing the warm-paper data canvas). Defined
  in briefs/admin.md §5a; inherited by the hub and all four sub-surfaces, which
  build only their page body inside this shell.

  The shell is a "use client" component (it uses usePathname for active-route
  detection and holds the mobile-sheet open state); this layout stays a server
  component and simply renders it around {children}.

  The `alerts` map lights a coral nav pip on a surface that needs attention. The
  Verifications surface is the one the operator is meant to watch for counterfeit
  clusters, and the seeded log carries a visible Houston cluster (BRIEF.md
  requires at least one), so its pip is lit by default. This is shell
  configuration, not seed-data consumption; a surface can refine it later by
  rendering its own AdminShell-aware signal. Kept here so the foundation has no
  dependency on lib/data/mock/* (pre-seeded concurrently).
*/

export const metadata: Metadata = {
  title: {
    default: "Admin | Substrata Sound Works",
    template: "%s | Admin | Substrata Sound Works",
  },
  description:
    "Operator back office: collections, allowlists and airdrops, royalty splits, and the verification log. Run the whole machine with no code.",
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AdminShell alerts={{ "/admin/verifications": true }} operatorName="Naomi Castille">
      {children}
    </AdminShell>
  );
}
