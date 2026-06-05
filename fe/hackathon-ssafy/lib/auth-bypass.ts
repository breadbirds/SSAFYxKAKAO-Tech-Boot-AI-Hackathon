import type { User } from "./auth";

export const isDevAuthBypass =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_BYPASS_AUTH === "true";

export const mockUser: User = {
  id: 1,
  name: "Dev User",
  email: "dev@example.com",
  profile_image: null,
  role: "USER",
};
