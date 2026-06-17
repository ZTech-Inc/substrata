"use client";

// ThemedImage: thin wrapper that renders a next/image for a given manifest slot.
// Phase 3.7 connects this to the active theme from the design system.
// For now it defaults to "dark" (matching the warm-dim committed theme).
//
// Usage:
//   import { ThemedImage } from "@/components/ui/themed-image";
//   <ThemedImage slot="home.hero.bg" priority sizes="100vw" />

import Image from "next/image";
import { getImage, type ImageSlot } from "@/lib/images";

interface ThemedImageProps {
  slot: ImageSlot;
  theme?: "light" | "dark";
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function ThemedImage({
  slot,
  theme = "dark",
  className,
  priority,
  sizes,
}: ThemedImageProps) {
  const entry = getImage(slot, theme);
  // entry.treatment is the per-theme CSS class (e.g. the espresso duotone + grain on
  // the warm-dim stock) so a warm photo reads on its surface instead of sitting raw.
  const classes = [entry.treatment, className].filter(Boolean).join(" ") || undefined;
  return (
    <Image
      src={entry.src}
      alt={entry.alt}
      width={entry.width}
      height={entry.height}
      className={classes}
      priority={priority}
      sizes={sizes}
    />
  );
}
