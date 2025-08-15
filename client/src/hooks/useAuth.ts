import { useQuery } from "@tanstack/react-query";
import type { ExtendedUser } from "@/types/auth";

export function useAuth() {
  const { data: user, isLoading } = useQuery<ExtendedUser>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
