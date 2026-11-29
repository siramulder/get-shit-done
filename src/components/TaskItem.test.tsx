import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DndContext, KeyboardSensor, useSensor, useSensors, type DragStartEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { TaskItem } from './TaskItem'
import { CardPointerSensor } from './cardPointerSensor'
import { labels } from '../lib/labels'
import type { DueBadge, Task } from '../types/task'

const makeTask = (title: string): Task => ({
  id: 'task-1',
  title,
  order: 0,
  status: 'todo',
  createdAt: '2026-10-05T02:00:00.000Z',
})

const MIDDLE = { isFirst: false, isLast: false }

type OnDragStart = (event: DragStartEvent) => void

// The app's sensors, minus the 5px activation distance, so one pointerdown is enough to start a drag.
function TestDnd({ children, onDragStart }: { children: ReactNode; onDragStart?: OnDragStart }) {
  const sensors = useSensors(
    useSensor(CardPointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  return (
    <DndContext sensors={sensors} onDragStart={onDragStart}>
      {children}
    </DndContext>
  )
}

function renderItem(task: Task, position = MIDDLE, onDragStart?: OnDragStart, dueBadge: DueBadge | null = null) {
  const handlers = {
    onMoveUp: vi.fn(), onMoveDown: vi.fn(), onComplete: vi.fn(), onDelete: vi.fn(), focusFallback: vi.fn(), onSetDueDate: vi.fn(), onRename: vi.fn(),
  }
  render(
    <TestDnd onDragStart={onDragStart}>
      <SortableContext items={[task.id]}>
        <ul>
          <TaskItem task={task} dueBadge={dueBadge} {...position} {...handlers} />
        </ul>
      </SortableContext>
    </TestDnd>,
  )
  return handlers
}

const button = (name: string) => screen.getByRole('button', { name })

describe('TaskItem', () => {
  it.each([
    ['a short title', 'ซื้อนม'],
    ['a very long title with no spaces', 'ก'.repeat(300)],
    ['a long title with spaces', 'เตรียมสไลด์ '.repeat(40).trim()],
    ['an emoji title', 'ประชุมทีม 🚀 👨‍👩‍👧'],
  ])('P2-06 shows %s and lets it wrap', (_label, title) => {
    renderItem(makeTask(title))
    const text = screen.getByText(title)
    expect(text).toBeInTheDocument()
    expect(text).toHaveClass('break-words', 'min-w-0')
  })

  it.each([
    ['first', true, false, { isFirst: true, isLast: false }],
    ['last', false, true, { isFirst: false, isLast: true }],
    ['only', true, true, { isFirst: true, isLast: true }],
    ['middle', false, false, MIDDLE],
  ])('P2-07 %s task: ↑ disabled=%s, ↓ disabled=%s', (_label, upDisabled, downDisabled, position) => {
    renderItem(makeTask('A'), position)
    expect(button(labels.moveUp('A')).hasAttribute('disabled')).toBe(upDisabled)
    expect(button(labels.moveDown('A')).hasAttribute('disabled')).toBe(downDisabled)
  })

  it('P2-08 ↑ ↓ ✓ and delete call their handler with the task id', async () => {
    const user = userEvent.setup()
    const handlers = renderItem(makeTask('A'))
    await user.click(button(labels.moveUp('A')))
    await user.click(button(labels.moveDown('A')))
    await user.click(button(labels.complete('A')))
    await user.click(button(labels.remove('A')))
    expect(handlers.onMoveUp).toHaveBeenCalledExactlyOnceWith('task-1')
    expect(handlers.onMoveDown).toHaveBeenCalledExactlyOnceWith('task-1')
    expect(handlers.onComplete).toHaveBeenCalledExactlyOnceWith('task-1')
    expect(handlers.onDelete).toHaveBeenCalledExactlyOnceWith('task-1')
  })

  it('P2-09 every button and the drag handle carry the aria-label from labels', () => {
    renderItem(makeTask('A'))
    for (const name of [
      labels.dragHandle('A'),
      labels.moveUp('A'),
      labels.moveDown('A'),
      labels.complete('A'),
      labels.remove('A'),
    ]) {
      expect(button(name)).toHaveAttribute('aria-label', name)
    }
  })

  it('SG-01 no blur inside blur: the row is the glass surface, the buttons inside it are chips or solid fills, never glass', async () => {
    const user = userEvent.setup()
    renderItem({ ...makeTask('A'), dueDate: '2026-10-24' }, MIDDLE, undefined, { kind: 'later', text: '24 ต.ค.' })
    expect(screen.getByRole('listitem')).toHaveClass('glass')
    await user.click(button(labels.due.buttonWithBadge('A', '24 ต.ค.'))) // opens the editor: its buttons count too
    const inside = within(screen.getByRole('listitem')).getAllByRole('button')
    expect(inside.length).toBeGreaterThanOrEqual(8)
    for (const b of inside) expect(b).not.toHaveClass('glass')
    for (const name of [labels.moveUp('A'), labels.moveDown('A'), labels.complete('A'), labels.remove('A')]) {
      expect(button(name)).toHaveClass('chip')
    }
    // "เสร็จ" of the date editor sits on a well: a solid ink fill with on-ink text (PO 2026-11-29), still no glass
    expect(button(labels.due.done)).toHaveClass('bg-ink', 'text-on-ink')
    expect(button(labels.due.done)).not.toHaveClass('chip')
    expect(screen.getByRole('listitem').querySelectorAll('.glass')).toHaveLength(0)
  })

  it('P2-10 every control is a real <button> reachable with Tab, in row order', async () => {
    const user = userEvent.setup()
    renderItem(makeTask('A'))
    const expectedOrder = [
      labels.dragHandle('A'),
      labels.due.button('A'), // v2 slice 3: the due-date button sits under the title, so it comes right after the handle
      labels.moveUp('A'),
      labels.moveDown('A'),
      labels.complete('A'),
      labels.remove('A'),
    ]
    for (const name of expectedOrder) {
      await user.tab()
      expect(button(name)).toHaveFocus()
      expect(button(name)).toBeInstanceOf(HTMLButtonElement)
    }
  })
})

describe('P2-50 a card drags from anywhere except its buttons', () => {
  // Attributes dnd-kit spreads onto the activator element via `attributes`.
  const ACTIVATOR_ATTRIBUTES = ['role', 'tabindex', 'aria-disabled', 'aria-roledescription', 'aria-describedby']
  const PRIMARY_BUTTON = { isPrimary: true, button: 0 }
  const rowButtons = (title: string) => [
    labels.moveUp(title),
    labels.moveDown(title),
    labels.complete(title),
    labels.remove(title),
  ]
  const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))

  function setup() {
    const onDragStart = vi.fn()
    const task = makeTask('A')
    renderItem(task, MIDDLE, onDragStart)
    return { onDragStart, task }
  }

  // dnd-kit keeps a click-swallowing listener on the document for 50ms after a pointer drag;
  // wait it out so it cannot eat clicks in the next test.
  async function endPointerDrag() {
    fireEvent.pointerUp(document, PRIMARY_BUTTON)
    await tick(60)
  }

  it('P2-50 keyboard / screen-reader activator attributes stay on the ⠿ handle only', () => {
    setup()
    const handle = button(labels.dragHandle('A'))
    for (const name of ACTIVATOR_ATTRIBUTES) expect(handle).toHaveAttribute(name)
    expect(handle).toHaveAttribute('aria-roledescription', labels.dnd.roleDescription)

    const row = screen.getByRole('listitem')
    for (const element of [row, ...rowButtons('A').map(button)]) {
      for (const name of ACTIVATOR_ATTRIBUTES) expect(element).not.toHaveAttribute(name)
    }
  })

  it.each([
    ['the title', () => screen.getByText('A')],
    ['the card itself', () => screen.getByRole('listitem')],
    ['the ⠿ handle', () => button(labels.dragHandle('A'))],
  ])('P2-50 pointerdown on %s starts a drag', async (_label, target) => {
    const { onDragStart, task } = setup()
    fireEvent.pointerDown(target(), PRIMARY_BUTTON)
    expect(onDragStart).toHaveBeenCalledTimes(1)
    expect(onDragStart).toHaveBeenCalledWith(expect.objectContaining({ active: expect.objectContaining({ id: task.id }) }))
    await endPointerDrag()
  })

  it('P2-50 pointerdown on ↑ ↓ ✓ ✕ never starts a drag', async () => {
    const { onDragStart } = setup()
    for (const name of rowButtons('A')) fireEvent.pointerDown(button(name), PRIMARY_BUTTON)
    expect(onDragStart).not.toHaveBeenCalled()

    // Positive control: the same event on the title does start a drag, so the check above is meaningful.
    fireEvent.pointerDown(screen.getByText('A'), PRIMARY_BUTTON)
    expect(onDragStart).toHaveBeenCalledTimes(1)
    await endPointerDrag()
  })

  it('P2-50 Space starts a keyboard drag only from the ⠿ handle', async () => {
    // jsdom has no scrollIntoView, which dnd-kit calls when a keyboard drag starts.
    const original = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')
    Element.prototype.scrollIntoView = vi.fn()
    try {
      const { onDragStart } = setup()
      for (const name of rowButtons('A')) fireEvent.keyDown(button(name), { code: 'Space' })
      expect(onDragStart).not.toHaveBeenCalled()

      fireEvent.keyDown(button(labels.dragHandle('A')), { code: 'Space' })
      expect(onDragStart).toHaveBeenCalledTimes(1)

      // The keyboard sensor starts listening for keys one tick after it starts; then cancel the drag.
      await tick()
      fireEvent.keyDown(document, { code: 'Escape' })
    } finally {
      if (original) Object.defineProperty(Element.prototype, 'scrollIntoView', original)
      else delete (Element.prototype as Partial<Element>).scrollIntoView
    }
  })
})

describe('due date in a row (slice 3)', () => {
  const PRIMARY_BUTTON = { isPrimary: true, button: 0 }
  const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))
  const withDue = (dueDate: string): Task => ({ ...makeTask('A'), dueDate })
  const overdue: DueBadge = { kind: 'overdue', text: labels.due.overdue(2) }
  const today: DueBadge = { kind: 'today', text: labels.due.today }
  const tomorrow: DueBadge = { kind: 'tomorrow', text: labels.due.tomorrow }
  const later: DueBadge = { kind: 'later', text: '24 ต.ค.' }
  const dateInput = () => screen.getByLabelText<HTMLInputElement>(labels.due.dateInput('A'))
  const queryDateInput = () => screen.queryByLabelText(labels.due.dateInput('A'))
  // What a sighted user reads on an element: its text without the parts hidden from assistive tech.
  function visibleText(element: HTMLElement): string {
    const clone = element.cloneNode(true) as HTMLElement
    clone.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove())
    return (clone.textContent ?? '').trim()
  }

  it('AC-11.2 the row offers a due-date button; pressing it opens a date field that reports the picked date at once', async () => {
    const user = userEvent.setup()
    const { onSetDueDate } = renderItem(makeTask('A'))
    expect(queryDateInput()).not.toBeInTheDocument()
    const dueButton = button(labels.due.button('A'))
    expect(dueButton).toHaveAttribute('aria-expanded', 'false')
    await user.click(dueButton)
    expect(dueButton).toHaveAttribute('aria-expanded', 'true')
    expect(dateInput()).toHaveFocus()
    expect(dateInput()).toHaveAttribute('type', 'date')
    expect(dateInput()).toHaveValue('')
    expect(screen.queryByRole('button', { name: labels.due.clear })).not.toBeInTheDocument() // nothing to remove yet
    fireEvent.change(dateInput(), { target: { value: '2026-10-24' } })
    expect(onSetDueDate).toHaveBeenCalledExactlyOnceWith('task-1', '2026-10-24')
    expect(dateInput()).toBeInTheDocument() // the editor stays open until the user closes it
    await user.click(button(labels.due.done))
    expect(queryDateInput()).not.toBeInTheDocument()
    expect(dueButton).toHaveFocus()
    expect(onSetDueDate).toHaveBeenCalledTimes(1)
  })

  it('AC-11.3 with a due date the editor shows it and "ลบกำหนดส่ง" removes it, closes the editor and returns focus', async () => {
    const user = userEvent.setup()
    const { onSetDueDate } = renderItem(withDue('2026-10-24'), MIDDLE, undefined, later)
    const dueButton = button(labels.due.buttonWithBadge('A', '24 ต.ค.'))
    await user.click(dueButton)
    expect(dateInput()).toHaveValue('2026-10-24')
    await user.click(button(labels.due.clear))
    expect(onSetDueDate).toHaveBeenCalledExactlyOnceWith('task-1', null)
    expect(queryDateInput()).not.toBeInTheDocument()
    expect(dueButton).toHaveFocus()
  })

  it('AC-12.1 the overdue badge in the list is a time fill with on-time text, shaped as a pill', () => {
    renderItem(withDue('2026-10-15'), MIDDLE, undefined, overdue)
    const badge = screen.getByText(overdue.text)
    expect(badge).toHaveClass('bg-time', 'text-on-time', 'rounded-[14px]')
  })

  it('AC-12.2 the "วันนี้" badge in the list is ink text behind a decorative time dot; "พรุ่งนี้" is muted text', () => {
    renderItem(withDue('2026-10-17'), MIDDLE, undefined, today)
    const badge = screen.getByText(today.text)
    expect(badge).toHaveClass('text-ink')
    expect(badge).not.toHaveClass('bg-time')
    const dot = badge.querySelector('[aria-hidden="true"]')
    expect(dot).toHaveClass('bg-time')
    expect(dot).toHaveTextContent('')
    cleanup()

    renderItem(withDue('2026-10-18'), MIDDLE, undefined, tomorrow)
    const next = screen.getByText(tomorrow.text)
    expect(next).toHaveClass('text-muted')
    expect(next.querySelector('.bg-time')).toBeNull()
    expect(next).not.toHaveClass('bg-time')
  })

  it('AC-12.3 a later date in the list is muted text with no fill and no dot', () => {
    renderItem(withDue('2026-10-24'), MIDDLE, undefined, later)
    const badge = screen.getByText(later.text)
    expect(badge).toHaveClass('text-muted')
    expect(badge).not.toHaveClass('bg-time')
    expect(badge.querySelector('.bg-time')).toBeNull()
  })

  it('S3-08 pointerdown on the due-date button, the date field or anywhere inside the editor never starts a drag', async () => {
    const user = userEvent.setup()
    const onDragStart = vi.fn()
    renderItem(withDue('2026-10-15'), MIDDLE, onDragStart, overdue)
    const dueButton = button(labels.due.buttonWithBadge('A', overdue.text))
    fireEvent.pointerDown(dueButton, PRIMARY_BUTTON)
    fireEvent.pointerDown(screen.getByText(overdue.text), PRIMARY_BUTTON) // the badge inside the button
    await user.click(dueButton)
    const editor = dateInput().parentElement as HTMLElement // the editor's own box: its empty space
    expect(editor).toContainElement(button(labels.due.done))
    for (const target of [dateInput(), editor, button(labels.due.clear), button(labels.due.done)]) {
      fireEvent.pointerDown(target, PRIMARY_BUTTON)
    }
    expect(onDragStart).not.toHaveBeenCalled()

    // Positive control: the same event on the title does start a drag, so the check above is meaningful.
    fireEvent.pointerDown(screen.getByText('A'), PRIMARY_BUTTON)
    expect(onDragStart).toHaveBeenCalledTimes(1)
    fireEvent.pointerUp(document, PRIMARY_BUTTON)
    await tick(60) // dnd-kit swallows clicks for 50ms after a pointer drag
  })

  it('S3-08 with the 5px drag distance the app uses: the title starts a drag once the pointer has moved more than 5px, the due-date button and the editor never do', async () => {
    const user = userEvent.setup()
    const onDragStart = vi.fn()
    const task = withDue('2026-10-15')
    const handlers = {
      onMoveUp: vi.fn(), onMoveDown: vi.fn(), onComplete: vi.fn(), onDelete: vi.fn(), focusFallback: vi.fn(), onSetDueDate: vi.fn(), onRename: vi.fn(),
    }
    // Same sensor and activation distance as TaskList (the shared TestDnd above drops the distance).
    function AppDistanceDnd({ children }: { children: ReactNode }) {
      const sensors = useSensors(useSensor(CardPointerSensor, { activationConstraint: { distance: 5 } }))
      return (
        <DndContext sensors={sensors} onDragStart={onDragStart}>
          {children}
        </DndContext>
      )
    }
    render(
      <AppDistanceDnd>
        <SortableContext items={[task.id]}>
          <ul>
            <TaskItem task={task} dueBadge={overdue} {...MIDDLE} {...handlers} />
          </ul>
        </SortableContext>
      </AppDistanceDnd>,
    )
    const press = (target: Element) => fireEvent.pointerDown(target, { ...PRIMARY_BUTTON, clientX: 100, clientY: 100 })
    const moveTo = (x: number) => fireEvent.pointerMove(document, { ...PRIMARY_BUTTON, clientX: x, clientY: 100 })
    const release = () => fireEvent.pointerUp(document, PRIMARY_BUTTON)

    const dueButton = button(labels.due.buttonWithBadge('A', overdue.text))
    await user.click(dueButton)
    const editor = dateInput().parentElement as HTMLElement
    for (const target of [dueButton, dateInput(), button(labels.due.done), editor]) {
      press(target)
      moveTo(115) // 15px
      release()
    }
    expect(onDragStart).not.toHaveBeenCalled()
    expect(dateInput()).toBeInTheDocument() // none of this closed the editor

    // Control: the same gesture from the title is a drag, but only past 5px.
    press(screen.getByText('A'))
    moveTo(103)
    expect(onDragStart).not.toHaveBeenCalled()
    moveTo(115)
    expect(onDragStart).toHaveBeenCalledTimes(1)
    release()
    await tick(60) // dnd-kit swallows clicks for 50ms after a pointer drag
  })

  it('S3-09 "เสร็จ" and pressing the due-date button a second time both close the editor with focus on the due-date button', async () => {
    const user = userEvent.setup()
    const { onSetDueDate } = renderItem(withDue('2026-10-24'), MIDDLE, undefined, later)
    const dueButton = button(labels.due.buttonWithBadge('A', '24 ต.ค.'))
    await user.click(dueButton)
    expect(dateInput()).toHaveFocus()
    await user.click(button(labels.due.done))
    expect(queryDateInput()).not.toBeInTheDocument()
    expect(dueButton).toHaveFocus()
    expect(dueButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(dueButton)
    expect(dateInput()).toHaveFocus()
    expect(dueButton).toHaveAttribute('aria-expanded', 'true')
    await user.click(dueButton) // the same button again
    expect(queryDateInput()).not.toBeInTheDocument()
    expect(dueButton).toHaveFocus()
    expect(dueButton).toHaveAttribute('aria-expanded', 'false')
    expect(onSetDueDate).not.toHaveBeenCalled()
  })

  it('S3-09 Escape inside the editor closes it and returns focus to the due-date button, from the field or from a button', async () => {
    const user = userEvent.setup()
    const { onSetDueDate } = renderItem(withDue('2026-10-15'), MIDDLE, undefined, overdue)
    const dueButton = button(labels.due.buttonWithBadge('A', overdue.text))
    await user.click(dueButton)
    expect(dateInput()).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(queryDateInput()).not.toBeInTheDocument()
    expect(dueButton).toHaveFocus()

    await user.keyboard('{Enter}') // the button is a real button: Enter opens the editor again
    expect(dateInput()).toHaveFocus()
    button(labels.due.done).focus()
    await user.keyboard('{Escape}')
    expect(queryDateInput()).not.toBeInTheDocument()
    expect(dueButton).toHaveFocus()
    expect(onSetDueDate).not.toHaveBeenCalled()
  })

  it.each<[string, Task, DueBadge | null]>([
    ['no due date', makeTask('A'), null],
    ['an overdue badge', withDue('2026-10-15'), overdue],
    ['a "วันนี้" badge', withDue('2026-10-17'), today],
    ['a "พรุ่งนี้" badge', withDue('2026-10-18'), tomorrow],
    ['a date badge', withDue('2026-10-24'), later],
  ])('S3-13 with %s the accessible name of the due-date button contains the text shown on it', (_label, task, badge) => {
    renderItem(task, MIDDLE, undefined, badge)
    const name = badge === null ? labels.due.button('A') : labels.due.buttonWithBadge('A', badge.text)
    const dueButton = button(name)
    const shown = visibleText(dueButton)
    expect(shown).toBe(badge === null ? labels.due.add : badge.text)
    expect(dueButton).toHaveAccessibleName(expect.stringContaining(shown))
    expect(dueButton).toHaveAccessibleName(expect.stringContaining('A'))
  })

  it('S3-15 an empty value from the date field (a cleared day / month / year part) is ignored: nothing is removed', async () => {
    const user = userEvent.setup()
    const { onSetDueDate } = renderItem(withDue('2026-10-24'), MIDDLE, undefined, later)
    await user.click(button(labels.due.buttonWithBadge('A', '24 ต.ค.')))
    fireEvent.change(dateInput(), { target: { value: '' } })
    expect(onSetDueDate).not.toHaveBeenCalled()
    expect(dateInput()).toBeInTheDocument()
    expect(button(labels.due.buttonWithBadge('A', '24 ต.ค.'))).toBeInTheDocument()
    expect(button(labels.due.clear)).toBeInTheDocument() // removing still goes through this button only
    // … and typing the rest of the date afterwards is reported normally
    fireEvent.change(dateInput(), { target: { value: '2026-10-27' } })
    expect(onSetDueDate).toHaveBeenCalledExactlyOnceWith('task-1', '2026-10-27')
  })

  it('S3-17 a year below 1000 from the date field (the year being typed digit by digit) is ignored until the year is complete', async () => {
    const user = userEvent.setup()
    const { onSetDueDate } = renderItem(makeTask('A'))
    await user.click(button(labels.due.button('A')))
    // What Chromium reports while "2026" is typed into the year part of 20/11/____.
    for (const value of ['0002-11-20', '0020-11-20', '0202-11-20', '0999-12-31']) {
      fireEvent.change(dateInput(), { target: { value } })
    }
    expect(onSetDueDate).not.toHaveBeenCalled()
    fireEvent.change(dateInput(), { target: { value: '2026-11-20' } })
    expect(onSetDueDate).toHaveBeenCalledExactlyOnceWith('task-1', '2026-11-20')
    fireEvent.change(dateInput(), { target: { value: '1000-01-01' } }) // four digits: a complete year, however old
    expect(onSetDueDate).toHaveBeenLastCalledWith('task-1', '1000-01-01')
  })
})

describe('rename in a row (slice 4)', () => {
  const PRIMARY_BUTTON = { isPrimary: true, button: 0 }
  const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))
  const titleButton = (title = 'A') => button(labels.rename.button(title))
  const queryTitleButton = (title = 'A') => screen.queryByRole('button', { name: labels.rename.button(title) })
  const titleInput = (title = 'A') =>
    screen.getByRole<HTMLInputElement>('textbox', { name: labels.rename.input(title) })
  const queryTitleInput = (title = 'A') => screen.queryByRole('textbox', { name: labels.rename.input(title) })

  // The title is a place to drag from, so these rows are rendered with the sensor exactly as TaskList sets it up:
  // a press becomes a drag only after 5px. (The shared TestDnd drops that distance, which would turn every click
  // on the title into a drag.)
  function renderRow(task: Task, onDragStart?: OnDragStart, dueBadge: DueBadge | null = null) {
    const handlers = {
      onMoveUp: vi.fn(), onMoveDown: vi.fn(), onComplete: vi.fn(), onDelete: vi.fn(), focusFallback: vi.fn(), onSetDueDate: vi.fn(), onRename: vi.fn(),
    }
    function AppDistanceDnd({ children }: { children: ReactNode }) {
      const sensors = useSensors(useSensor(CardPointerSensor, { activationConstraint: { distance: 5 } }))
      return (
        <DndContext sensors={sensors} onDragStart={onDragStart}>
          {children}
        </DndContext>
      )
    }
    render(
      <AppDistanceDnd>
        <SortableContext items={[task.id]}>
          <ul>
            <TaskItem task={task} dueBadge={dueBadge} {...MIDDLE} {...handlers} />
          </ul>
        </SortableContext>
      </AppDistanceDnd>,
    )
    return handlers
  }
  const press = (target: Element) => fireEvent.pointerDown(target, { ...PRIMARY_BUTTON, clientX: 100, clientY: 100 })
  const moveTo = (x: number) => fireEvent.pointerMove(document, { ...PRIMARY_BUTTON, clientX: x, clientY: 100 })
  const release = () => fireEvent.pointerUp(document, PRIMARY_BUTTON)

  it.each([
    ['the "แก้ชื่อ" button', () => button(labels.rename.button('ซื้อนม'))],
    ['the title text', () => screen.getByText('ซื้อนม')],
  ])('AC-14.1 pressing %s puts a field in place of the title: the old text, focus, caret at the end', async (_label, target) => {
    const user = userEvent.setup()
    const { onRename } = renderRow(makeTask('ซื้อนม'))
    await user.click(target())
    const input = titleInput('ซื้อนม')
    expect(input).toHaveValue('ซื้อนม')
    expect(input).toHaveFocus()
    expect([input.selectionStart, input.selectionEnd]).toEqual(['ซื้อนม'.length, 'ซื้อนม'.length])
    expect(queryTitleButton('ซื้อนม')).not.toBeInTheDocument() // the field replaces the title, it is not shown next to it
    expect(screen.queryByText('ซื้อนม')).not.toBeInTheDocument()
    expect(onRename).not.toHaveBeenCalled()
  })

  it.each<[string, (user: ReturnType<typeof userEvent.setup>) => Promise<void>]>([
    ['Enter', (user) => user.keyboard('{Enter}')],
    ['leaving the field (blur)', (user) => user.tab()],
  ])('AC-14.2 "  ซื้อนมสด  " then %s saves the trimmed title once and closes the field', async (_label, finish) => {
    const user = userEvent.setup()
    const { onRename } = renderRow(makeTask('A'))
    await user.click(titleButton())
    await user.clear(titleInput())
    await user.keyboard('  ซื้อนมสด  ')
    expect(titleInput()).toHaveValue('  ซื้อนมสด  ') // spaces can be typed: the row's drag keys do not eat them
    await finish(user)
    expect(onRename).toHaveBeenCalledExactlyOnceWith('task-1', 'ซื้อนมสด')
    expect(queryTitleInput()).not.toBeInTheDocument()
    expect(titleButton()).toBeInTheDocument()
  })

  it('AC-14.3 Escape gives the old title back and saves nothing', async () => {
    const user = userEvent.setup()
    const { onRename } = renderRow(makeTask('A'))
    await user.click(titleButton())
    await user.keyboard('XYZ')
    expect(titleInput()).toHaveValue('AXYZ')
    await user.keyboard('{Escape}')
    expect(onRename).not.toHaveBeenCalled()
    expect(queryTitleInput()).not.toBeInTheDocument()
    expect(screen.getByText('A')).toBe(titleButton())
    // Opening it again starts from the saved title, not from what was typed and thrown away.
    await user.click(titleButton())
    expect(titleInput()).toHaveValue('A')
  })

  it.each<[string, string, (user: ReturnType<typeof userEvent.setup>) => Promise<void>]>([
    ['an emptied field', '', (user) => user.keyboard('{Enter}')],
    ['a field with only spaces', '   ', (user) => user.keyboard('{Enter}')],
    ['an emptied field', '', (user) => user.tab()],
  ])('AC-14.4 %s (%j) gives the old title back when it is confirmed or left', async (_label, typed, finish) => {
    const user = userEvent.setup()
    const { onRename } = renderRow(makeTask('A'))
    await user.click(titleButton())
    await user.clear(titleInput())
    if (typed !== '') await user.keyboard(typed)
    expect(titleInput()).toHaveValue(typed)
    await finish(user)
    expect(onRename).not.toHaveBeenCalled()
    expect(queryTitleInput()).not.toBeInTheDocument()
    expect(titleButton()).toHaveTextContent('A')
  })

  it('AC-14.5 while the title is being edited no pointer drag starts from that row: the field, the card, the ⠿ handle', async () => {
    const user = userEvent.setup()
    const onDragStart = vi.fn()
    renderRow(makeTask('A'), onDragStart)
    await user.click(titleButton())
    const row = screen.getByRole('listitem')
    for (const target of [titleInput(), row, button(labels.dragHandle('A')), button(labels.due.button('A'))]) {
      press(target)
      moveTo(115) // 15px, three times the distance that starts a drag
      release()
    }
    expect(onDragStart).not.toHaveBeenCalled()
    expect(titleInput()).toBeInTheDocument()

    // Positive control: once editing is over the very same gesture on the very same card is a drag.
    await user.keyboard('{Escape}')
    press(row)
    moveTo(115)
    expect(onDragStart).toHaveBeenCalledTimes(1)
    release()
    await tick(60) // dnd-kit swallows clicks for 50ms after a pointer drag
  })

  it('S4-04 dragging by the title (more than 5px) drags the row and opens no field; a press released in place opens it', async () => {
    const onDragStart = vi.fn()
    const handlers = renderRow(makeTask('A'), onDragStart)

    press(titleButton())
    moveTo(103)
    expect(onDragStart).not.toHaveBeenCalled()
    moveTo(115)
    expect(onDragStart).toHaveBeenCalledTimes(1) // the title is still a place to drag the row from
    release()
    fireEvent.click(titleButton()) // the click a browser sends after the release: it must not count as "edit"
    expect(queryTitleInput()).not.toBeInTheDocument()
    await tick(60)

    press(titleButton())
    release()
    fireEvent.click(titleButton()) // no movement: an ordinary click
    expect(titleInput()).toHaveFocus()
    expect(onDragStart).toHaveBeenCalledTimes(1)
    expect(handlers.onRename).not.toHaveBeenCalled()
  })

  it('S4-05 the field saves at most once: nothing when nothing changed, once after Enter, never after Escape — whatever is clicked next', async () => {
    const user = userEvent.setup()
    const { onRename, onMoveDown } = renderRow(makeTask('A'))
    // opened and left without a change
    await user.click(titleButton())
    await user.tab()
    expect(queryTitleInput()).not.toBeInTheDocument()
    expect(onRename).not.toHaveBeenCalled()
    // Enter, then the focus moves on
    await user.click(titleButton())
    await user.keyboard('2{Enter}')
    await user.click(button(labels.moveDown('A')))
    expect(onRename).toHaveBeenCalledExactlyOnceWith('task-1', 'A2')
    // Escape, then the focus moves on
    onRename.mockClear()
    await user.click(titleButton())
    await user.keyboard('zzz{Escape}')
    await user.click(button(labels.moveDown('A')))
    expect(onRename).not.toHaveBeenCalled()
    expect(onMoveDown).toHaveBeenCalledTimes(2)
  })

  it('S4-06 the title is a real button named "แก้ชื่อ: {title}" that carries the visible title and is skipped by Tab; the field has a name', async () => {
    const user = userEvent.setup()
    renderRow(makeTask('ซื้อนม'))
    const title = titleButton('ซื้อนม')
    expect(title).toBeInstanceOf(HTMLButtonElement)
    expect(title).toHaveAttribute('type', 'button')
    expect(title).toHaveAttribute('tabindex', '-1') // PO 2026-11-19: the Tab order of the row stays as P2-10 has it
    expect(title).toHaveAccessibleName('แก้ชื่อ: ซื้อนม')
    expect(title.textContent).toBe('ซื้อนม')
    expect(title).toHaveAccessibleName(expect.stringContaining(title.textContent ?? '')) // what is seen is in the name
    await user.click(title)
    expect(titleInput('ซื้อนม')).toHaveAttribute('type', 'text')
    expect(titleInput('ซื้อนม')).toHaveAccessibleName('ชื่องาน: ซื้อนม')
  })

  it.each([
    ['Enter', '{Enter}'],
    ['Escape', '{Escape}'],
  ])('S4-07 after %s focus is back on the title button, so the next ⌘Z is outside the field', async (_label, key) => {
    const user = userEvent.setup()
    renderRow(makeTask('A'))
    await user.click(titleButton())
    await user.keyboard(`x${key}`)
    expect(titleButton()).toHaveFocus()
  })

  it('S4-07 leaving the field by clicking another control leaves focus on that control', async () => {
    const user = userEvent.setup()
    const { onRename } = renderRow(makeTask('A'))
    await user.click(titleButton())
    await user.keyboard('x')
    await user.click(button(labels.moveDown('A')))
    expect(onRename).toHaveBeenCalledExactlyOnceWith('task-1', 'Ax')
    expect(button(labels.moveDown('A'))).toHaveFocus()
  })

  it('SG-03 no blur inside blur while renaming: the title is plain text on the glass row and the field is a well, never glass or chip', async () => {
    const user = userEvent.setup()
    renderRow({ ...makeTask('A'), dueDate: '2026-10-24' }, undefined, { kind: 'later', text: '24 ต.ค.' })
    const row = screen.getByRole('listitem')
    expect(row).toHaveClass('glass')
    expect(titleButton()).not.toHaveClass('glass')
    expect(titleButton()).not.toHaveClass('chip')
    // the due-date editor open first, then the title field: both editors at once, still nothing inside the row is glass
    await user.click(button(labels.due.buttonWithBadge('A', '24 ต.ค.')))
    await user.click(titleButton())
    expect(screen.getByLabelText(labels.due.dateInput('A'))).toBeInTheDocument()
    expect(titleInput()).toHaveClass('well')
    expect(titleInput()).not.toHaveClass('glass')
    expect(titleInput()).not.toHaveClass('chip')
    expect(row.querySelectorAll('.glass')).toHaveLength(0)
  })

  it('S4-08 the title field and the due-date editor of one row are independent: Escape in the title field closes only that field', async () => {
    const user = userEvent.setup()
    const badge: DueBadge = { kind: 'later', text: '24 ต.ค.' }
    const { onRename, onSetDueDate } = renderRow({ ...makeTask('A'), dueDate: '2026-10-24' }, undefined, badge)
    const dateInput = () => screen.queryByLabelText<HTMLInputElement>(labels.due.dateInput('A'))
    await user.click(button(labels.due.buttonWithBadge('A', '24 ต.ค.')))
    expect(dateInput()).toBeInTheDocument()
    await user.click(titleButton()) // opening the title field does not close the date editor
    expect(dateInput()).toBeInTheDocument()
    await user.keyboard('zzz{Escape}')
    expect(queryTitleInput()).not.toBeInTheDocument()
    expect(dateInput()).toBeInTheDocument()
    expect(dateInput()).toHaveValue('2026-10-24')
    expect(onRename).not.toHaveBeenCalled()
    expect(onSetDueDate).not.toHaveBeenCalled()
  })
})
