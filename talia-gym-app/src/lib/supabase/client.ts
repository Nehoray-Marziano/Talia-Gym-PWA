import { createBrowserClient } from "@supabase/ssr";

/**
 * Creates a Supabase client for use in Client Components
 * This client runs in the browser and can be used for client-side operations
 *
 * @returns {SupabaseClient} A configured Supabase browser client
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
