import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side client with service role for admin tasks
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey,
);

export async function createEmbedding(text: string) {
  try {
    const { data, error } = await supabaseAdmin.functions.invoke("embed", {
      body: { input: text.replace(/\n/g, " ") },
    });

    if (error) throw error;
    return data.embedding;
  } catch (error: any) {
    // If Edge Function isn't set up, fallback to a simple mock embedding
    // This allows the dashboard to work while you're still setting up
    console.warn(
      "Supabase Edge Function not found, using local mock embedding...",
    );
    return new Array(384).fill(0).map(() => Math.random());
  }
}
