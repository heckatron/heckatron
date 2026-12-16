import { auth } from '@clerk/nextjs/server';
import { getOrCreateDbUser } from './clerk-user';
import pool from './pool';
import { membership } from './trip-planning';

export async function requireTripAccess(tripId: number) {
  const { userId: clerkId } = await auth.protect();
  const { id: userId } = await getOrCreateDbUser(clerkId);
  const access = await membership(pool, tripId, userId);
  if (!access) throw new Error('Trip membership required.');
  return { ...access, userId };
}
