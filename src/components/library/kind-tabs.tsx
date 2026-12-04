"use client"

import {
  FavouriteIcon,
  Film01Icon,
  FireIcon,
  Folder01Icon,
  SparklesIcon,
  Tv01Icon
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { useCallback, useMemo } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  LIBRARY_ADULT_KINDS,
  LIBRARY_GENERAL_KINDS,
  LIBRARY_KIND_LABELS,
  LIBRARY_KINDS,
  type LibraryKind
} from "@/constants"

const ALL = "all"

const KIND_ICONS: Record<LibraryKind, IconSvgElement> = {
  anime: Tv01Icon,
  movie: Film01Icon,
  series: Folder01Icon,
  anime_ecchi: FavouriteIcon,
  movie_adult: FireIcon
}

const TAB_CLASS =
  "group h-9 min-w-9 gap-2 rounded-lg bg-transparent px-0 font-bold text-zinc-400 hover:bg-transparent hover:text-foreground aria-pressed:bg-primary aria-pressed:px-3 aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary aria-pressed:hover:text-primary-foreground sm:aria-pressed:px-4"

const LABEL_CLASS = "hidden group-aria-pressed:inline"

/**
 * The kind switch of the account's lists (watch history, watchlists): `All`, one tab per
 * `LIBRARY_GENERAL_KINDS`, a divider, then one tab per `LIBRARY_ADULT_KINDS`. Exactly one tab is always
 * selected; `All` is `null` and covers the general kinds only.
 *
 * Tabs are icons only; the selected one also shows its label. Each tab keeps an `aria-label`, since a hidden
 * label doesn't name it. Pressing the selected tab again changes nothing (Base UI would empty the group).
 *
 * @param value - The selected kind, `null` for `All`
 * @param onChange - Called with a different kind only
 */
export function KindTabs({
  value,
  onChange
}: Readonly<{
  value: LibraryKind | null
  onChange: (kind: LibraryKind | null) => void
}>) {
  const values = useMemo(() => [value ?? ALL], [value])

  const handleChange = useCallback(
    (next: string[]) => {
      const [key] = next
      if (!key) return
      const kind = LIBRARY_KINDS.find((option) => option === key) ?? null
      if (kind !== value) onChange(kind)
    },
    [onChange, value]
  )

  return (
    <ToggleGroup
      aria-label='Kind'
      className='gap-1 overflow-x-auto'
      value={values}
      onValueChange={handleChange}>
      <ToggleGroupItem className={TAB_CLASS} value={ALL} aria-label='All'>
        <HugeiconsIcon className='size-4.5' icon={SparklesIcon} strokeWidth={1.8} />
        <span className={LABEL_CLASS}>All</span>
      </ToggleGroupItem>
      {LIBRARY_GENERAL_KINDS.map((kind) => (
        <KindTab key={kind} kind={kind} />
      ))}
      <span aria-hidden className='bg-foreground/15 mx-1 h-5 w-px shrink-0' />
      {LIBRARY_ADULT_KINDS.map((kind) => (
        <KindTab key={kind} kind={kind} />
      ))}
    </ToggleGroup>
  )
}

function KindTab({ kind }: Readonly<{ kind: LibraryKind }>) {
  return (
    <ToggleGroupItem
      className={TAB_CLASS}
      value={kind}
      aria-label={LIBRARY_KIND_LABELS[kind]}>
      <HugeiconsIcon className='size-4.5' icon={KIND_ICONS[kind]} strokeWidth={1.8} />
      <span className={LABEL_CLASS}>{LIBRARY_KIND_LABELS[kind]}</span>
    </ToggleGroupItem>
  )
}
