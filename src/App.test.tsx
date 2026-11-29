import { StrictMode } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import App from './App'
import { labels } from './lib/labels'
import { STORAGE_KEY } from './lib/storage'
import { ANSWER_HOLD_MS } from './lib/review'
import type { Store, Task } from './types/task'

const local = (day: number, hour: number, minute = 0) => new Date(2026, 9, day, hour, minute)

function setup(ui = <App />) {
  const user = userEvent.setup()
  return { user, ...render(ui) }
}

async function addTasks(user: UserEvent, ...titles: string[]) {
  const input = screen.getByRole('textbox', { name: labels.inputLabel })
  for (const title of titles) await user.type(input, `${title}{Enter}`)
}

// Reads row titles back from the accessible names of a per-row button.
function titlesIn(listName: string, rowButtonLabel: (title: string) => string): string[] {
  const list = screen.queryByRole('list', { name: listName })
  if (!list) return []
  const prefix = rowButtonLabel('')
  return within(list)
    .getAllByRole('button')
    .map((b) => b.getAttribute('aria-label') ?? '')
    .filter((name) => name.startsWith(prefix))
    .map((name) => name.slice(prefix.length))
}

const todoTitles = () => titlesIn(labels.todoHeading, labels.complete)
const doneTitles = () => titlesIn(labels.doneHeading, labels.uncomplete)
const button = (name: string) => screen.getByRole('button', { name })
const doneList = () => screen.getByRole('list', { name: labels.doneHeading })

function seed(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('adding and ordering', () => {
  it('P2-11 adding one task shows it in the list', async () => {
    const { user } = setup()
    await addTasks(user, 'ซื้อนม')
    expect(todoTitles()).toEqual(['ซื้อนม'])
  })

  it('P2-12 adding A, B, C lists them as C, B, A (newest first, AC-18.1)', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C')
    expect(todoTitles()).toEqual(['C', 'B', 'A'])
  })

  it('AC-18.1 a new task goes on top and the rest keep their relative order', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    expect(todoTitles()).toEqual(['B', 'A'])
    await user.click(button(labels.moveUp('A'))) // A, B: not the creation order any more
    expect(todoTitles()).toEqual(['A', 'B'])
    await addTasks(user, 'C')
    expect(todoTitles()).toEqual(['C', 'A', 'B']) // on top, and the moved pair is not re-sorted by createdAt
  })

  it('AC-18.2 after a reload the newest task is still first, in the list and in the stored array', async () => {
    const first = setup()
    await addTasks(first.user, 'A', 'B')
    first.unmount()
    setup()
    expect(todoTitles()).toEqual(['B', 'A'])
    const raw = (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Store).tasks // unsorted
    expect(raw.map((t) => t.title)).toEqual(['B', 'A'])
    expect(raw.map((t) => t.order)).toEqual([0, 1])
  })

  it('AC-18.3 undo removes the task just added from the top; redo puts it back on top', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    const undo = () => screen.getByRole('button', { name: labels.undo.undo })
    const redo = () => screen.getByRole('button', { name: labels.undo.redo })
    expect(undo()).toHaveAccessibleDescription(labels.history.add('B'))
    await user.click(undo())
    expect(todoTitles()).toEqual(['A'])
    expect(redo()).toHaveAccessibleDescription(labels.history.add('B'))
    await user.click(redo())
    expect(todoTitles()).toEqual(['B', 'A'])
  })

  it('P2-13 ↑ on B in C, B, A gives B, C, A', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C')
    await user.click(button(labels.moveUp('B')))
    expect(todoTitles()).toEqual(['B', 'C', 'A'])
  })

  it('P2-14 ↓ on B in C, B, A gives C, A, B', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C')
    await user.click(button(labels.moveDown('B')))
    expect(todoTitles()).toEqual(['C', 'A', 'B'])
  })

  it('P2-15 disabled ↑/↓ follow each task to its new position', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C')
    await user.click(button(labels.moveUp('B')))

    expect(button(labels.moveUp('B'))).toBeDisabled()
    expect(button(labels.moveDown('B'))).toBeEnabled()
    expect(button(labels.moveUp('C'))).toBeEnabled() // C was first, now second

    await user.click(button(labels.moveDown('C')))
    expect(todoTitles()).toEqual(['B', 'A', 'C'])
    expect(button(labels.moveDown('C'))).toBeDisabled()
    expect(button(labels.moveDown('A'))).toBeEnabled()
  })
})

describe('completing, undoing and deleting', () => {
  it('P2-16 ✓ moves the task into "เสร็จวันนี้"', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(button(labels.complete('A')))
    expect(todoTitles()).toEqual(['B'])
    expect(screen.getByRole('heading', { name: labels.doneHeading })).toBeInTheDocument()
    expect(doneTitles()).toEqual(['A'])
  })

  it('P2-17 ↩ puts the task back at the END of the todo list, not at its old top position', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C') // listed C, B, A
    await user.click(button(labels.complete('C')))
    await user.click(button(labels.uncomplete('C')))
    expect(todoTitles()).toEqual(['B', 'A', 'C'])
    expect(doneTitles()).toEqual([])
  })

  it('P2-18 deleting a todo task keeps the others in order', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C')
    await user.click(button(labels.remove('B')))
    expect(todoTitles()).toEqual(['C', 'A'])
  })

  it('P2-19 deleting a done task removes it', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(button(labels.complete('A')))
    await user.click(within(doneList()).getByRole('button', { name: labels.remove('A') }))
    expect(doneTitles()).toEqual([])
    expect(todoTitles()).toEqual(['B'])
  })

  it('P2-20 deletes immediately: no dialog and no window.confirm', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm')
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(button(labels.remove('A')))
    expect(confirmSpy).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(todoTitles()).toEqual([])
  })
})

describe('empty states and sections', () => {
  it('P2-21 starts with the "add your first task" empty state under the todo heading', () => {
    setup()
    expect(screen.getByRole('heading', { name: labels.todoHeading })).toBeInTheDocument()
    expect(screen.getByText(labels.emptyNoTasks)).toBeInTheDocument()
  })

  it('P2-22 the empty state disappears after adding and returns after deleting the last task', async () => {
    const { user } = setup()
    await addTasks(user, 'A')
    expect(screen.queryByText(labels.emptyNoTasks)).not.toBeInTheDocument()
    await user.click(button(labels.remove('A')))
    expect(screen.getByText(labels.emptyNoTasks)).toBeInTheDocument()
  })

  it('P2-23 finishing every task shows "all done", not "add your first task"', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(button(labels.complete('A')))
    await user.click(button(labels.complete('B')))
    expect(screen.getByText(labels.emptyAllDone)).toBeInTheDocument()
    expect(screen.queryByText(labels.emptyNoTasks)).not.toBeInTheDocument()
  })

  it('P2-24 no task finished today → no "เสร็จวันนี้" heading', async () => {
    const { user } = setup()
    await addTasks(user, 'A')
    expect(screen.queryByRole('heading', { name: labels.doneHeading })).not.toBeInTheDocument()
  })

  it('P2-25 a task finished yesterday is not shown', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(local(5, 9))
    seed([
      {
        id: 'y',
        title: 'เสร็จเมื่อวาน',
        order: 0,
        status: 'done',
        createdAt: local(4, 8).toISOString(),
        completedAt: local(4, 17).toISOString(),
      },
    ])
    setup()
    expect(screen.queryByText('เสร็จเมื่อวาน')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: labels.doneHeading })).not.toBeInTheDocument()
    expect(screen.getByText(labels.emptyNoTasks)).toBeInTheDocument()
  })

  it('P2-26 an unfinished task created yesterday is still shown today', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(local(5, 9))
    seed([{ id: 'old', title: 'ค้างจากเมื่อวาน', order: 0, status: 'todo', createdAt: local(4, 18).toISOString() }])
    setup()
    expect(todoTitles()).toEqual(['ค้างจากเมื่อวาน'])
  })
})

describe('robustness', () => {
  it('P2-27 after unmount and a fresh render the list and order are the same', async () => {
    const first = setup()
    await addTasks(first.user, 'A', 'B', 'C')
    await first.user.click(button(labels.moveUp('A'))) // C, B, A → C, A, B
    expect(todoTitles()).toEqual(['C', 'A', 'B'])
    first.unmount()

    setup()
    expect(todoTitles()).toEqual(['C', 'A', 'B'])
  })

  it('P2-28 corrupted localStorage still renders the app with the empty state', () => {
    localStorage.setItem(STORAGE_KEY, '{definitely not json')
    expect(() => setup()).not.toThrow()
    expect(screen.getByRole('heading', { name: labels.appTitle })).toBeInTheDocument()
    expect(screen.getByText(labels.emptyNoTasks)).toBeInTheDocument()
  })

  it('P2-29 inside <StrictMode> one add creates exactly one task', async () => {
    const { user } = setup(
      <StrictMode>
        <App />
      </StrictMode>,
    )
    await addTasks(user, 'A')
    expect(todoTitles()).toEqual(['A'])
  })

  it('P2-30 every todo row has a focusable drag handle; done rows have none', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'C')
    await user.click(button(labels.complete('C')))

    for (const title of ['A', 'B']) {
      const handle = button(labels.dragHandle(title))
      handle.focus()
      expect(handle).toHaveFocus()
    }
    expect(within(doneList()).queryByRole('button', { name: labels.dragHandle('C') })).not.toBeInTheDocument()
  })

  it('P2-31 done rows have no ↑ / ↓ buttons', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(button(labels.complete('A')))
    expect(within(doneList()).queryByRole('button', { name: labels.moveUp('A') })).not.toBeInTheDocument()
    expect(within(doneList()).queryByRole('button', { name: labels.moveDown('A') })).not.toBeInTheDocument()
  })

  it('P2-32 duplicate titles create separate rows that act independently', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B', 'A')
    expect(todoTitles()).toEqual(['A', 'B', 'A'])

    await user.click(screen.getAllByRole('button', { name: labels.moveUp('A') })[1])
    expect(todoTitles()).toEqual(['A', 'A', 'B'])

    await user.click(screen.getAllByRole('button', { name: labels.complete('A') })[0])
    expect(todoTitles()).toEqual(['A', 'B'])
    expect(doneTitles()).toEqual(['A'])
  })

  it('P2-33 a long list (50 tasks) still moves, completes, deletes and prepends correctly', async () => {
    seed(
      Array.from({ length: 50 }, (_, i): Task => ({
        id: `seed-${i + 1}`,
        title: `งาน ${i + 1}`,
        order: i,
        status: 'todo',
        createdAt: '2026-10-05T02:00:00.000Z',
      })),
    )
    const { user } = setup()
    expect(todoTitles()).toHaveLength(50)

    await user.click(button(labels.moveUp('งาน 50')))
    expect(todoTitles().slice(-2)).toEqual(['งาน 50', 'งาน 49'])

    await user.click(button(labels.complete('งาน 1')))
    await user.click(button(labels.remove('งาน 25')))
    expect(todoTitles()).toHaveLength(48)
    expect(todoTitles()[0]).toBe('งาน 2')
    expect(todoTitles()).not.toContain('งาน 25')
    expect(doneTitles()).toEqual(['งาน 1'])

    await addTasks(user, 'งานใหม่')
    expect(todoTitles()).toHaveLength(49)
    expect(todoTitles().at(0)).toBe('งานใหม่')
    expect(todoTitles()[1]).toBe('งาน 2') // the rest kept their order
  })
})

describe('P3 focus after a row leaves its list', () => {
  const addTaskBox = () => screen.getByRole('textbox', { name: labels.inputLabel })

  // [case, tasks, clicked, expected focus owner (null = the add-task box)]
  // Todo rows are listed newest first, so adding A, B, C shows C, B, A.
  const cases: Array<[string, string[], string, string | null]> = [
    ['the same button in the next row', ['A', 'B', 'C'], 'B', 'A'],
    ['the previous row when the last row is used', ['A', 'B', 'C'], 'A', 'B'],
    ['the add-task box when no row is left', ['A'], 'A', null],
  ]

  it.each(cases)('P3-01 ✓ in the todo list moves focus to %s', async (_case, tasks, clicked, expected) => {
    const { user } = setup()
    await addTasks(user, ...tasks)
    await user.click(button(labels.complete(clicked)))
    expect(expected === null ? addTaskBox() : button(labels.complete(expected))).toHaveFocus()
  })

  it.each(cases)('P3-02 ✕ in the todo list moves focus to %s', async (_case, tasks, clicked, expected) => {
    const { user } = setup()
    await addTasks(user, ...tasks)
    await user.click(button(labels.remove(clicked)))
    expect(expected === null ? addTaskBox() : button(labels.remove(expected))).toHaveFocus()
  })

  // Done rows are listed newest first, so completing A, B, C in order shows C, B, A.
  const doneCases: Array<[string, string[], string, string | null]> = [
    ['the same button in the next row', ['A', 'B', 'C'], 'B', 'A'],
    ['the previous row when the last row is used', ['A', 'B', 'C'], 'A', 'B'],
    ['the add-task box when no row is left', ['A'], 'A', null],
  ]

  async function completeAll(user: UserEvent, tasks: string[]) {
    await addTasks(user, ...tasks)
    for (const title of tasks) await user.click(button(labels.complete(title)))
  }

  it.each(doneCases)('P3-03 ↩ in "เสร็จวันนี้" moves focus to %s', async (_case, tasks, clicked, expected) => {
    const { user } = setup()
    await completeAll(user, tasks)
    await user.click(within(doneList()).getByRole('button', { name: labels.uncomplete(clicked) }))
    expect(expected === null ? addTaskBox() : button(labels.uncomplete(expected))).toHaveFocus()
  })

  it.each(doneCases)('P3-04 ✕ in "เสร็จวันนี้" moves focus to %s', async (_case, tasks, clicked, expected) => {
    const { user } = setup()
    await completeAll(user, tasks)
    await user.click(within(doneList()).getByRole('button', { name: labels.remove(clicked) }))
    expect(
      expected === null ? addTaskBox() : within(doneList()).getByRole('button', { name: labels.remove(expected) }),
    ).toHaveFocus()
  })
})

describe('v2 store and newer-version data', () => {
  const todo = (id: string, title: string, order: number, dueDate?: string): Task => ({
    id, title, order, status: 'todo', createdAt: local(5, 1).toISOString(), ...(dueDate === undefined ? {} : { dueDate }),
  })
  const doneToday = (): Task => ({
    id: 'd', title: 'เสร็จแล้ว', order: 9, status: 'done', createdAt: local(5, 1).toISOString(), completedAt: local(5, 8).toISOString(),
  })
  const freezeToday = () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(local(5, 9))
  }
  const addTaskBox = () => screen.getByRole('textbox', { name: labels.inputLabel })

  it('AC-16.4 shows the newer-version message from labels, disables adding, hides the empty state, and leaves storage untouched', async () => {
    const raw = '{\n  "schemaVersion": 3,\n  "tasks": []\n}\n'
    localStorage.setItem(STORAGE_KEY, raw)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    const { user } = setup()
    const message = screen.getByText(labels.newerVersion)
    expect(message).toHaveAttribute('role', 'status')
    expect(addTaskBox()).toBeDisabled()
    expect(button(labels.addButton)).toBeDisabled()
    expect(screen.queryByText(labels.emptyNoTasks)).not.toBeInTheDocument()
    expect(screen.queryByText(labels.emptyAllDone)).not.toBeInTheDocument()
    expect(todoTitles()).toEqual([])

    await user.click(button(labels.addButton))
    expect(setItem).not.toHaveBeenCalled()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(localStorage.getItem('task-priority-app:tasks:corrupt-backup')).toBeNull()
  })

  it.each<[string, Task[]]>([
    ['no done task', [todo('a', 'A', 0)]],
    ['a task finished today', [todo('a', 'A', 0), doneToday()]],
  ])('S0-08 renders the newer-version message and no lists when the newer store holds %s', (_label, tasks) => {
    freezeToday()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 3, tasks }))
    setup()
    expect(screen.getByText(labels.newerVersion)).toHaveAttribute('role', 'status')
    expect(screen.getByRole('heading', { name: labels.todoHeading })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: labels.todoHeading })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: labels.doneHeading })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: labels.doneHeading })).not.toBeInTheDocument()
  })

  it('S0-01 renders todo and done-today tasks from a v2 store, including a task with dueDate', () => {
    freezeToday()
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 2, tasks: [todo('b', 'B', 1), todo('a', 'A', 0, '2026-10-17'), doneToday()] }),
    )
    setup()
    expect(todoTitles()).toEqual(['A', 'B'])
    expect(doneTitles()).toEqual(['เสร็จแล้ว'])
    expect(screen.queryByText(/2026-10-17|17\/10\/2026/)).not.toBeInTheDocument() // the raw date is never shown …
    expect(button(labels.due.buttonWithBadge('A', '17 ต.ค.'))).toBeInTheDocument() // … it reads as a label (slice 3)
    expect(button(labels.due.button('B'))).toBeInTheDocument()
    expect(screen.queryByText(labels.newerVersion)).not.toBeInTheDocument()
    expect(addTaskBox()).toBeEnabled()
    expect(button(labels.addButton)).toBeEnabled()
  })
})

describe('review mode (slice 1)', () => {
  // Every answer is held for ANSWER_HOLD_MS: run on fake timers and settle after each answer.
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }))
  const setupReview = () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    return { user, ...render(<App />) }
  }
  const settle = () => act(() => vi.advanceTimersByTime(ANSWER_HOLD_MS))
  async function pick(user: UserEvent, target: HTMLElement) {
    await user.click(target)
    settle()
  }
  const dialog = () => screen.getByRole('dialog')
  const reviewButton = () => screen.getByRole('button', { name: labels.review.button })
  const storedTodo = () =>
    (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{"schemaVersion":2,"tasks":[]}') as Store).tasks
      .filter((t) => t.status === 'todo')
      .sort((a, b) => a.order - b.order)
      .map((t) => t.title)
  const card = (title: string) => within(dialog()).getByRole('button', { name: title })
  function expectPair(upper: string, lower: string, k: number, total: number) {
    expect(card(upper)).toHaveAttribute('data-position', 'upper')
    expect(card(lower)).toHaveAttribute('data-position', 'lower')
    expect(within(dialog()).getByText(labels.review.counter(k, total))).toBeInTheDocument()
  }
  async function openWith(user: UserEvent, ...titles: string[]) {
    await addTasks(user, ...titles)
    await user.click(reviewButton())
  }

  it.each<[number, boolean]>([
    [0, true],
    [1, true],
    [2, false],
  ])('AC-6.1 with %i todo tasks the review button disabled=%s and explains why', async (count, disabled) => {
    const { user } = setupReview()
    await addTasks(user, ...['A', 'B'].slice(0, count))
    if (disabled) {
      expect(reviewButton()).toBeDisabled()
      expect(reviewButton()).toHaveAccessibleDescription(labels.review.needTwo)
    } else {
      expect(reviewButton()).toBeEnabled()
      expect(reviewButton()).not.toHaveAccessibleDescription(labels.review.needTwo)
    }
  })

  it('AC-6.2 the mode replaces the page: dialog with question, two cards, counter, skip, close — no text box, list or done section', async () => {
    const { user } = setupReview()
    await addTasks(user, 'A', 'B', 'C', 'X')
    await user.click(button(labels.complete('X')))
    expect(screen.getByRole('heading', { name: labels.doneHeading })).toBeInTheDocument()
    await user.click(reviewButton())

    expect(dialog()).toHaveAttribute('aria-modal', 'true')
    expect(dialog()).toHaveAccessibleName(labels.review.question)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: labels.doneHeading })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: labels.todoHeading })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: labels.review.question })).toBeInTheDocument()
    expectPair('B', 'A', 1, 2)
    expect(within(dialog()).getAllByRole('button').map((b) => b.dataset.position ?? b.textContent)).toEqual([
      'upper',
      'lower',
      labels.review.skip,
      labels.review.close,
    ])
  })

  it.each<[string, (user: UserEvent) => Promise<void>]>([
    ['the close button', async (user) => user.click(screen.getByRole('button', { name: labels.review.close }))],
    ['Escape', async (user) => user.keyboard('{Escape}')],
    [
      'close on the summary',
      async (user) => {
        await pick(user, card('B'))
        await user.click(screen.getByRole('button', { name: labels.review.close }))
      },
    ],
  ])('AC-6.4 focus goes to the upper card on open and back to the review button after closing with %s', async (_how, closeIt) => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B') // listed B, A: B is the upper card
    expect(card('B')).toHaveFocus()
    await closeIt(user)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(reviewButton()).toHaveFocus()
  })

  it('AC-7.1 A, B, C, D (listed D, C, B, A) start with B on top, A below, "คำถาม 1 จาก 3"', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    expectPair('B', 'A', 1, 3)
  })

  it('AC-7.2 picking the lower card A stores D, C, A, B at once and asks C vs A next', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    await pick(user, card('A'))
    expect(storedTodo()).toEqual(['D', 'C', 'A', 'B'])
    expectPair('C', 'A', 2, 3)
  })

  it.each<[string, () => HTMLElement]>([
    ['the upper card B', () => card('B')],
    ['skip', () => screen.getByRole('button', { name: labels.review.skip })],
  ])('AC-7.3 choosing %s keeps the order and asks C vs B next', async (_label, target) => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    await pick(user, target())
    expect(storedTodo()).toEqual(['D', 'C', 'B', 'A'])
    expectPair('C', 'B', 2, 3)
  })

  it('AC-7.4 picking A (the bottom task) every time ends with A, D, C, B in state and storage', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    for (let i = 0; i < 3; i++) await pick(user, card('A'))
    expect(storedTodo()).toEqual(['A', 'D', 'C', 'B'])
    await user.click(screen.getByRole('button', { name: labels.review.close }))
    expect(todoTitles()).toEqual(['A', 'D', 'C', 'B'])
  })

  it('AC-7.5 after the last question the summary names the top task with "again" and "close" and no cards', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    for (let i = 0; i < 3; i++) await pick(user, card('A'))
    expect(within(dialog()).getByText(labels.review.topTask('A'))).toBeInTheDocument()
    expect(within(dialog()).getByRole('button', { name: labels.review.again })).toBeInTheDocument()
    expect(within(dialog()).getByRole('button', { name: labels.review.close })).toBeInTheDocument()
    expect(within(dialog()).queryByRole('button', { name: 'A' })).not.toBeInTheDocument()
    expect(dialog().querySelector('[data-position]')).toBeNull()
  })

  it('AC-7.6 "again" starts over from the bottom pair of the new order with the counter at 1', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    for (let i = 0; i < 3; i++) await pick(user, card('A')) // A, D, C, B
    await user.click(screen.getByRole('button', { name: labels.review.again }))
    expectPair('C', 'B', 1, 3)
    expect(card('C')).toHaveFocus()
  })

  it.each<[string, (user: UserEvent) => Promise<void>]>([
    ['close', async (user) => user.click(screen.getByRole('button', { name: labels.review.close }))],
    ['Escape', async (user) => user.keyboard('{Escape}')],
    [
      'Escape after clicking the header title',
      async (user) => {
        await user.click(screen.getByRole('heading', { name: labels.appTitle }))
        await user.keyboard('{Escape}')
      },
    ],
  ])('AC-8.1 after 2 answers (1 swap) %s closes at once, without a confirm, showing the new order', async (_how, closeIt) => {
    const confirmSpy = vi.spyOn(window, 'confirm')
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    await pick(user, card('A')) // q1 B/A → lower A swaps: D, C, A, B
    await pick(user, card('C')) // q2 C/A → keep
    await closeIt(user)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(confirmSpy).not.toHaveBeenCalled()
    expect(todoTitles()).toEqual(['D', 'C', 'A', 'B'])
  })

  it('AC-10.1 only the four mode controls can take focus while the mode is open', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C')
    const focusable = [...document.querySelectorAll<HTMLElement>('button, input, a[href], select, textarea, [tabindex]')].filter(
      (el) => !el.hasAttribute('disabled') && el.tabIndex >= 0,
    )
    expect(focusable).toEqual([card('B'), card('A'), button(labels.review.skip), button(labels.review.close)])
  })

  it.each([['{Enter}'], [' ']])('AC-10.2 %s on the focused lower card works like clicking it', async (key) => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D')
    await user.tab()
    expect(card('A')).toHaveFocus()
    await user.keyboard(key)
    settle()
    expect(storedTodo()).toEqual(['D', 'C', 'A', 'B'])
    expectPair('C', 'A', 2, 3)
  })

  it('AC-10.3 the polite live region announces each new pair and then the summary', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C')
    const live = () => dialog().querySelector('[aria-live="polite"]')
    expect(live()).toHaveTextContent(labels.review.announcePair('B', 'A', 1, 2))
    await pick(user, card('A')) // lower → C, A, B
    expect(live()).toHaveTextContent(labels.review.announcePair('C', 'A', 2, 2))
    await pick(user, card('C'))
    expect(live()).toHaveTextContent(labels.review.announceDone('C'))
  })

  it('AC-F1.1 exactly two todo tasks ask one question and then show the summary', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B') // listed B, A
    expectPair('B', 'A', 1, 1)
    await pick(user, screen.getByRole('button', { name: labels.review.skip }))
    expect(within(dialog()).getByText(labels.review.topTask('B'))).toBeInTheDocument()
  })

  it('AC-F1.3 after a swap, a fresh render opens on the normal list with the swap kept', async () => {
    const first = setupReview()
    await openWith(first.user, 'A', 'B', 'C') // listed C, B, A
    await pick(first.user, card('A')) // lower A swaps: C, A, B
    first.unmount()
    setupReview()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(todoTitles()).toEqual(['C', 'A', 'B'])
  })

  it('S1-09 a task finished today is never a card during the round', async () => {
    const { user } = setupReview()
    await addTasks(user, 'A', 'X', 'B', 'C')
    await user.click(button(labels.complete('X')))
    await user.click(reviewButton())
    for (let i = 0; i < 2; i++) {
      expect(within(dialog()).queryByRole('button', { name: 'X' })).not.toBeInTheDocument()
      await pick(user, card(i === 0 ? 'A' : 'C')) // C, B, A: lower A swaps, then upper C keeps
    }
    expect(within(dialog()).queryByRole('button', { name: 'X' })).not.toBeInTheDocument()
    expect(storedTodo()).toEqual(['C', 'A', 'B'])
  })

  it('S1-10 the two cards share one className through a whole round', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C')
    for (const title of ['A', 'C']) {
      const [upper, lower] = within(dialog()).getAllByRole('button').slice(0, 2)
      expect(upper.className).toBe(lower.className)
      await pick(user, card(title))
    }
  })

  it('S1-11 data from a newer version shows no review button', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 3, tasks: [] }))
    setupReview()
    expect(screen.getByText(labels.newerVersion)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: labels.review.button })).not.toBeInTheDocument()
  })

  it('S1-12 a second click on the same card during the hold is ignored: one swap, the answered pair stays with a ✓, then the next pair', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D') // listed D, C, B, A
    await user.click(card('A'))
    await user.click(card('A'))
    expect(storedTodo()).toEqual(['D', 'C', 'A', 'B'])
    expectPair('B', 'A', 1, 3)
    expect(card('A')).toHaveAttribute('data-chosen', 'true')
    expect(card('A')).toHaveAttribute('aria-disabled', 'true')
    expect(card('B')).toHaveClass('opacity-50')
    settle()
    expect(storedTodo()).toEqual(['D', 'C', 'A', 'B'])
    expectPair('C', 'A', 2, 3)
    expect(card('A')).not.toHaveAttribute('aria-disabled')
  })

})

// Keyboard shortcuts are matched on e.code, so the key itself can be a Thai letter.
const keyZ = (extra: KeyboardEventInit = {}) => ({ code: 'KeyZ', key: 'ผ', ...extra })
const keyY = (extra: KeyboardEventInit = {}) => ({ code: 'KeyY', key: 'ๅ', ...extra })
const undoButton = () => screen.getByRole('button', { name: labels.undo.undo })
const redoButton = () => screen.getByRole('button', { name: labels.undo.redo })

describe('undo / redo (slice 2)', () => {
  it('AC-15.3 undo and redo start disabled and follow the history', async () => {
    const { user } = setup()
    expect(undoButton()).toBeDisabled()
    expect(redoButton()).toBeDisabled()
    await addTasks(user, 'A')
    expect(undoButton()).toBeEnabled()
    expect(redoButton()).toBeDisabled()
    await user.click(undoButton())
    expect(todoTitles()).toEqual([])
    expect(undoButton()).toBeDisabled()
    expect(redoButton()).toBeEnabled()
    await user.click(redoButton())
    expect(todoTitles()).toEqual(['A'])
  })

  it.each<[string, KeyboardEventInit]>([
    ['Ctrl+Z', keyZ({ ctrlKey: true })],
    ['⌘Z', keyZ({ metaKey: true })],
  ])('AC-15.4 %s while typing in the text box leaves the app history alone and is not prevented', async (_name, init) => {
    const { user } = setup()
    await addTasks(user, 'A')
    const input = screen.getByRole('textbox', { name: labels.inputLabel })
    await user.click(input)
    expect(input).toHaveFocus()
    const notPrevented = fireEvent.keyDown(input, init)
    expect(notPrevented).toBe(true)
    expect(todoTitles()).toEqual(['A'])
    expect(undoButton()).toBeEnabled()
  })

  it('S2-06 ⌘Z and Ctrl+Z undo, ⇧⌘Z and Ctrl+Y redo — matched on code with a Thai key', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(fireEvent.keyDown(document.body, keyZ({ metaKey: true }))).toBe(false) // prevented = handled
    expect(todoTitles()).toEqual(['A'])
    expect(fireEvent.keyDown(document.body, keyZ({ ctrlKey: true }))).toBe(false)
    expect(todoTitles()).toEqual([])
    expect(fireEvent.keyDown(document.body, keyZ({ metaKey: true, shiftKey: true }))).toBe(false)
    expect(todoTitles()).toEqual(['A'])
    expect(fireEvent.keyDown(document.body, keyY({ ctrlKey: true }))).toBe(false)
    expect(todoTitles()).toEqual(['B', 'A'])
    // nothing left to redo: the key is not claimed
    expect(fireEvent.keyDown(document.body, keyY({ ctrlKey: true }))).toBe(true)
    expect(todoTitles()).toEqual(['B', 'A'])
  })

  it('S2-07 a held-down key (repeat) does not undo', async () => {
    const { user } = setup()
    await addTasks(user, 'A')
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(fireEvent.keyDown(document.body, keyZ({ metaKey: true, repeat: true }))).toBe(true)
    expect(todoTitles()).toEqual(['A'])
  })

  it('S2-08 ⌘Z while a task is lifted with the keyboard (activator aria-pressed) changes nothing', async () => {
    const original = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')
    Element.prototype.scrollIntoView = vi.fn()
    try {
      const { user } = setup()
      await addTasks(user, 'A', 'B')
      const handle = button(labels.dragHandle('A'))
      handle.focus()
      fireEvent.keyDown(handle, { code: 'Space' })
      await act(() => new Promise((r) => setTimeout(r, 0)))
      expect(handle).toHaveAttribute('aria-pressed', 'true')
      expect(fireEvent.keyDown(handle, keyZ({ metaKey: true }))).toBe(true)
      expect(todoTitles()).toEqual(['B', 'A'])
      expect(undoButton()).toBeEnabled()
      fireEvent.keyDown(document, { code: 'Escape' })
      await act(() => new Promise((r) => setTimeout(r, 0)))
      expect(handle).not.toHaveAttribute('aria-pressed', 'true')
    } finally {
      if (original) Object.defineProperty(Element.prototype, 'scrollIntoView', original)
      else delete (Element.prototype as Partial<Element>).scrollIntoView
    }
  })

  it('S2-09 newer-version data shows no undo / redo buttons and ⌘Z does nothing', () => {
    const raw = '{\n  "schemaVersion": 3,\n  "tasks": []\n}\n'
    localStorage.setItem(STORAGE_KEY, raw)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    setup()
    expect(screen.getByText(labels.newerVersion)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: labels.undo.undo })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: labels.undo.redo })).not.toBeInTheDocument()
    expect(fireEvent.keyDown(document.body, keyZ({ metaKey: true }))).toBe(true)
    expect(setItem).not.toHaveBeenCalled()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
  })

  it('S2-10 the main page announces "เลิกทำ: …" and "ทำซ้ำ: …" politely', async () => {
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(undoButton())
    const undone = screen.getByText(labels.undo.undone(labels.history.add('A')))
    expect(undone).toHaveAttribute('aria-live', 'polite')
    await user.click(redoButton())
    expect(screen.getByText(labels.undo.redone(labels.history.add('A')))).toHaveAttribute('aria-live', 'polite')
  })

  it('S2-11 inside <StrictMode> one ⌘Z undoes exactly one step (the listener is bound once)', async () => {
    const { user } = setup(
      <StrictMode>
        <App />
      </StrictMode>,
    )
    await addTasks(user, 'A', 'B')
    ;(document.activeElement as HTMLElement | null)?.blur()
    fireEvent.keyDown(document.body, keyZ({ metaKey: true }))
    expect(todoTitles()).toEqual(['A'])
  })

  it('S2-12 the undo button describes the action it will undo; disabled buttons say there is nothing', async () => {
    const { user } = setup()
    expect(undoButton()).toHaveAccessibleDescription(labels.undo.nothingToUndo)
    expect(redoButton()).toHaveAccessibleDescription(labels.undo.nothingToRedo)
    await addTasks(user, 'A')
    expect(undoButton()).toHaveAccessibleDescription(labels.history.add('A'))
    expect(undoButton()).toHaveAttribute('title', labels.history.add('A'))
    await user.click(button(labels.complete('A')))
    expect(undoButton()).toHaveAccessibleDescription(labels.history.complete('A'))
    await user.click(undoButton())
    expect(redoButton()).toHaveAccessibleDescription(labels.history.complete('A'))
  })
})

describe('review-answer undo (slice 2)', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }))
  const setupReview = () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    return { user, ...render(<App />) }
  }
  const settle = () => act(() => vi.advanceTimersByTime(ANSWER_HOLD_MS))
  async function pick(user: UserEvent, target: HTMLElement) {
    await user.click(target)
    settle()
  }
  const dialog = () => screen.getByRole('dialog')
  const reviewButton = () => screen.getByRole('button', { name: labels.review.button })
  const storedTodo = () =>
    (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{"schemaVersion":2,"tasks":[]}') as Store).tasks
      .filter((t) => t.status === 'todo')
      .sort((a, b) => a.order - b.order)
      .map((t) => t.title)
  const card = (title: string) => within(dialog()).getByRole('button', { name: title })
  const live = () => dialog().querySelector('[aria-live="polite"]')
  function expectPair(upper: string, lower: string, k: number, total: number) {
    expect(card(upper)).toHaveAttribute('data-position', 'upper')
    expect(card(lower)).toHaveAttribute('data-position', 'lower')
    expect(within(dialog()).getByText(labels.review.counter(k, total))).toBeInTheDocument()
  }
  async function openWith(user: UserEvent, ...titles: string[]) {
    await addTasks(user, ...titles)
    await user.click(reviewButton())
  }
  const pressUndo = () => act(() => void fireEvent.keyDown(document.body, keyZ({ metaKey: true })))

  it.each<[string, () => Promise<void> | void]>([
    ['⌘Z', () => pressUndo()],
    ['the undo button', async () => undefined],
  ])('AC-9.1 after answering pair 2 with "lower", %s reverts the swap and returns to pair 2 with focus on the upper card', async (how, trigger) => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D') // listed D, C, B, A
    await pick(user, card('B')) // q1 B/A → keep
    await pick(user, card('B')) // q2 C/B → lower B swaps: D, B, C, A
    expect(storedTodo()).toEqual(['D', 'B', 'C', 'A'])
    expectPair('D', 'B', 3, 3)
    if (how === '⌘Z') await trigger()
    else await user.click(undoButton())
    expect(storedTodo()).toEqual(['D', 'C', 'B', 'A'])
    expectPair('C', 'B', 2, 3)
    expect(card('C')).toHaveFocus()
    expect(live()).toHaveTextContent(labels.review.announceUndo(labels.history.swap('B'), 'C', 'B', 2, 3))
  })

  it('AC-9.2 after closing a round with 3 swaps, ⌘Z three times walks back one pair at a time', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D', 'E') // listed E, D, C, B, A
    await pick(user, card('A')) // B/A → A up: E D C A B
    await pick(user, card('A')) // C/A → A up: E D A C B
    await pick(user, card('A')) // D/A → A up: E A D C B
    await user.click(screen.getByRole('button', { name: labels.review.close }))
    expect(todoTitles()).toEqual(['E', 'A', 'D', 'C', 'B'])
    pressUndo()
    expect(todoTitles()).toEqual(['E', 'D', 'A', 'C', 'B'])
    pressUndo()
    expect(todoTitles()).toEqual(['E', 'D', 'C', 'A', 'B'])
    pressUndo()
    expect(todoTitles()).toEqual(['E', 'D', 'C', 'B', 'A'])
    expect(storedTodo()).toEqual(['E', 'D', 'C', 'B', 'A'])
  })

  it.each<[string, (user: UserEvent) => Promise<void>]>([
    ['the upper card', (user) => pick(user, card('B'))],
    ['skip', (user) => pick(user, screen.getByRole('button', { name: labels.review.skip }))],
  ])('S2-13 undoing %s steps the counter back and leaves the task history untouched', async (_how, answerIt) => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D') // listed D, C, B, A
    await answerIt(user)
    expectPair('C', 'B', 2, 3)
    await user.click(undoButton())
    expectPair('B', 'A', 1, 3)
    expect(storedTodo()).toEqual(['D', 'C', 'B', 'A'])
    await user.click(screen.getByRole('button', { name: labels.review.close }))
    expect(undoButton()).toHaveAccessibleDescription(labels.history.add('D')) // nothing from the review was recorded
    expect(redoButton()).toBeDisabled()
  })

  it('S2-14 undo during the 800 ms hold cancels the hold and reverts the answer at once', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D') // listed D, C, B, A
    await user.click(card('A'))
    expect(vi.getTimerCount()).toBe(1)
    expect(storedTodo()).toEqual(['D', 'C', 'A', 'B'])
    await user.click(undoButton())
    expect(vi.getTimerCount()).toBe(0)
    expect(storedTodo()).toEqual(['D', 'C', 'B', 'A'])
    expectPair('B', 'A', 1, 3)
    expect(dialog().querySelector('[data-chosen]')).toBeNull()
    expect(card('B')).not.toHaveAttribute('aria-disabled')
    expect(card('B')).toHaveFocus()
    settle()
    expectPair('B', 'A', 1, 3)
  })

  it('S2-15 redo stays disabled throughout the mode, even right after an undo', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C')
    expect(redoButton()).toBeDisabled()
    await pick(user, card('A')) // lower card of C, B, A
    expect(redoButton()).toBeDisabled()
    await user.click(undoButton())
    expect(redoButton()).toBeDisabled()
    expect(fireEvent.keyDown(document.body, keyZ({ metaKey: true, shiftKey: true }))).toBe(true)
    expect(fireEvent.keyDown(document.body, keyY({ ctrlKey: true }))).toBe(true)
    expect(storedTodo()).toEqual(['C', 'B', 'A'])
  })

  it('S2-16 undoing back to question 1 disables undo', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C')
    expect(undoButton()).toBeDisabled()
    await pick(user, card('A'))
    expect(undoButton()).toBeEnabled()
    await user.click(undoButton())
    expect(undoButton()).toBeDisabled()
    expectPair('B', 'A', 1, 2)
    expect(fireEvent.keyDown(document.body, keyZ({ metaKey: true }))).toBe(true)
    expect(storedTodo()).toEqual(['C', 'B', 'A'])
  })

  it('S2-17 "again" starts a fresh round with nothing to undo', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C') // listed C, B, A
    await pick(user, card('A')) // lower A swaps: C, A, B
    await pick(user, card('C')) // keep
    await user.click(screen.getByRole('button', { name: labels.review.again }))
    expect(undoButton()).toBeDisabled()
    expectPair('A', 'B', 1, 2) // the round above swapped A above B
  })

  it('S2-18 closing and reopening the mode drops the answer history but keeps the task history', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C') // listed C, B, A
    await pick(user, card('A')) // swap: C A B
    await user.click(screen.getByRole('button', { name: labels.review.close }))
    expect(undoButton()).toBeEnabled()
    expect(undoButton()).toHaveAccessibleDescription(labels.history.swap('A'))
    await user.click(reviewButton())
    expect(undoButton()).toBeDisabled()
    await user.click(screen.getByRole('button', { name: labels.review.close }))
    expect(undoButton()).toBeEnabled()
    await user.click(undoButton())
    expect(todoTitles()).toEqual(['C', 'B', 'A'])
  })

  it('S2-19 undo in the mode, then a different answer: the new answer wins and nothing is left to redo', async () => {
    const { user } = setupReview()
    await openWith(user, 'A', 'B', 'C', 'D') // listed D, C, B, A
    await pick(user, card('A')) // swap → D C A B
    await user.click(undoButton())
    expect(storedTodo()).toEqual(['D', 'C', 'B', 'A'])
    await pick(user, card('B')) // keep B on top this time
    expect(storedTodo()).toEqual(['D', 'C', 'B', 'A'])
    expectPair('C', 'B', 2, 3)
    await user.click(screen.getByRole('button', { name: labels.review.close }))
    expect(redoButton()).toBeDisabled()
    expect(undoButton()).toHaveAccessibleDescription(labels.history.add('D'))
    expect(fireEvent.keyDown(document.body, keyY({ ctrlKey: true }))).toBe(true)
    expect(todoTitles()).toEqual(['D', 'C', 'B', 'A'])
  })
})

describe('deadline (slice 3)', () => {
  const freeze = (date: Date) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(date)
  }
  const seedV2 = (tasks: Task[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 2, tasks }))
  const todo = (id: string, title: string, order: number, dueDate?: string): Task => ({
    id, title, order, status: 'todo', createdAt: local(5, 1).toISOString(), ...(dueDate === undefined ? {} : { dueDate }),
  })
  const storedTasks = () =>
    (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{"schemaVersion":2,"tasks":[]}') as Store).tasks
  const storedByTitle = (title: string) => storedTasks().find((t) => t.title === title)
  const dueButton = (title: string, badge?: string) =>
    button(badge === undefined ? labels.due.button(title) : labels.due.buttonWithBadge(title, badge))
  const dateInput = (title: string) => screen.getByLabelText<HTMLInputElement>(labels.due.dateInput(title))
  const queryDateInput = (title: string) => screen.queryByLabelText(labels.due.dateInput(title))
  // What picking a date in the browser's own picker does: one change with a complete YYYY-MM-DD value.
  const pickDate = (title: string, value: string) => fireEvent.change(dateInput(title), { target: { value } })
  const todoList = () => screen.getByRole('list', { name: labels.todoHeading })

  it('AC-11.1 adding a task with Enter works as before: no date field appears and nothing is asked', async () => {
    const { user } = setup()
    await addTasks(user, 'A')
    expect(todoTitles()).toEqual(['A'])
    expect(document.querySelector('input[type="date"]')).toBeNull()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: labels.inputLabel })).toHaveFocus()
    expect(dueButton('A')).toHaveAttribute('aria-expanded', 'false')
    expect(Object.keys(storedByTitle('A') ?? {})).not.toContain('dueDate')
  })

  it('AC-11.2 pressing "กำหนดส่ง: {title}" and picking a date saves it at once and shows the badge', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(dueButton('A'))
    expect(dateInput('A')).toHaveFocus()
    pickDate('A', '2026-10-24')
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    expect(within(todoList()).getByText('24 ต.ค.')).toBeInTheDocument()
    expect(storedByTitle('A')?.dueDate).toBe('2026-10-24')
    expect(dueButton('B')).toBeInTheDocument() // the other row is untouched
    expect(Object.keys(storedByTitle('B') ?? {})).not.toContain('dueDate')
    await user.click(button(labels.due.done))
    expect(queryDateInput('A')).not.toBeInTheDocument()
    expect(dueButton('A', '24 ต.ค.')).toHaveFocus()
  })

  it('AC-11.3 pressing the badge and then "ลบกำหนดส่ง" removes the due date and the badge', async () => {
    freeze(local(17, 9))
    seedV2([todo('a', 'A', 0, '2026-10-24'), todo('b', 'B', 1)])
    const { user } = setup()
    await user.click(dueButton('A', '24 ต.ค.'))
    expect(dateInput('A')).toHaveValue('2026-10-24')
    await user.click(button(labels.due.clear))
    expect(within(todoList()).queryByText('24 ต.ค.')).not.toBeInTheDocument()
    expect(queryDateInput('A')).not.toBeInTheDocument()
    expect(dueButton('A')).toHaveFocus()
    expect(Object.keys(storedByTitle('A') ?? {})).not.toContain('dueDate')
    expect(undoButton()).toHaveAccessibleDescription(labels.history.clearDue('A'))
  })

  it('AC-11.4 after setting a due date and closing the editor, ⌘Z removes it and ⇧⌘Z brings it back', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(dueButton('A'))
    pickDate('A', '2026-10-24')
    await user.click(button(labels.due.done))
    expect(dueButton('A', '24 ต.ค.')).toHaveFocus()

    expect(fireEvent.keyDown(document.activeElement ?? document.body, keyZ({ metaKey: true }))).toBe(false) // handled
    expect(dueButton('A')).toBeInTheDocument()
    expect(within(todoList()).queryByText('24 ต.ค.')).not.toBeInTheDocument()
    expect(Object.keys(storedByTitle('A') ?? {})).not.toContain('dueDate')

    expect(fireEvent.keyDown(document.activeElement ?? document.body, keyZ({ metaKey: true, shiftKey: true }))).toBe(false)
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    expect(storedByTitle('A')?.dueDate).toBe('2026-10-24')
  })

  it('AC-11.4 ⌘Z of a new due date is announced as "เลิกทำ: ตั้งกำหนดส่ง "A"", and ⇧⌘Z as "ทำซ้ำ: …"', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(dueButton('A'))
    pickDate('A', '2026-10-24')
    await user.click(button(labels.due.done))

    fireEvent.keyDown(document.activeElement ?? document.body, keyZ({ metaKey: true }))
    expect(dueButton('A')).toBeInTheDocument()
    const undone = screen.getByText('เลิกทำ: ตั้งกำหนดส่ง "A"')
    expect(undone).toHaveAttribute('aria-live', 'polite')
    expect(labels.undo.undone(labels.history.setDue('A'))).toBe('เลิกทำ: ตั้งกำหนดส่ง "A"')

    fireEvent.keyDown(document.activeElement ?? document.body, keyZ({ metaKey: true, shiftKey: true }))
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    expect(screen.getByText(labels.undo.redone(labels.history.setDue('A')))).toHaveAttribute('aria-live', 'polite')
  })

  it('S0-01 a stored due date of today reads "วันนี้" when the app opens; the raw "2026-10-17" is never shown', () => {
    freeze(local(17, 10))
    seedV2([todo('a', 'A', 0, '2026-10-17'), todo('b', 'B', 1)])
    setup()
    expect(dueButton('A', labels.due.today)).toBeInTheDocument()
    expect(within(todoList()).getByText('วันนี้')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/2026-10-17|17\/10\/2026/)
    expect(dueButton('B')).toBeInTheDocument() // a task without a due date gets no badge
  })

  it('AC-12.5 a finished task shows no badge and no due-date button in "เสร็จวันนี้"; ↩ brings the badge back', async () => {
    freeze(local(17, 9))
    seedV2([todo('a', 'A', 0, '2026-10-15'), todo('b', 'B', 1)])
    const { user } = setup()
    expect(dueButton('A', labels.due.overdue(2))).toBeInTheDocument()
    await user.click(button(labels.complete('A')))
    expect(doneTitles()).toEqual(['A'])
    expect(screen.queryByText(labels.due.overdue(2))).not.toBeInTheDocument()
    expect(within(doneList()).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual([
      labels.uncomplete('A'),
      labels.remove('A'),
    ])
    expect(within(doneList()).queryByText(labels.due.add)).not.toBeInTheDocument()
    expect(doneList().querySelector('input')).toBeNull()

    await user.click(button(labels.uncomplete('A')))
    expect(todoTitles()).toEqual(['B', 'A'])
    expect(dueButton('A', labels.due.overdue(2))).toBeInTheDocument()
    expect(storedByTitle('A')?.dueDate).toBe('2026-10-15')
  })

  it('AC-12.6 left open across midnight the badge is still yesterday\'s; the next action recomputes it', async () => {
    freeze(local(17, 23, 59))
    seedV2([todo('a', 'A', 0, '2026-10-18'), todo('b', 'B', 1, '2026-10-17')])
    const { user } = setup()
    expect(dueButton('A', labels.due.tomorrow)).toBeInTheDocument()
    expect(dueButton('B', labels.due.today)).toBeInTheDocument()

    vi.setSystemTime(local(18, 0, 1))
    expect(dueButton('A', labels.due.tomorrow)).toBeInTheDocument() // accepted limit: nothing re-renders by itself
    expect(dueButton('B', labels.due.today)).toBeInTheDocument()

    await user.click(button(labels.moveDown('A'))) // any action
    expect(dueButton('A', labels.due.today)).toBeInTheDocument()
    expect(dueButton('B', labels.due.overdue(1))).toBeInTheDocument()
  })

  it('AC-12.6 "พรุ่งนี้" at 23:50 is still shown at 00:10 with nothing done; adding one task turns it into "วันนี้"', async () => {
    freeze(local(17, 23, 50))
    seedV2([todo('a', 'A', 0, '2026-10-18')])
    const { user } = setup()
    expect(dueButton('A', labels.due.tomorrow)).toBeInTheDocument()

    vi.setSystemTime(local(18, 0, 10))
    expect(dueButton('A', labels.due.tomorrow)).toBeInTheDocument()
    expect(within(todoList()).queryByText(labels.due.today)).not.toBeInTheDocument()

    await addTasks(user, 'B')
    expect(todoTitles()).toEqual(['B', 'A'])
    expect(dueButton('A', labels.due.today)).toBeInTheDocument()
    expect(within(todoList()).queryByText(labels.due.tomorrow)).not.toBeInTheDocument()
  })

  it('AC-13.2 there is no control to sort by due date, and due dates never reorder the list', () => {
    freeze(local(17, 9))
    seedV2([todo('a', 'A', 0, '2026-10-24'), todo('b', 'B', 1), todo('c', 'C', 2, '2026-10-15')])
    setup()
    expect(todoTitles()).toEqual(['A', 'B', 'C']) // the overdue task stays where the user put it
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(document.querySelector('select')).toBeNull()
    const sortWord = /เรียง|sort/i
    for (const control of screen.getAllByRole('button')) {
      expect(`${control.getAttribute('aria-label') ?? ''} ${control.textContent ?? ''}`).not.toMatch(sortWord)
    }
    expect(document.body.textContent).not.toMatch(sortWord)
  })

  it('AC-6.3 a review card shows the same badge text as the list row and carries it in its accessible name', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
    vi.setSystemTime(local(17, 9))
    seedV2([todo('a', 'A', 0, '2026-10-15'), todo('b', 'B', 1, '2026-10-17'), todo('c', 'C', 2)])
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    const late = labels.due.overdue(2)
    const now = labels.due.today
    expect(within(todoList()).getByText(late)).toBeInTheDocument()
    expect(within(todoList()).getByText(now)).toBeInTheDocument()

    await user.click(button(labels.review.button))
    const dialog = () => screen.getByRole('dialog')
    const live = () => dialog().querySelector('[aria-live]')?.textContent
    const cardB = within(dialog()).getByRole('button', { name: labels.review.cardName('B', now) })
    expect(cardB).toHaveAttribute('data-position', 'upper')
    expect(within(cardB).getByText(now)).toBeInTheDocument()
    const cardC = within(dialog()).getByRole('button', { name: 'C' }) // no due date: the plain title
    expect(cardC).toHaveAttribute('data-position', 'lower')
    expect(live()).toBe(labels.review.announcePair(labels.review.cardName('B', now), 'C', 1, 2))

    await user.click(cardB)
    act(() => vi.advanceTimersByTime(ANSWER_HOLD_MS))
    const cardA = within(dialog()).getByRole('button', { name: labels.review.cardName('A', late) })
    expect(cardA).toHaveAttribute('data-position', 'upper')
    expect(within(cardA).getByText(late)).toBeInTheDocument()
    expect(within(dialog()).getByRole('button', { name: labels.review.cardName('B', now) })).toHaveAttribute('data-position', 'lower')
    expect(live()).toBe(
      labels.review.announcePair(labels.review.cardName('A', late), labels.review.cardName('B', now), 2, 2),
    )
  })

  it('S3-09 Escape in the date editor only closes the editor: focus returns to the due-date button, nothing is undone or closed', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(dueButton('A'))
    pickDate('A', '2026-10-24')
    const raw = localStorage.getItem(STORAGE_KEY)
    expect(dateInput('A')).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(queryDateInput('A')).not.toBeInTheDocument()
    expect(dueButton('A', '24 ต.ค.')).toHaveFocus()
    expect(todoTitles()).toEqual(['B', 'A'])
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(undoButton()).toHaveAccessibleDescription(labels.history.setDue('A')) // the history did not move
    expect(redoButton()).toBeDisabled()
    expect(screen.getByRole('textbox', { name: labels.inputLabel })).toBeInTheDocument() // still the main page
  })

  it('S3-10 with focus in the date field ⌘Z / Ctrl+Z / ⇧⌘Z / Ctrl+Y belong to the browser: no app undo or redo, not prevented', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(dueButton('A'))
    pickDate('A', '2026-10-24')
    pickDate('A', '2026-10-27')
    await user.click(undoButton()) // now there is something to undo (24) and something to redo (27)
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    expect(redoButton()).toBeEnabled()
    dateInput('A').focus()
    expect(dateInput('A')).toHaveFocus()

    for (const init of [
      keyZ({ metaKey: true }),
      keyZ({ ctrlKey: true }),
      keyZ({ metaKey: true, shiftKey: true }),
      keyY({ ctrlKey: true }),
    ]) {
      expect(fireEvent.keyDown(dateInput('A'), init)).toBe(true) // not prevented
      expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
      expect(storedByTitle('A')?.dueDate).toBe('2026-10-24')
      expect(undoButton()).toHaveAccessibleDescription(labels.history.setDue('A'))
      expect(redoButton()).toBeEnabled()
    }
  })

  it('S3-12 a new task lands on top without a badge, and setting a due date on another row moves nothing', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(dueButton('A'))
    pickDate('A', '2026-10-24')
    await user.click(button(labels.due.done))

    await addTasks(user, 'B', 'C')
    expect(todoTitles()).toEqual(['C', 'B', 'A'])
    expect(dueButton('C')).toBeInTheDocument()
    expect(dueButton('B')).toBeInTheDocument()
    expect(within(todoList()).getAllByText('24 ต.ค.')).toHaveLength(1)

    const orderBefore = storedTasks().map((t) => [t.title, t.order])
    await user.click(dueButton('B'))
    pickDate('B', '2026-10-16') // yesterday: overdue at once
    expect(dueButton('B', labels.due.overdue(1))).toBeInTheDocument()
    expect(todoTitles()).toEqual(['C', 'B', 'A'])
    expect(storedTasks().map((t) => [t.title, t.order])).toEqual(orderBefore)
    expect(orderBefore).toEqual([['C', 0], ['B', 1], ['A', 2]])
  })

  it('S3-15 an empty value from the date field removes nothing: the due date, the badge and the history stay as they were', async () => {
    freeze(local(17, 9))
    seedV2([todo('a', 'A', 0, '2026-10-24')])
    const raw = localStorage.getItem(STORAGE_KEY)
    const { user } = setup()
    await user.click(dueButton('A', '24 ต.ค.'))
    pickDate('A', '') // what the browser reports while one part of the date is being retyped
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(undoButton()).toBeDisabled() // no "ลบกำหนดส่ง" entry slipped in
    pickDate('A', '2026-10-27')
    expect(dueButton('A', '27 ต.ค.')).toBeInTheDocument()
    expect(undoButton()).toHaveAccessibleDescription(labels.history.setDue('A'))
    await user.click(undoButton())
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument() // one step back is the old date, not "no date"
    expect(undoButton()).toBeDisabled()
  })

  it('S3-16 while the editor is open the date field follows a change made elsewhere ("เลิกทำ" in the header)', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(dueButton('A'))
    pickDate('A', '2026-10-24')
    pickDate('A', '2026-10-27')
    expect(dateInput('A')).toHaveValue('2026-10-27')

    await user.click(undoButton())
    expect(dateInput('A')).toHaveValue('2026-10-24')
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    await user.click(undoButton())
    expect(dateInput('A')).toHaveValue('')
    expect(dueButton('A')).toBeInTheDocument()
    await user.click(redoButton())
    expect(dateInput('A')).toHaveValue('2026-10-24')
  })

  it('S3-17 typing a whole date with the keyboard makes one history entry: the half-typed years never reach the task', async () => {
    freeze(local(17, 9))
    const { user } = setup()
    await addTasks(user, 'A')
    await user.click(dueButton('A'))
    for (const value of ['0002-10-24', '0020-10-24', '0202-10-24']) {
      pickDate('A', value)
      expect(dueButton('A')).toBeInTheDocument() // still no badge — in particular no "เลยกำหนด 700000 วัน"
      expect(Object.keys(storedByTitle('A') ?? {})).not.toContain('dueDate')
      expect(undoButton()).toHaveAccessibleDescription(labels.history.add('A'))
    }
    pickDate('A', '2026-10-24')
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    await user.click(undoButton()) // one step back is "no due date"
    expect(dueButton('A')).toBeInTheDocument()
    expect(undoButton()).toHaveAccessibleDescription(labels.history.add('A'))
  })

  it('S3-17 retyping the year of an existing due date keeps the old date until the new year is complete', async () => {
    freeze(local(17, 9))
    seedV2([todo('a', 'A', 0, '2026-10-24')])
    const raw = localStorage.getItem(STORAGE_KEY)
    const { user } = setup()
    await user.click(dueButton('A', '24 ต.ค.'))
    for (const value of ['0002-10-24', '0020-10-24', '0202-10-24']) pickDate('A', value)
    expect(dueButton('A', '24 ต.ค.')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(undoButton()).toBeDisabled()
    pickDate('A', '2027-10-24')
    expect(dueButton('A', '24 ต.ค. 2570')).toBeInTheDocument()
    expect(undoButton()).toHaveAccessibleDescription(labels.history.setDue('A'))
  })
})

describe('rename (slice 4)', () => {
  const freeze = (date: Date) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(date)
  }
  const seedV2 = (tasks: Task[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 2, tasks }))
  const todo = (id: string, title: string, order: number, dueDate?: string): Task => ({
    id, title, order, status: 'todo', createdAt: local(5, 1).toISOString(), ...(dueDate === undefined ? {} : { dueDate }),
  })
  const storedTasks = () =>
    (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{"schemaVersion":2,"tasks":[]}') as Store).tasks
  const titleButton = (title: string) => button(labels.rename.button(title))
  const titleInput = (title: string) =>
    screen.getByRole<HTMLInputElement>('textbox', { name: labels.rename.input(title) })
  const queryTitleInput = (title: string) => screen.queryByRole('textbox', { name: labels.rename.input(title) })

  it('AC-14.2 a title typed with spaces around it is saved trimmed, by Enter and by leaving the field; the row keeps its place and its badge', async () => {
    freeze(local(17, 9))
    const [a, b, c] = [todo('a', 'A', 0), todo('b', 'ซื้อนม', 1, '2026-10-24'), todo('c', 'C', 2)]
    seedV2([a, b, c])
    const { user } = setup()
    await user.click(titleButton('ซื้อนม'))
    await user.clear(titleInput('ซื้อนม'))
    await user.keyboard('  ซื้อนมสด  {Enter}')
    expect(queryTitleInput('ซื้อนม')).not.toBeInTheDocument()
    expect(todoTitles()).toEqual(['A', 'ซื้อนมสด', 'C']) // still the second row
    expect(button(labels.due.buttonWithBadge('ซื้อนมสด', '24 ต.ค.'))).toBeInTheDocument() // the due date came along
    expect(storedTasks()).toStrictEqual([a, { ...b, title: 'ซื้อนมสด' }, c]) // order numbers untouched

    await user.click(titleButton('C'))
    await user.keyboard('2  ')
    await user.click(screen.getByRole('heading', { name: labels.todoHeading })) // focus leaves the field
    expect(todoTitles()).toEqual(['A', 'ซื้อนมสด', 'C2'])
    expect(storedTasks()).toStrictEqual([a, { ...b, title: 'ซื้อนมสด' }, { ...c, title: 'C2' }])
  })

  it('AC-14.5 with focus in the title field ⌘Z / Ctrl+Z / ⇧⌘Z / Ctrl+Y belong to the browser: no app undo or redo, not prevented', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B') // listed B, A
    await user.click(button(labels.moveDown('B'))) // A, B
    await user.click(button(labels.moveDown('A'))) // B, A
    await user.click(undoButton()) // A, B — now there is something to undo and something to redo
    expect(todoTitles()).toEqual(['A', 'B'])
    expect(redoButton()).toBeEnabled()
    await user.click(titleButton('A'))
    await user.keyboard('x')
    expect(titleInput('A')).toHaveFocus()

    for (const init of [
      keyZ({ metaKey: true }),
      keyZ({ ctrlKey: true }),
      keyZ({ metaKey: true, shiftKey: true }),
      keyY({ ctrlKey: true }),
    ]) {
      expect(fireEvent.keyDown(titleInput('A'), init)).toBe(true) // not prevented: the browser's own text undo runs
      expect(todoTitles()).toEqual(['A', 'B'])
      expect(titleInput('A')).toHaveValue('Ax')
      expect(undoButton()).toHaveAccessibleDescription(labels.history.move('B'))
      expect(redoButton()).toBeEnabled()
    }
  })

  it('AC-14.6 after saving, ⌘Z outside the field brings the old title back and ⇧⌘Z the new one; both are announced', async () => {
    const { user } = setup()
    await addTasks(user, 'ซื้อนม')
    await user.click(titleButton('ซื้อนม'))
    await user.keyboard('สด{Enter}')
    expect(todoTitles()).toEqual(['ซื้อนมสด'])
    expect(titleButton('ซื้อนมสด')).toHaveFocus() // outside the field
    expect(undoButton()).toHaveAccessibleDescription(labels.history.rename('ซื้อนม', 'ซื้อนมสด'))

    expect(fireEvent.keyDown(document.activeElement ?? document.body, keyZ({ metaKey: true }))).toBe(false) // handled
    expect(todoTitles()).toEqual(['ซื้อนม'])
    expect(storedTasks().map((t) => t.title)).toEqual(['ซื้อนม'])
    expect(screen.getByText('เลิกทำ: แก้ชื่อ "ซื้อนม" เป็น "ซื้อนมสด"')).toHaveAttribute('aria-live', 'polite')

    expect(fireEvent.keyDown(document.activeElement ?? document.body, keyZ({ metaKey: true, shiftKey: true }))).toBe(false)
    expect(todoTitles()).toEqual(['ซื้อนมสด'])
    expect(storedTasks().map((t) => t.title)).toEqual(['ซื้อนมสด'])
    expect(screen.getByText('ทำซ้ำ: แก้ชื่อ "ซื้อนม" เป็น "ซื้อนมสด"')).toHaveAttribute('aria-live', 'polite')
  })

  it('AC-14.7 a row in "เสร็จวันนี้" has no rename button, and clicking its title opens no field', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(button(labels.complete('A')))
    expect(doneTitles()).toEqual(['A'])
    expect(within(doneList()).queryByRole('button', { name: labels.rename.button('A') })).not.toBeInTheDocument()
    await user.click(within(doneList()).getByText('A'))
    expect(within(doneList()).queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getAllByRole('textbox')).toHaveLength(1) // only the add-task box
    expect(titleButton('B')).toBeInTheDocument() // while a todo row does have it
  })

  it('S4-09 pressing another button of the row while editing saves the title first and then does its own job: two undo steps', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B') // listed B, A
    await user.click(titleButton('A'))
    await user.keyboard('2')
    await user.click(button(labels.complete('A'))) // the row is still called A at the moment of the press
    expect(doneTitles()).toEqual(['A2'])
    expect(todoTitles()).toEqual(['B'])
    await user.click(undoButton()) // first the completion …
    expect(todoTitles()).toEqual(['B', 'A2'])
    expect(undoButton()).toHaveAccessibleDescription(labels.history.rename('A', 'A2'))
    await user.click(undoButton()) // … then the new title
    expect(todoTitles()).toEqual(['B', 'A'])
  })

  it('S4-10 the review cards show the new title', async () => {
    const { user } = setup()
    await addTasks(user, 'A', 'B')
    await user.click(titleButton('A'))
    await user.keyboard('2{Enter}')
    await user.click(button(labels.review.button))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('A2')).toBeInTheDocument()
    expect(within(dialog).queryByText('A')).not.toBeInTheDocument()
  })
})
