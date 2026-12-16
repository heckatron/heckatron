import type { Pool } from "pg";

export const todoStatuses = ["todo", "doing", "done"] as const;
export type TodoStatus = (typeof todoStatuses)[number];
export const todoTitleLimit = 200;

export interface TripTodo {
  id: number;
  title: string;
  status: TodoStatus;
  assigneeId: number | null;
}

export const todoSchema: string[] = [
  `CREATE TABLE IF NOT EXISTS "TripTodo" (
    id SERIAL PRIMARY KEY,
    "tripId" INT NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND ${todoTitleLimit}),
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
    "assigneeId" INT,
    FOREIGN KEY ("tripId", "assigneeId") REFERENCES "TripMember" ("tripId", "userId")
      ON DELETE SET NULL ("assigneeId")
  )`,
  `CREATE INDEX IF NOT EXISTS "TripTodo_tripId_assigneeId_idx" ON "TripTodo" ("tripId", "assigneeId")`,
];

export async function listTodos(db: Pool, tripId: number, actor: number) {
  const { rows } = await db.query<TripTodo>(`
    SELECT t.id, t.title, t.status, t."assigneeId" FROM "TripTodo" t
    JOIN "TripMember" m ON m."tripId" = t."tripId" AND m."userId" = $2
    WHERE t."tripId" = $1 ORDER BY t.id`, [tripId, actor]);
  return rows;
}

function assignee(data: FormData) {
  const raw = data.get("assigneeId");
  if (raw === "" || raw === null) return null;
  if (typeof raw !== "string" || !/^[1-9]\d*$/.test(raw) || Number(raw) > 2147483647) {
    throw new Error("Choose a trip member or leave the task unassigned.");
  }
  return Number(raw);
}

function taskTitle(data: FormData) {
  const title = data.get("title");
  if (typeof title !== "string" || !title.trim() || title.trim().length > todoTitleLimit) {
    throw new Error(`Enter a task title of 1–${todoTitleLimit} characters.`);
  }
  return title.trim();
}

export async function insertTodo(db: Pool, tripId: number, actor: number, data: FormData) {
  const title = taskTitle(data);
  const { rowCount } = await db.query(`INSERT INTO "TripTodo" ("tripId", title, "assigneeId")
    SELECT m."tripId", $3, $4 FROM "TripMember" m WHERE m."tripId" = $1 AND m."userId" = $2`,
    [tripId, actor, title, assignee(data)]);
  if (!rowCount) throw new Error("Trip membership required.");
}

export async function updateTodo(db: Pool, tripId: number, actor: number, todoId: number, data: FormData) {
  const status = data.get("status");
  if (!todoStatuses.some(value => value === status)) throw new Error("Choose a valid task status.");
  const { rowCount } = await db.query(`UPDATE "TripTodo" t SET status = $4,
    "assigneeId" = CASE WHEN $6::boolean THEN $5::int ELSE t."assigneeId" END, title = COALESCE($7, t.title)
    FROM "TripMember" m WHERE t."tripId" = $1 AND t.id = $3 AND m."tripId" = t."tripId" AND m."userId" = $2`,
    [tripId, actor, todoId, status, assignee(data), data.has("assigneeId"), data.has("title") ? taskTitle(data) : null]);
  if (!rowCount) throw new Error("Task not available in this trip.");
}
