import type { DueBadge } from '../types/task'

type Props = { badge: DueBadge }

const base = 'inline-flex items-center gap-1.5 text-sm font-semibold'
// 14px corners: a one-line badge still reads as a pill, a badge that wraps to two lines (narrow screens) gets
// rounded corners instead of a tall capsule (PO 2026-11-29).
const shape = 'rounded-[14px]'

// The same badge in a task row and on a review card (visual direction G). Time (crimson) means "time needs
// attention": the overdue fill and the dot of "today". Every state has words; colour is never the only signal.
export function DueBadgeLabel({ badge }: Props) {
  if (badge.kind === 'overdue') {
    return <span className={`${base} ${shape} bg-time px-2 text-on-time`}>{badge.text}</span>
  }
  if (badge.kind === 'today') {
    return (
      <span className={`${base} well ${shape} px-2 text-ink`}>
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-time" />
        {badge.text}
      </span>
    )
  }
  return <span className={`${base} text-muted`}>{badge.text}</span>
}
