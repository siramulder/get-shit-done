import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DueBadgeLabel } from './DueBadgeLabel'
import { focusNeighborControl } from './focusNeighbor'
import { labels } from '../lib/labels'
import type { DueBadge, Task } from '../types/task'

type Props = {
  task: Task
  /** What the due date reads as today (computed by App); null when the task has none. */
  dueBadge: DueBadge | null
  isFirst: boolean
  isLast: boolean
  onMoveUp: (id: string) => void
  onMoveDown: (id: string) => void
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  /** `null` removes the due date. */
  onSetDueDate: (id: string, dueDate: string | null) => void
  onRename: (id: string, title: string) => void
  focusFallback: () => void
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'
const iconButton = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${focusRing}`
// ↑ ↓ ✓ ✕ sit inside the glass row: chips, never glass (no blur inside blur). Disabled = no fill, no edge.
const controlButton = `${iconButton} chip cursor-pointer text-ink disabled:cursor-not-allowed disabled:text-disabled`
// Text buttons of the due date: small type. The editor's buttons keep the app's 40px-high target; the due-date
// button under the title is the one exception at 28px (PO 2026-11-15: desktop use, above the 24px minimum of
// WCAG 2.5.8), which keeps a one-line row at about 66px.
const textButtonBase = `inline-flex cursor-pointer items-center text-sm font-semibold ${focusRing}`
const textButton = `${textButtonBase} min-h-10`
const dueButton = `${textButtonBase} min-h-7 rounded-[14px]`

// What the browser reports while a date is still being typed, which is not a date the user chose:
// '' while a part (day / month / year) is empty, and a year below 1000 while the year is typed digit by digit
// (20/11/2026 arrives as 0002-11-20, 0020-…, 0202-…, then 2026-11-20).
function isStillBeingTyped(value: string): boolean {
  return value === '' || Number(value.split('-')[0]) < 1000
}

export function TaskItem({
  task,
  dueBadge,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onComplete,
  onDelete,
  onSetDueDate,
  onRename,
  focusFallback,
}: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, attributes: { roleDescription: labels.dnd.roleDescription } })

  const [editingDue, setEditingDue] = useState(false)
  const dueButtonRef = useRef<HTMLButtonElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)

  // Opening the editor puts focus in the date field.
  useEffect(() => {
    if (editingDue) dateRef.current?.focus()
  }, [editingDue])

  // The date field is uncontrolled: while one part of a date (day / month / year) is being retyped the browser
  // reports an empty value, and a controlled field would be reset to the old date at that moment, wiping what was
  // typed. React therefore never writes to it during typing; the only write is here, when the due date changes
  // from somewhere else while the editor is open (undo / redo in the header) — a value the user has just typed
  // already matches and is left alone.
  useEffect(() => {
    const input = dateRef.current
    const current = task.dueDate ?? ''
    if (input && (current === '' || input.value !== current)) input.value = current
  }, [task.dueDate])

  function closeDueEditor() {
    setEditingDue(false)
    dueButtonRef.current?.focus()
  }

  // Renaming: the title is a button; pressing it swaps it for a one-line field holding a draft of the title.
  const [editingTitle, setEditingTitle] = useState(false)
  const [draft, setDraft] = useState('')
  const titleButtonRef = useRef<HTMLButtonElement>(null)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const focusTitleButton = useRef(false)

  // Opening puts focus in the field with the caret after the last character; closing with Enter / Escape puts it
  // back on the title button (which only exists again after this render), so the next ⌘Z is outside the field.
  useEffect(() => {
    if (editingTitle) {
      const input = titleInputRef.current
      input?.focus()
      input?.setSelectionRange(input.value.length, input.value.length)
    } else if (focusTitleButton.current) {
      focusTitleButton.current = false
      titleButtonRef.current?.focus()
    }
  }, [editingTitle])

  function startRename() {
    setDraft(task.title)
    setEditingTitle(true)
  }

  // Enter and leaving the field save; an empty title or an unchanged one saves nothing and the old title shows again.
  function finishRename(save: boolean, backToButton: boolean) {
    const title = draft.trim()
    if (save && title !== '' && title !== task.title) onRename(task.id, title)
    focusTitleButton.current = backToButton
    setEditingTitle(false)
  }

  // Handled on the field itself, never on window / document (Escape must stay free for keyboard dragging).
  // Enter is prevented: focus moves to the title button during this keydown, and without that the key press that
  // follows would land on the button, press it, and open the field again.
  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      finishRename(true, true)
    } else if (event.key === 'Escape') {
      finishRename(false, true)
    }
  }

  // Escape is handled on the editor itself, never on window / document (it must stay free for keyboard dragging).
  function handleEditorKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') closeDueEditor()
  }

  return (
    // Pointer drags start anywhere on the card (CardPointerSensor skips its buttons and the due-date editor); the
    // activator ref and attributes stay on the handle so keyboard dragging and screen-reader semantics live there.
    // While the title is being edited the whole row is marked `data-no-drag`: no pointer drag starts from it.
    <li
      ref={setNodeRef}
      {...listeners}
      data-no-drag={editingTitle ? '' : undefined}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`glass flex cursor-grab flex-wrap items-center gap-1 rounded-[18px] p-1.5 active:cursor-grabbing ${
        isDragging ? 'relative z-10 outline-2 outline-ink' : ''
      }`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        aria-label={labels.dragHandle(task.title)}
        className={`${iconButton} cursor-grab touch-none text-muted hover:bg-ink/10 active:cursor-grabbing`}
      >
        <span aria-hidden="true">⠿</span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col items-start px-1">
        {editingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            aria-label={labels.rename.input(task.title)}
            value={draft}
            autoComplete="off"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleTitleKeyDown}
            onBlur={() => finishRename(true, false)}
            className={`well h-10 w-full min-w-0 cursor-text rounded-xl px-2 text-[17px] font-semibold text-ink ${focusRing}`}
          />
        ) : (
          // The title is the rename button (labels.rename.button). It stays a place to drag the row from (`data-drag-surface`):
          // press and move drags, press and release edits. It is not a Tab stop (PO 2026-11-19: the row's Tab order stays
          // as it was) and, at one line of text, it is the second control below the 40px minimum. Visual direction G: it is
          // text on the glass row (no fill, like ⠿), and the field that replaces it is a well, like the date field.
          <button
            ref={titleButtonRef}
            type="button"
            tabIndex={-1}
            data-drag-surface=""
            aria-label={labels.rename.button(task.title)}
            onClick={startRename}
            className={`-mx-1 min-w-0 max-w-full cursor-grab break-words rounded-[10px] px-1 text-left text-[17px] font-semibold text-ink hover:bg-ink/10 active:cursor-grabbing ${focusRing}`}
          >
            {task.title}
          </button>
        )}
        <button
          ref={dueButtonRef}
          type="button"
          aria-expanded={editingDue}
          aria-label={
            dueBadge ? labels.due.buttonWithBadge(task.title, dueBadge.text) : labels.due.button(task.title)
          }
          onClick={() => setEditingDue((open) => !open)}
          className={`${dueButton} max-w-full gap-1 text-left ${dueBadge ? '-ml-1 px-1 hover:bg-ink/10' : 'well px-2 text-muted'}`}
        >
          {dueBadge ? (
            <DueBadgeLabel badge={dueBadge} />
          ) : (
            <>
              <span aria-hidden="true">+</span>
              {labels.due.add}
            </>
          )}
        </button>
      </div>
      <button
        type="button"
        onClick={() => onMoveUp(task.id)}
        disabled={isFirst}
        aria-label={labels.moveUp(task.title)}
        className={controlButton}
      >
        <span aria-hidden="true">↑</span>
      </button>
      <button
        type="button"
        onClick={() => onMoveDown(task.id)}
        disabled={isLast}
        aria-label={labels.moveDown(task.title)}
        className={controlButton}
      >
        <span aria-hidden="true">↓</span>
      </button>
      <button
        type="button"
        data-action="complete"
        onClick={(event) => {
          focusNeighborControl(event.currentTarget, focusFallback)
          onComplete(task.id)
        }}
        aria-label={labels.complete(task.title)}
        className={controlButton}
      >
        <span aria-hidden="true">✓</span>
      </button>
      <button
        type="button"
        data-action="remove"
        onClick={(event) => {
          focusNeighborControl(event.currentTarget, focusFallback)
          onDelete(task.id)
        }}
        aria-label={labels.remove(task.title)}
        className={controlButton}
      >
        <span aria-hidden="true">✕</span>
      </button>
      {editingDue && (
        // A full-width line under the row. `data-no-drag`: no pointer drag starts anywhere in here, empty space included.
        <div
          data-no-drag=""
          onKeyDown={handleEditorKeyDown}
          className="well mb-1 ml-11 mr-1 flex basis-full cursor-auto flex-wrap items-center gap-2 rounded-2xl p-2"
        >
          <input
            ref={dateRef}
            type="date"
            aria-label={labels.due.dateInput(task.title)}
            defaultValue={task.dueDate ?? ''}
            onChange={(event) => {
              // A half-typed date changes nothing. Removing the due date is the button's job only.
              if (!isStillBeingTyped(event.target.value)) onSetDueDate(task.id, event.target.value)
            }}
            className={`well h-10 rounded-xl px-2 text-ink ${focusRing}`}
          />
          {task.dueDate !== undefined && (
            <button
              type="button"
              onClick={() => {
                onSetDueDate(task.id, null)
                closeDueEditor()
              }}
              className={`${textButton} rounded-md px-2 text-ink underline hover:bg-ink/10`}
            >
              {labels.due.clear}
            </button>
          )}
          <button type="button" onClick={closeDueEditor} className={`${textButton} rounded-full bg-ink px-3 text-on-ink`}>
            {labels.due.done}
          </button>
        </div>
      )}
    </li>
  )
}
