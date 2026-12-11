import {currentProfile,supabaseServer} from "@/lib/supabase/server";
export default async function D(){
  const p=await currentProfile();const s=supabaseServer();
  const{data:a}=await s.from("task_assignments").select("tasks(title,status,deadline)").eq("user_id",p.id);
  const t=(a??[]).map((x:any)=>x.tasks).filter(Boolean);const done=t.filter((x:any)=>["Approved","Completed"].includes(x.status)).length;
  const{data:ann}=await s.from("announcements").select("id,title,created_at").order("created_at",{ascending:false}).limit(5);
  const card=(l:string,v:number)=><div className="glass p-5"><div className="text-3xl font-bold text-gold">{v}</div><div className="text-white/70">{l}</div></div>;
  return <div className="space-y-5">
    <div className="glass p-5 flex items-center gap-4">
      <img src={p.photo_url||"/photos/placeholder.png"} alt="" className="h-16 w-16 rounded-full bg-white/10 object-cover"/>
      <div><h1 className="text-2xl font-bold">Welcome, {p.full_name}</h1><p className="text-white/70">{p.role}{p.department?` · ${p.department}`:""}</p></div></div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{card("Assigned",t.length)}{card("Pending",t.length-done)}{card("Completed",done)}
      <div className="glass p-5"><div className="text-white/70 mb-2">Progress</div><div className="h-2 bg-white/10 rounded"><div className="h-2 bg-gold rounded" style={{width:`${t.length?done/t.length*100:0}%`}}/></div></div></div>
    <section className="glass p-5"><h2 className="font-semibold mb-2">Recent announcements</h2>
      {ann?.length?ann.map(x=><div key={x.id} className="py-1">{x.title}</div>):<p className="text-white/60">No announcements yet.</p>}</section></div>}
