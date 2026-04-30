import { useQuery } from "@tanstack/react-query";
import api from "./axios";

export interface User {
  id: string;
  email: string;
  name: string;
  profile_image: string | null;
  role: "PARTICIPANT" | "OPERATOR";
}

async function getMe(): Promise<User | null> {
  try {
    const { data } = await api.get<User>("/api/v1/auth/me");
    return data;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  await api.post("/api/v1/auth/logout");
}

export function useAuth() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: getMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
