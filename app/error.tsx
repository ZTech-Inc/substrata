"use client";

import { useEffect } from "react";

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Something went wrong</h1>
      <p>
        We ran into a problem. Try again, or if the issue persists, contact Substrata at
        their address on the about page.
      </p>
      <button onClick={reset} style={{ marginTop: "1rem", cursor: "pointer" }}>
        Try again
      </button>
    </main>
  );
}
