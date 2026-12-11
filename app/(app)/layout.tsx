import Link from "next/link";import {redirect} from "next/navigation";
import {currentProfile,supabaseServer,isHead,ADMIN_ROLES} from "@/lib/supabase/server";
export default async function L({children}:{children:React.ReactNode}){
  const p=await currentProfile();if(!p||!p.active)redirect("/login");
  const nav=[["Dashboard","/dashboard"],["Members Directory","/members"],["Task Management","/tasks"],...(ADMIN_ROLES.includes(p.role)?[["Admin Panel","/admin"]]:[])];
  async function out(){"use server";await supabaseServer().auth.signOut();redirect("/login")}
  return <div className="md:flex min-h-screen">
    <aside className="glass m-3 p-4 md:w-60 shrink-0 space-y-1">
      <img src="/logos/sibsa.png" alt="" className="h-12 mb-2" onError={undefined}/>
      <div className="font-bold text-gold mb-3">SIBSA CONNECT</div>
      {nav.map(([n,h])=><Link key={h} href={h} className="block px-3 py-2 rounded-lg hover:bg-white/10">{n}</Link>)}
      <form action={out}><button className="px-3 py-2 text-left w-full rounded-lg hover:bg-white/10">Logout</button></form>
    </aside><main className="flex-1 p-3 md:p-6">{children}</main></div>}
