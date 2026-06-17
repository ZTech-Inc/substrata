import type { Metadata } from "next";

import { getAdapter } from "@/lib/data";
import { AllowlistsClient } from "@/components/admin/AllowlistsClient";

/*
  /admin/allowlists: Allowlists & airdrops.

  A server component: it reads the seeded segments and past airdrops through the
  adapter (READ-ONLY, getAdapter().listAllowlists() / listAirdrops()) and hands
  them to the client island that owns all the interactive state (roster view,
  inline add/import forms, the 3-step airdrop composer, the live recipient count,
  and the centered send-confirm modal).

  The AdminShell (app/admin/layout.tsx) provides the warm-dim chrome and the
  #main-content paper canvas; this page renders only the body on that canvas.

  `sendAirdrop` is a server action wrapping getAdapter().sendAirdrop(); the client
  simulates the send lifecycle (marigold-dim sending arc -> teal Sent) around its
  resolved txHash. No live wallet signing; the build reads as real on mock data.
*/

export const metadata: Metadata = {
  title: "Allowlists & airdrops",
  description:
    "Build allowlists in plain terms (past buyers, shop partners, presale signups), then compose and send an airdrop to a chosen segment, with a full preview of who and how many before it goes.",
};

async function sendAirdrop(airdropId: string): Promise<{ ok: true; txHash: string }> {
  "use server";
  return getAdapter().sendAirdrop(airdropId);
}

export default async function AdminAllowlistsPage() {
  const adapter = getAdapter();
  const [allowlists, airdrops] = await Promise.all([
    adapter.listAllowlists(),
    adapter.listAirdrops(),
  ]);

  return (
    <AllowlistsClient
      allowlists={allowlists}
      airdrops={airdrops}
      sendAirdrop={sendAirdrop}
    />
  );
}
