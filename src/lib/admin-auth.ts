import type { SupabaseClient } from "@supabase/supabase-js";

function allowedAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Supabase sign-in alone is not admin authorization — any visitor can self-register
 * (public signup is on by default). getUser() also revalidates the JWT against the
 * auth server, unlike getSession() which only trusts the cookie.
 */
export async function getAdminUser(supabase: SupabaseClient) {
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email?.toLowerCase();
  if (!user || !email || !allowedAdminEmails().includes(email)) return null;
  return user;
}
