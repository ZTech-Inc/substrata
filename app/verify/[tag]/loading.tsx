import { SiteChrome } from "@/components/SiteChrome";
import { VerifyFrame } from "@/components/verify/VerifyFrame";
import { VerifyLoading } from "@/components/verify/VerifyLoading";

// The route-level loading UI for /verify/[tag]: Next renders this in the same
// focused chrome and centered frame while the server component resolves the tag,
// so the settle into a verdict is one continuous beat (verify brief Key State A).
export default function VerifyResultLoading() {
  return (
    <SiteChrome minimalNav>
      <VerifyFrame>
        <VerifyLoading />
      </VerifyFrame>
    </SiteChrome>
  );
}
