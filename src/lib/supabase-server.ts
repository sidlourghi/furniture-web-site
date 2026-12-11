import { createServerClient } from '@supabase/ssr';

// ponytail: defer next/headers import into function body so Client Components
// importing products.ts don't crash on static analysis of the next/headers
// module boundary. cookies() itself still only works in Server Components at
// call time; Client Components hit the try/catch → SEED fallback in products.ts.
export async function createServerSupabaseClient() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  return createServerClient(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/rest\/v1\/?$/, ''),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookies: { name: string; value: string; options?: Record<string, any> }[]) {
          cookies.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        },
      },
    }
  );
}

// Service-role key stays server-only, never exposed to browser.
export const serverRoleSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/rest\/v1\/?$/, '');
export const serverRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
