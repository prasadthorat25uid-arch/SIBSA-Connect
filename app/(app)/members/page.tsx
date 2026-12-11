import {supabaseServer} from "@/lib/supabase/server";
export default async function M({searchParams}:{searchParams:{q?:string;dept?:string;role?:string}}){
  const s=supabaseServer();let q=s.from("profiles").select("id,full_name,role,department,prn,email,member_id,active,photo_url").order("full_name");
  if(searchParams.q)q=q.ilike("full_name",`%${searchParams.q.replace(/[%,]/g,"")}%`);
  if(searchParams.dept)q=q.eq("department",searchParams.dept);if(searchParams.role)q=q.eq("role",searchParams.role);
  const{data}=await q;const{data:d}=await s.from("departments").select("name");const{data:r}=await s.from("roles").select("name");
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Members Directory</h1>
    <form className="grid md:grid-cols-4 gap-2"><input name="q" defaultValue={searchParams.q} placeholder="Search by name" className="inp"/>
      <select name="dept" defaultValue={searchParams.dept} className="inp"><option value="">All departments</option>{d?.map(x=><option key={x.name}>{x.name}</option>)}</select>
      <select name="role" defaultValue={searchParams.role} className="inp"><option value="">All designations</option>{r?.map(x=><option key={x.name}>{x.name}</option>)}</select>
      <button className="btn">Filter</button></form>
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{data?.map(m=><div key={m.id} className="glass p-4 flex gap-3">
      <img src={m.photo_url||"/photos/placeholder.png"} alt="" className="h-16 w-16 rounded-full bg-white/10 object-cover"/>
      <div className="text-sm"><div className="font-semibold text-base">{m.full_name}</div><div className="text-gold">{m.role}</div>
        <div>{m.department}</div><div className="text-white/60">PRN: {m.prn||"—"} · ID: {m.member_id||"—"}</div><div className="text-white/60">{m.email}</div>
        <div className="text-white/60">{m.active?"Active":"Inactive"}</div></div></div>)}</div>
    {!data?.length&&<p className="text-white/60">No members match. Admins can add members from the Admin Panel.</p>}</div>}
