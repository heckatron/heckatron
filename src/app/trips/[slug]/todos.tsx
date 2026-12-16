import { DashboardPanel, AddEntry } from "./dashboard-panel";
import pool from "@/lib/pool";
import { requireTripAccess } from "@/lib/trip-access";
import { listTodos, todoTitleLimit } from "@/lib/trip-todos";
import type { TripMember } from "@/lib/trip-types";
import { addTripTodo, saveTripTodo } from "./todo-actions";

import { TodoBoard } from "./todo-board";
const control = "mt-1 block w-full rounded-lg border border-border-2 bg-surface-2 px-3 py-2 text-text";
const button = "rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-bg hover:bg-brand-light";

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
  return (
    <DashboardPanel id="todos" title="Trip to-dos">
      <TodoBoard todos={todos} headingId={`todos-${slug}`} saveAction={saveTripTodo.bind(null, tripId)}
        members={tripMembers.map(m => ({id:m.userId, name:m.userName || m.userEmail || `Member ${m.userId}`}))} />
      <AddEntry label="Add a task">
        <form action={addTripTodo.bind(null, tripId)} aria-label="Add a task" className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
          <label className="block min-w-0 text-sm text-muted">Task title
            <input name="title" className={control} required maxLength={todoTitleLimit} placeholder="e.g. Reserve a campsite" />
          </label>
          <Assignee members={tripMembers} value={null} />
          <button className={button} type="submit">Add task</button>
        </form>
      </AddEntry>
    </DashboardPanel>
  );
}
