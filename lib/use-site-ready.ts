"use client";

import { useSyncExternalStore } from "react";
import { getReadyServerSnapshot, getReadySnapshot, subscribeReady } from "./site-state";

/** true une fois le preloader sorti (ou s'il a déjà été vu pendant la session). */
export function useSiteReady() {
  return useSyncExternalStore(subscribeReady, getReadySnapshot, getReadyServerSnapshot);
}
