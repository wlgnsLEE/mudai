import { createClient } from "@supabase/supabase-js";

// .env.local에 적어둔 비밀 열쇠들을 가져오는 거야
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// 이 supabase 변수를 통해 앞으로 데이터를 저장하고 불러올 수 있어
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
