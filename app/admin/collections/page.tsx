import type { Metadata } from "next";
import { getAdapter } from "@/lib/data";
import { CollectionsClient } from "./CollectionsClient";
import { toCollectionRow } from "./collection-view";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Create and manage a pressing's digital edition: run size, rarity sheet, metadata status, and the OpenSea and Magic Eden load-check, then publish.",
};

/*
  /admin/collections (the collection builder).

  Server component: it reads the pressings once through the adapter (READ-ONLY,
  never writes the seed) and hands a plain, serializable view-model plus the full
  pressing records to the client surface. The client owns the list <-> builder
  routing (a ?c=<slug> search param so opening a collection does not trigger a
  full navigation), the inline-editable rarity sheet, the async marketplace
  load-check, and the publish confirm modal.

  Inherits the AdminShell from app/admin/layout.tsx (warm-dim sidebar + topbar
  framing the warm-paper data canvas). This file renders only the page body.

  Per briefs/admin-collections.md: the list is a DataTable of every edition with
  its run size, minted/remaining, metadata-pin StatusPill and the two marketplace
  StatusPills; opening a row reveals the builder (overview + on-chain facts, the
  rarity sheet editor whose category counts must sum to the run, the metadata and
  marketplace load-check panel, the mint config, and the guarded Publish action).
*/

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  const adapter = getAdapter();

  // READ-ONLY adapter access. A real source can throw; the client renders the
  // in-voice load-error state from an empty/failed payload, so we surface the
  // failure as a flag rather than letting the route crash.
  let rows: ReturnType<typeof toCollectionRow>[] = [];
  let loadError = false;

  try {
    const pressings = await adapter.listPressings();
    rows = pressings.map(toCollectionRow);
  } catch {
    loadError = true;
  }

  return <CollectionsClient rows={rows} loadError={loadError} />;
}
