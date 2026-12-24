import "server-only";
import { createClient } from "@/lib/supabase/server";
export async function isAITeacher() {
  // Chưa nối Supabase thì không ai đăng nhập được, coi như khách.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return data?.role === "teacher";
}
