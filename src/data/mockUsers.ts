import { User, UserRecord } from "../types/user";

const mockUsers: UserRecord = {
  1: { id: 1, name: "John Doe", email: "john@example.com" },
  2: { id: 2, name: "Jane Smith", email: "jane@example.com" },
  3: { id: 3, name: "Alice Johnson", email: "alice@example.com" },
};

const existingIds = Object.keys(mockUsers).map(Number);
let nextUserId = existingIds.length ? Math.max(...existingIds) + 1 : 1;

export function getUserById(id: number): User | undefined {
  return mockUsers[id];
}

export function createUser(input: Pick<User, "name" | "email">): User {
  const user: User = {
    id: nextUserId++,
    name: input.name,
    email: input.email,
  };

  mockUsers[user.id] = user;
  return user;
}

export function getAllUsers(): User[] {
  return Object.values(mockUsers);
}

