import { useSyncExternalStore } from "react"

/**
 * A device whose main pointer is a finger: a phone or a tablet. The `touch-device:` Tailwind variant
 * (`styles/globals.css`) uses the same query.
 */
export const TOUCH_QUERY = "(hover: none) and (pointer: coarse)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(TOUCH_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * Whether the player runs on a touch device (`TOUCH_QUERY`), which decides the controls it draws: the
 * playback buttons in the middle only there, the Picture-in-Picture button only elsewhere. Follows changes,
 * such as a tablet docked to a keyboard and trackpad.
 */
export function useTouchDevice() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(TOUCH_QUERY).matches,
    () => false
  )
}
