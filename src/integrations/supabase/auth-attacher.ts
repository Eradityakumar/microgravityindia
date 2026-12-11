import { createMiddleware } from "@tanstack/react-start";
import { isSupabaseConfigured, supabase } from "./client";

// Registered as a global `functionMiddleware` in `src/start.ts` so browser RPCs
// forward the active bearer token when Supabase is configured.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    if (typeof window === "undefined" || !isSupabaseConfigured()) {
      return next({ headers: {} });
    }
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },
);
