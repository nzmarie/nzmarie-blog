import { listUsers } from "@/lib/db/queries";
import type { DbUser } from "@/lib/db/queries";

export type User = DbUser;

export async function getAllUsers(): Promise<User[]> {
  try {
    return await listUsers();
  } catch (error) {
    console.error("Failed to load users:", error);
    return [];
  }
}
