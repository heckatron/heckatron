"use server";

import { revalidatePath } from "next/cache";
import pool from "@/lib/pool";
import { requireTripAccess } from "@/lib/trip-access";
import { insertTodo, updateTodo } from "@/lib/trip-todos";

export async function addTripTodo(tripId: number, data: FormData) {
  const { userId, slug } = await requireTripAccess(tripId);
  await insertTodo(pool, tripId, userId, data);
  revalidatePath(`/trips/${slug}`);
}

export async function saveTripTodo(tripId: number, todoId: number, data: FormData) {
  const { userId, slug } = await requireTripAccess(tripId);
  await updateTodo(pool, tripId, userId, todoId, data);
  revalidatePath(`/trips/${slug}`);
}
