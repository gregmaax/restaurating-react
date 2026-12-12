import { useSyncExternalStore } from "react";

const mobile = () => window.matchMedia("(max-width: 767px)");

function subscribe(onChange: () => void) {
  const query = mobile();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => mobile().matches, () => false);
}
