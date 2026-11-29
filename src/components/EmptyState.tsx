import { labels } from '../lib/labels'

type Props = { variant: 'noTasks' | 'allDone' }

export function EmptyState({ variant }: Props) {
  return (
    <p className="well-dashed mt-3 rounded-[18px] px-4 py-8 text-center text-muted">
      {variant === 'noTasks' ? labels.emptyNoTasks : labels.emptyAllDone}
    </p>
  )
}
