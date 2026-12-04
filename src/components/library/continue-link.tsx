import { PlayIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Link } from "@/components/link"
import { buttonVariants } from "@/components/ui/button"
import { cls } from "@/libs/utils"

/**
 * A Continue button: a link to the episode to resume, styled as a button, that opens the player in a new tab.
 * Not prefetched, so a full page of cards doesn't make the server render every watch page.
 *
 * @param label - The button text, e.g. `Continue EP 06` or `Watch EP 01` on a season page
 */
export function ContinueLink({
  href,
  label = "Continue",
  className
}: Readonly<{ href: string; label?: string; className?: string }>) {
  return (
    <Link
      className={cls(
        buttonVariants({ size: "lg" }),
        "rounded-lg px-4 font-bold",
        className
      )}
      href={href}
      target='_blank'
      rel='noopener'
      prefetch={false}>
      <HugeiconsIcon className='size-5' icon={PlayIcon} strokeWidth={2} />
      {label}
    </Link>
  )
}
