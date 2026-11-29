import { useId } from 'react'
import { focusNeighborControl } from './focusNeighbor'
import { labels } from '../lib/labels'
import type { Task } from '../types/task'

type Props = {
  tasks: Task[]
  onUncomplete: (id: string) => void
  onDelete: (id: string) => void
  focusFallback: () => void
}

// ↩ ✕ sit inside a well row: chips (no blur), never glass.
const iconButton =
  'chip inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-lg text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

export function DoneSection({ tasks, onUncomplete, onDelete, focusFallback }: Props) {
  const headingId = useId()
  if (tasks.length === 0) return null

  return (
    <section aria-labelledby={headingId} className="mt-8">
      <h2 id={headingId} className="text-lg font-semibold text-ink">
        {labels.doneHeading}
      </h2>
      <ul aria-labelledby={headingId} className="mt-3 space-y-2">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="well flex items-center gap-1 rounded-[18px] p-1.5"
          >
            <span className="min-w-0 flex-1 break-words px-2 text-muted line-through">
              {task.title}
            </span>
            <button
              type="button"
              data-action="uncomplete"
              onClick={(event) => {
                focusNeighborControl(event.currentTarget, focusFallback)
                onUncomplete(task.id)
              }}
              aria-label={labels.uncomplete(task.title)}
              className={iconButton}
            >
              <span aria-hidden="true">{'↩︎'}</span>
            </button>
            <button
              type="button"
              data-action="remove"
              onClick={(event) => {
                focusNeighborControl(event.currentTarget, focusFallback)
                onDelete(task.id)
              }}
              aria-label={labels.remove(task.title)}
              className={iconButton}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
