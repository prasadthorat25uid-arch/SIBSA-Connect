import {createServerClient} from "@supabase/ssr";
import {createClient} from "@supabase/supabase-js";
import {cookies} from "next/headers";
export function supabaseServer(){const c=cookies();return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{cookies:{getAll:()=>c.getAll(),setAll:(l)=>{try{l.forEach(({name,value,options})=>c.set(name,value,options))}catch{}}}})}
// Server-only. Used by admin actions after role check.
export const supabaseAdmin=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!);
export async function currentProfile(){const s=supabaseServer();const{data:{user}}=await s.auth.getUser();if(!user)return null;const{data}=await s.from("profiles").select("*").eq("id",user.id).single();return data}
export const ADMIN_ROLES=["President","Vice President"];
export const isHead=(r:string)=>r.endsWith("Head")||ADMIN_ROLES.includes(r);
