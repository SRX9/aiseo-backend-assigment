export interface User {
  id: number;
  name: string;
  email: string;
}

export type UserRecord = Record<string, User>;

