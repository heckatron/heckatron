import pool from "@/lib/pool";
import { requireTripAccess } from "@/lib/trip-access";
import { listTodos, todoStatuses, todoTitleLimit, type TodoStatus } from "@/lib/trip-todos";
import type { TripMember } from "@/lib/trip-types";
import { addTripTodo, saveTripTodo } from "./todo-actions";

const labels: Record<TodoStatus, string> = { todo: "To do", doing: "Doing", done: "Done" };
const control = "mt-1 block w-full rounded-lg border border-border-2 bg-surface-2 px-3 py-2 text-text";
const button = "rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-bg hover:bg-brand-light";
const panel = "rounded-xl border border-border bg-surface p-4";

function Assignee({ members, value }: { members: TripMember[]; value: number | null }) {
  return (
    <label className="block min-w-0 text-sm text-muted">Assigned to
      <select className={control} name="assigneeId" defaultValue={value ?? ""}>
        <option value="">Unassigned</option>
        {members.map(m => <option key={m.userId} value={m.userId}>{m.userName || m.userEmail || `Member ${m.userId}`}</option>)}
      </select>
    </label>
  );
}

export async function TripTodos({ tripId, slug, members }: { tripId: number; slug: string; members: TripMember[] }) {
  const { userId } = await requireTripAccess(tripId);
  const todos = await listTodos(pool, tripId, userId);
  const tripMembers = members.filter(m => m.tripId === tripId);
  const names = new Map(tripMembers.map(m => [m.userId, m.userName || m.userEmail || `Member ${m.userId}`]));
  const headingId = `todos-${slug}`;
  return (
    <section id="todos" aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="text-xl font-semibold">Trip to-dos</h2>
      <form action={addTripTodo.bind(null, tripId)} aria-label="Add a task" className={`${panel} grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end`}>
        <label className="block min-w-0 text-sm text-muted">Task title
          <input name="title" className={control} required maxLength={todoTitleLimit} placeholder="e.g. Reserve a campsite" />
        </label>
        <Assignee members={tripMembers} value={null} />
        <button className={button} type="submit">Add task</button>
      </form>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {todoStatuses.map(status => {
          const cards = todos.filter(todo => todo.status === status);
          const laneId = `${headingId}-${status}`;
          const accent = { todo: "bg-muted", doing: "bg-chrome", done: "bg-brand" }[status];
          return (
            <section key={status} aria-labelledby={laneId} className="min-w-0 rounded-xl border border-border bg-surface p-3">
              <header className="mb-3 flex items-center gap-2 px-1">
                <span aria-hidden="true" className={`size-2 rounded-full ${accent}`} />
                <h3 id={laneId} className="font-semibold">{labels[status]}</h3>
                <span className="ml-auto rounded-full bg-surface-3 px-2 text-sm tabular-nums text-muted">{cards.length}<span className="sr-only"> tasks</span></span>
              </header>
              {cards.length === 0 ? <p className="rounded-lg border border-dashed border-border-2 p-3 text-sm text-muted">No tasks yet.</p> : (
                <ul className="space-y-3">
                  {cards.map(todo => (
                    <li key={todo.id} className="rounded-lg border border-border-2 bg-surface-2 p-3 shadow-sm">
                      <h4 id={`todo-${todo.id}`} className="wrap-anywhere font-semibold">{todo.title}</h4>
                      <p className="mt-2 wrap-anywhere text-sm text-muted">{todo.assigneeId === null ? "Unassigned" : names.get(todo.assigneeId) ?? "Trip member"}</p>
                      <details className="mt-3 border-t border-border pt-2">
                        <summary className="cursor-pointer text-sm font-medium text-brand-light">Edit task<span className="sr-only">: {todo.title}</span></summary>
                        <form action={saveTripTodo.bind(null, tripId, todo.id)} aria-labelledby={`todo-${todo.id}`} className="mt-3 grid gap-3">
                          <label className="block text-sm text-muted">Status
                            <select className={control} name="status" defaultValue={todo.status}>
                              {todoStatuses.map(value => <option key={value} value={value}>{labels[value]}</option>)}
                            </select>
                          </label>
                          <Assignee members={tripMembers} value={todo.assigneeId} />
                          <button className={button} type="submit">Save<span className="sr-only"> changes to {todo.title}</span></button>
                        </form>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
