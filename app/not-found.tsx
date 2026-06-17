import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not Found | Substrata Sound Works",
};

export default function NotFound() {
  return (
    <main style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>404</h1>
      <p>
        We could not find that page. If you were following a link from a record tag, try
        tapping the chip again or scanning the QR on the obi strip.
      </p>
    </main>
  );
}
