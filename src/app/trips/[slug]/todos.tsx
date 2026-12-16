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
      {todos.length === 0 ? <p className="text-sm text-muted">No tasks yet.</p> : (
        <ul className="space-y-3">
          {todos.map(todo => (
            <li className={panel} key={todo.id}>
              <h3 id={`todo-${todo.id}`} className="mb-2 break-words font-semibold">{todo.title}</h3>
              <form action={saveTripTodo.bind(null, tripId, todo.id)} aria-labelledby={`todo-${todo.id}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label className="block text-sm text-muted">Status
                  <select className={control} name="status" defaultValue={todo.status}>
                    {todoStatuses.map(status => <option key={status} value={status}>{labels[status]}</option>)}
                  </select>
                </label>
                <Assignee members={tripMembers} value={todo.assigneeId} />
                <button className={button} type="submit">Save<span className="sr-only"> changes to {todo.title}</span></button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
