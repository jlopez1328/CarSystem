import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AccessRole } from "@/lib/access";

const AccessContext = createContext<{
  role: AccessRole;
  name: string;
  loading: boolean;
  signedIn: boolean;
  userId: string | null;
}>({ role: "guest", name: "", loading: true, signedIn: false, userId: null as string | null });
export const useAccess = () => useContext(AccessContext);
export function AccessProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [state, setState] = useState({
    role: "guest" as AccessRole,
    name: "",
    loading: true,
    signedIn: false,
    userId: null as string | null,
  });
  useEffect(() => {
    let active = true;
    async function refresh() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active)
          setState({ role: "guest", name: "", loading: false, signedIn: false, userId: null });
        return;
      }
      const [roles, profile] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user.id),
        supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
      ]);
      const role: AccessRole = roles.data?.some((r) => r.role === "admin")
        ? "admin"
        : roles.data?.some((r) => r.role === "advisor")
          ? "advisor"
          : "guest";
      if (active)
        setState({
          role,
          name: profile.data?.display_name || user.email || "",
          signedIn: true,
          loading: false,
          userId: user.id,
        });
    }
    void refresh();
    const focus = () => {
      void refresh();
    };
    window.addEventListener("focus", focus);
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      if (event === "SIGNED_OUT") queryClient.clear();
      if (event === "SIGNED_OUT")
        setState({ role: "guest", name: "", loading: false, signedIn: false, userId: null });
      setTimeout(() => {
        void refresh();
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
      }, 0);
    });
    return () => {
      active = false;
      window.removeEventListener("focus", focus);
      subscription.unsubscribe();
    };
  }, [router, queryClient]);
  return <AccessContext.Provider value={state}>{children}</AccessContext.Provider>;
}
