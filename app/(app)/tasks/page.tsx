import {revalidatePath} from "next/cache";import {z} from "zod";
import {currentProfile,supabaseServer,isHead} from "@/lib/supabase/server";
const STATUS=["Assigned","Not Started","In Progress","Submitted","Under Review","Approved","Rejected","Completed"];
export default async function T(){
  const p=await currentProfile();const s=supabaseServer();
  async function create(f:FormData){"use server";const me=await currentProfile();if(!me||!isHead(me.role))return; // server-side check; RLS enforces too
    const v=z.object({title:z.string().min(2).max(120),description:z.string().max(2000),priority:z.enum(["Low","Medium","High"]),deadline:z.string().min(1),assignee:z.string().uuid()}).parse(Object.fromEntries(f));
    const sb=supabaseServer();const{data:t,error}=await sb.from("tasks").insert({title:v.title,description:v.description,priority:v.priority,deadline:v.deadline,created_by:me.id}).select("id").single();
    if(!error)await sb.from("task_assignments").insert({task_id:t!.id,user_id:v.assignee});revalidatePath("/tasks")}
  async function setStatus(f:FormData){"use server";const st=z.enum(STATUS as [string,...string[]]).parse(f.get("status"));
    await supabaseServer().from("tasks").update({status:st}).eq("id",String(f.get("id")));revalidatePath("/tasks")}
  const{data:tasks}=await s.from("tasks").select("*").order("deadline");const{data:ppl}=await s.from("profiles").select("id,full_name").order("full_name");
  return <div className="space-y-5"><h1 className="text-2xl font-bold">Task Management</h1>
    {isHead(p.role)&&<form action={create} className="glass p-4 grid md:grid-cols-3 gap-2">
      <input name="title" placeholder="Title" className="inp" required/><select name="assignee" className="inp" required>{ppl?.map(x=><option key={x.id} value={x.id}>{x.full_name}</option>)}</select>
      <select name="priority" className="inp"><option>Low</option><option>Medium</option><option>High</option></select>
      <input name="deadline" type="date" className="inp" required/><input name="description" placeholder="Description" className="inp md:col-span-2"/><button className="btn md:col-span-3">Create task</button></form>}
    <div className="grid md:grid-cols-4 gap-3 overflow-x-auto">{["Assigned","In Progress","Submitted","Completed"].map(c=><div key={c} className="glass p-3"><div className="font-semibold mb-2">{c}</div>
      {tasks?.filter(t=>t.status===c).map(t=><form action={setStatus} key={t.id} className="bg-white/10 rounded-lg p-2 mb-2 text-sm space-y-1">
        <div className="font-medium">{t.title}</div><div className="text-white/60">{t.priority} · due {t.deadline}</div><input type="hidden" name="id" value={t.id}/>
        <select name="status" defaultValue={t.status} className="inp !p-1">{STATUS.map(x=><option key={x}>{x}</option>)}</select><button className="text-gold text-xs">Update</button></form>)}</div>)}</div></div>}
