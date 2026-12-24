import { PictureInPictureIcon } from "@keyline-icons/react/fill"

import { ControlButton } from "./control-button"

/**
 * One icon both ways; the label says which. Hidden where the browser can't open Picture-in-Picture from a
 * page (Firefox). The session leaves it out on a touch device, in either orientation.
 */
export function PipButton({
  isSupported,
  isActive,
  onToggle
}: Readonly<{ isSupported: boolean; isActive: boolean; onToggle: () => void }>) {
  if (!isSupported) return null

  return (
    <ControlButton
      label={
        isActive ? "Exit picture-in-picture (Shift+I)" : "Picture-in-picture (Shift+I)"
      }
      onPress={onToggle}>
      <PictureInPictureIcon />
    </ControlButton>
  )
}
