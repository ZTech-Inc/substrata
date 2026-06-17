// app/collector/page.tsx
//
// My Pressings: the connected collector's shelf.
// Route: /collector
//
// Server component: fetches both seeded collectors from the adapter and passes
// them to CollectorShell (client component) which manages connection state,
// perk claim lifecycle, and transfer lifecycle. No sensitive data is exposed;
// the adapter is pre-seeded with 2 collectors (Marcus Trahan + Renata Diaz).
//
// Wrapped in SiteChrome (the public nav + footer shell).
// The wallet picker is a CENTERED MODAL (WalletConnectModal, confirmed fidelity
// ruling: client-decisions §8). Transfer confirm is also a CENTERED MODAL.
// Perks, provenance, transfer form, and verification entry are all INLINE.

import type { Metadata } from "next";
import { SiteChrome } from "@/components/SiteChrome";
import { CollectorShell } from "./_components/CollectorShell";
import { getAdapter } from "@/lib/data";
import type { Collector } from "@/lib/data/types";

export const metadata: Metadata = {
  title: "My Pressings | Substrata Sound Works",
  description:
    "Your numbered Substrata editions, the perks attached, and the provenance of each copy. Connect a wallet to see your shelf.",
};

export default async function CollectorPage() {
  const adapter = getAdapter();

  // Pre-fetch both seeded collectors so the shell can resolve either wallet
  // address without an async round-trip after the client-side connect.
  const [marcusCollector, renataCollector] = await Promise.all([
    adapter.getCollector("0x9F2b44E1...77Ad"),
    adapter.getCollector("0x7c30F1A9...Ee52"),
  ]);

  const collectors: Collector[] = [marcusCollector, renataCollector].filter(
    (c): c is Collector => c !== null
  );

  return (
    <SiteChrome>
      <CollectorShell initialCollectors={collectors} />
    </SiteChrome>
  );
}
