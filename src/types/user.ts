export type UserRole = "USER" | "ADMIN";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
};

export type UserType = {
  _id?: string;
  id?: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  wishlist?: string[];
  createdAt?: string;
  updatedAt?: string;
};
