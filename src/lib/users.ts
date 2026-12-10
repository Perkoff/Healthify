import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

/**
 * Minimal file-backed user store for email/password accounts.
 * Data lives in data/users.json (git-ignored). This works for local
 * development and single-server hosting; on serverless hosts such as
 * Vercel the filesystem is read-only, so swap this module for a real
 * database before deploying there.
 */

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

const DATA_FILE = path.join(process.cwd(), "data", "users.json");

async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as StoredUser[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeUsers(users: StoredUser[]) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), "utf8");
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(email: string) {
  const users = await readUsers();
  return users.find((u) => u.email === normalizeEmail(email)) ?? null;
}

export async function createUser(name: string, email: string, password: string) {
  const users = await readUsers();
  const normalized = normalizeEmail(email);
  if (users.some((u) => u.email === normalized)) {
    throw new Error("EMAIL_TAKEN");
  }
  const user: StoredUser = {
    id: randomUUID(),
    name: name.trim(),
    email: normalized,
    passwordHash: await bcrypt.hash(password, 12),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  await writeUsers(users);
  return user;
}

export async function verifyUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? user : null;
}
