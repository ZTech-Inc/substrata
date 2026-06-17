import type { Metadata } from "next";
import { getAdapter } from "@/lib/data";
import { RoyaltiesSurface } from "./RoyaltiesSurface";
import type { PressingRoyalty, RoyaltyAggregate } from "./types";

export const metadata: Metadata = {
  title: "Royalties",
  description:
    "See what every artist and estate is owed from last month's resales, pay them out, and set how each pressing's resale royalty divides. The reason Substrata exists, made legible.",
};

/*
  /admin/royalties (server component).

  Reads every royalty split through the adapter (the only data path), joins each
  to its human pressing facts, and computes the one aggregate Naomi cares about:
  total owed out right now. Hands a typed view-model to the client surface, which
  owns the interactive state (pressing selection, the inline split editor, the
  payout-confirm modal, the payout-history disclosures).

  This surface lives inside the AdminShell (app/admin/layout.tsx), which already
  scopes the warm-paper data canvas on <main>. So the statement reads as ink on a
  shop ledger card while the surrounding operator chrome stays warm-dim, per
  client-decisions item 3. The body is built here; the shell is inherited.
*/

export default async function AdminRoyaltiesPage() {
  const adapter = getAdapter();

  // listPressings carries the human facts (title/artist/format/genre); each split
  // is embedded on its pressing, and listRoyalties() returns the same splits. We
  // read pressings so the surface never shows a raw pressing id, and join.
  const [pressings, splits] = await Promise.all([
    adapter.listPressings(),
    adapter.listRoyalties(),
  ]);

  const byPressingId = new Map(pressings.map((p) => [p.id, p]));

  const pressingRoyalties: PressingRoyalty[] = splits
    .map((split): PressingRoyalty | null => {
      const p = byPressingId.get(split.pressingId);
      if (!p) return null;
      return {
        pressingId: split.pressingId,
        title: p.title,
        artist: p.artist,
        format: p.format,
        genre: p.genre,
        split,
      };
    })
    .filter((x): x is PressingRoyalty => x !== null)
    // The pressings with money owed lead, so the actionable work is first; then
    // configured-but-clear, then the brand-new unconfigured ones at the foot.
    .sort((a, b) => {
      if (b.split.owedNowEth !== a.split.owedNowEth) return b.split.owedNowEth - a.split.owedNowEth;
      const aConfigured = a.split.recipients.length > 0 ? 1 : 0;
      const bConfigured = b.split.recipients.length > 0 ? 1 : 0;
      if (bConfigured !== aConfigured) return bConfigured - aConfigured;
      return a.title.localeCompare(b.title);
    });

  // The aggregate the headline statement reads, summed from every split so it is
  // always internally consistent with the ledger below it.
  const owedRecipientIds = new Set<string>();
  for (const pr of pressingRoyalties) {
    if (pr.split.owedNowEth > 0) {
      for (const r of pr.split.recipients) {
        // A recipient is "owed" when the pressing carries owed-now > 0; the seed
        // models owed at the pressing level, paid to whichever recipient still
        // has a balance, so we count the non-label rights-holders waiting.
        if (r.role !== "label") owedRecipientIds.add(`${pr.pressingId}:${r.id}`);
      }
    }
  }

  const aggregate: RoyaltyAggregate = {
    totalOwedEth: round2(pressingRoyalties.reduce((s, pr) => s + pr.split.owedNowEth, 0)),
    totalPaidToDateEth: round2(pressingRoyalties.reduce((s, pr) => s + pr.split.paidToDateEth, 0)),
    owedRecipientCount: owedRecipientIds.size,
    pressingsWithSplit: pressingRoyalties.filter((pr) => pr.split.recipients.length > 0).length,
    pressingCount: pressingRoyalties.length,
  };

  // The royalty-splitter contract, shown once on the surface as an on-chain fact
  // for Devon's benefit. We use a pressing's real splitter address from the seed.
  const splitterContract = pressings[0]?.contractAddress ?? "0x6B17D22...A0c2";

  return (
    <RoyaltiesSurface
      pressings={pressingRoyalties}
      aggregate={aggregate}
      splitterContract={splitterContract}
    />
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
