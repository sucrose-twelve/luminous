import Image from "next/image"

import { Link } from "@/components/link"
import { cls } from "@/libs/utils"

/**
 * The size hint for a poster in `LIBRARY_GRID_CLASS`.
 */
const POSTER_SIZES =
  "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 16vw"

/**
 * The grid of the account's lists (watch history, watchlists): the same columns as `/browse`.
 */
export const LIBRARY_GRID_CLASS =
  "grid grid-cols-2 gap-3 pt-6 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6"

/**
 * A card's season poster, linking to the season page. Not prefetched, so a full grid doesn't make the server
 * render every season page. `children` is laid over the poster (chips, last-watched time).
 *
 * @param seasonId - The season whose poster (`/api/art/poster/[id]`) and page it shows
 * @param alt - The poster's alt text, usually the content title
 */
export function PosterLink({
  seasonId,
  alt,
  className,
  children
}: Readonly<{
  seasonId: string
  alt: string
  className?: string
  children?: React.ReactNode
}>) {
  return (
    <Link
      className={cls(
        "group/poster relative block aspect-5/7 shrink-0 overflow-hidden bg-zinc-900",
        className
      )}
      href={`/content/${seasonId}`}
      prefetch={false}>
      <Image
        className='object-cover object-center transition-transform duration-500 group-hover/poster:scale-103'
        src={`/api/art/poster/${seasonId}`}
        alt={alt}
        sizes={POSTER_SIZES}
        quality={75}
        fill
      />
      {children}
    </Link>
  )
}
