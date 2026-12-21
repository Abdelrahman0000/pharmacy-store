import { useEffect, useState } from "react";

export type PresenceState = "open" | "closed";

export function usePresence(open: boolean, duration = 240) {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<PresenceState>(open ? "open" : "closed");

  if (open !== (state === "open")) {
    setState(open ? "open" : "closed");
    if (open) {
      setMounted(true);
    }
  }

  useEffect(() => {
    if (open || !mounted) {
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, mounted, duration]);

  return { mounted, state };
}
