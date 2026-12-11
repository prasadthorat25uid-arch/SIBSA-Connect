import {redirect} from "next/navigation";import {revalidatePath} from "next/cache";import {z} from "zod";
import {currentProfile,supabaseAdmin,supabaseServer,ADMIN_ROLES} from "@/lib/supabase/server";
export default async function A(){
  const me=await currentProfile();if(!me||!ADMIN_ROLES.includes(me.role))redirect("/dashboard");
  const s=supabaseServer();const{data:r}=await s.from("roles").select("name");const{data:d}=await s.from("departments").select("name");
  const{data:logs}=await s.from("activity_logs").select("*").order("created_at",{ascending:false}).limit(10);
  async function guard(){"use server";const p=await currentProfile();if(!p||!ADMIN_ROLES.includes(p.role))throw new Error("Forbidden");return p}
  async function create(f:FormData){"use server";const p=await guard();
    const v=z.object({full_name:z.string().min(2),email:z.string().email(),prn:z.string().optional(),role:z.string(),department:z.string().optional(),password:z.string().min(8)}).parse(Object.fromEntries(f));
    const a=supabaseAdmin();const{data,error}=await a.auth.admin.createUser({email:v.email,password:v.password,email_confirm:true});if(error)throw error;
    await a.from("profiles").insert({id:data.user!.id,full_name:v.full_name,email:v.email,prn:v.prn||null,role:v.role,department:v.department||null});
    await a.from("activity_logs").insert({actor_id:p.id,action:"create_member",detail:v.email});revalidatePath("/admin")}
  async function toggle(f:FormData){"use server";const p=await guard();const id=String(f.get("id"));const on=f.get("on")==="1";
    await supabaseAdmin().from("profiles").update({active:on}).eq("id",id);await supabaseAdmin().from("activity_logs").insert({actor_id:p.id,action:on?"activate":"deactivate",detail:id});revalidatePath("/admin")}
  async function reset(f:FormData){"use server";const p=await guard();const id=String(f.get("id"));const pw=z.string().min(8).parse(f.get("password"));
    await supabaseAdmin().auth.admin.updateUserById(id,{password:pw});await supabaseAdmin().from("activity_logs").insert({actor_id:p.id,action:"reset_password",detail:id});}
  const{data:users}=await s.from("profiles").select("id,full_name,role,active").order("full_name");
  return <div className="space-y-5"><h1 className="text-2xl font-bold">Admin Panel</h1>
    <form action={create} className="glass p-4 grid md:grid-cols-3 gap-2"><input name="full_name" placeholder="Full name" className="inp" required/><input name="email" type="email" placeholder="Email" className="inp" required/>
      <input name="prn" placeholder="PRN" className="inp"/><select name="role" className="inp">{r?.map(x=><option key={x.name}>{x.name}</option>)}</select>
      <select name="department" className="inp"><option value="">No department</option>{d?.map(x=><option key={x.name}>{x.name}</option>)}</select>
      <input name="password" type="password" placeholder="Temporary password (8+)" className="inp" required/><button className="btn md:col-span-3">Create member</button></form>
    <div className="glass p-4 space-y-2">{users?.map(u=><div key={u.id} className="flex flex-wrap gap-2 items-center text-sm"><span className="flex-1">{u.full_name} · {u.role}</span>
      <form action={toggle}><input type="hidden" name="id" value={u.id}/><input type="hidden" name="on" value={u.active?"0":"1"}/><button className="text-gold">{u.active?"Deactivate":"Activate"}</button></form>
      <form action={reset} className="flex gap-1"><input type="hidden" name="id" value={u.id}/><input name="password" placeholder="New password" className="inp !w-36 !p-1"/><button className="text-gold">Reset</button></form></div>)}</div>
    <div className="glass p-4"><h2 className="font-semibold mb-2">Audit log</h2>{logs?.map(l=><div key={l.id} className="text-sm text-white/70">{l.created_at?.slice(0,16)} · {l.action} · {l.detail}</div>)}</div></div>}
