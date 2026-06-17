"use client";

// app/admin/royalties/CountRoll.tsx
//
// The one tasteful motion beat on this surface (motion-plan.md §6 delight 2):
// the owed number rolls ONCE when the surface settles, and a recipient's owed
// figure rolls down to zero when a payout is recorded (the mission made tangible,
// the money moving to the artist). A quick mechanical roll, explicitly NOT a
// slot-machine spin. Framer Motion useMotionValue, ease-tonearm, tabular figures
// so the box never reflows.
//
// Reduced motion: the number shows its final value instantly (no roll). No
// meaning is carried by the motion; the value is correct from first paint of the
// resolved state. The displayed text is driven entirely by the motion value's
// change event, so the effect only animates the value (never a synchronous
// setState in its body).

import * as React from "react";
import {
  useMotionValue,
  useReducedMotion,
  animate,
  useMotionValueEvent,
} from "framer-motion";

interface CountRollProps {
  /** The numeric value to display (e.g. 0.44). */
  value: number;
  /** Decimal places to render (ETH = 2). */
  decimals?: number;
  /** Roll on mount once. Default true. */
  rollOnMount?: boolean;
}

export function CountRoll({ value, decimals = 2, rollOnMount = true }: CountRollProps) {
  const reduce = useReducedMotion();
  // Start at 0 only when we will actually roll on mount; otherwise start settled.
  const startAtZero = rollOnMount && !reduce;
  const mv = useMotionValue(startAtZero ? 0 : value);
  const [shown, setShown] = React.useState<string>(
    (startAtZero ? 0 : value).toFixed(decimals)
  );
  const prev = React.useRef<number>(startAtZero ? 0 : value);

  // The displayed string follows the motion value (the only writer of `shown`).
  useMotionValueEvent(mv, "change", (latest) => {
    setShown(latest.toFixed(decimals));
  });

  React.useEffect(() => {
    const from = prev.current;
    prev.current = value;

    if (reduce || from === value) {
      // Instant: set the value (fires the change event, which updates `shown`).
      // No synchronous setState in the effect body.
      mv.set(value);
      return;
    }

    // Duration bound to the brand's weighty settle: a quick mechanical roll. The
    // distance scales the time slightly so a long roll on mount is not abrupt.
    const distance = Math.abs(value - from);
    const duration = Math.min(0.9, 0.32 + distance * 0.5);
    const controls = animate(mv, value, {
      duration,
      ease: [0.16, 1, 0.3, 1], // --ease-tonearm
    });
    return () => controls.stop();
  }, [value, reduce, mv]);

  return (
    <span className="[font-variant-numeric:tabular-nums_lining] tabular-nums">{shown}</span>
  );
}
