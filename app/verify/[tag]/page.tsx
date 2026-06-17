import type { Metadata } from "next";
import { SiteChrome } from "@/components/SiteChrome";
import { VerifyFrame } from "@/components/verify/VerifyFrame";
import { VerifyResult } from "@/components/verify/VerifyResult";
import { VerifyRevealScope } from "@/components/verify/VerifyRevealScope";
import { resolveVerification } from "@/lib/verify-resolution";

interface Props {
  params: Promise<{ tag: string }>;
}

// The result is per-tag and reads like a counter check, not a page to index.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const tagId = decodeURIComponent(tag);
  return {
    title: `Verifying ${tagId} | Substrata Sound Works`,
    description:
      "The result of a Substrata phygital tag check: genuine, already claimed, or one we cannot verify.",
    robots: { index: false, follow: false },
  };
}

// /verify/[tag]: the RESULT. Resolves one tag (read-only, through the adapter) to
// one of three honest verdict states (genuine, already-claimed, flagged) plus a
// network-error state kept DISTINCT from flagged. Wrapped in the focused,
// no-wallet chrome. The verdict leads, unmissable, above the fold on a phone.
//
// Loading (the "Reading the tag" beat) lives in ./loading.tsx and renders in the
// same centered frame while this server component resolves.
export default async function VerifyResultPage({ params }: Props) {
  const { tag } = await params;
  const tagId = decodeURIComponent(tag);
  const resolved = await resolveVerification(tagId);

  return (
    <SiteChrome minimalNav>
      <VerifyFrame>
        {/* The signature riso second-pass reveal (Phase 4.5) attaches here. The
            result stays server-rendered; VerifyRevealScope is a thin client scope
            that runs the GSAP timeline once on mount (reduced-motion safe). */}
        <VerifyRevealScope>
          <VerifyResult resolved={resolved} />
        </VerifyRevealScope>
      </VerifyFrame>
    </SiteChrome>
  );
}
