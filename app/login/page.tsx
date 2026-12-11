"use client";
import {useState} from "react";import {useRouter} from "next/navigation";import {Eye,EyeOff,Loader2} from "lucide-react";import {motion} from "framer-motion";
import {supabaseBrowser} from "@/lib/supabase/client";
export default function Login(){
  const r=useRouter(),sb=supabaseBrowser();
  const [id,setId]=useState(""),[pw,setPw]=useState(""),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[err,setErr]=useState(""),[info,setInfo]=useState("");
  async function email(){return id.trim()}
  async function submit(e:React.FormEvent){e.preventDefault();setErr("");setInfo("");setBusy(true);
    const{error}=await sb.auth.signInWithPassword({email:await email(),password:pw});
    setBusy(false);if(error)return setErr("Invalid email or password.");r.replace("/dashboard");r.refresh()}
  async function forgot(){if(!id)return setErr("Enter your email address first.");
    await sb.auth.resetPasswordForEmail(await email(),{redirectTo:location.origin+"/login"});setInfo("If the account exists, a reset link was sent.")}
  return <main className="min-h-screen grid place-items-center p-4">
    <motion.form initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} onSubmit={submit} className="glass w-full max-w-md p-8 space-y-4">
      <div className="flex justify-center gap-4">{/* Put your logos in /public/logos */}
        <img src="/logos/sanjivani.png" alt="Sanjivani University" className="h-16" onError={e=>(e.currentTarget.style.visibility="hidden")}/>
        <img src="/logos/sibsa.png" alt="SIBSA" className="h-16" onError={e=>(e.currentTarget.style.visibility="hidden")}/></div>
      <h1 className="text-3xl font-bold text-center text-gold">SIBSA CONNECT</h1>
      <p className="text-center text-sm text-white/70">Together We Lead, Together We Grow.</p>
      <input className="inp" placeholder="Email address" value={id} onChange={e=>setId(e.target.value)} required/>
      <div className="relative"><input className="inp pr-10" type={show?"text":"password"} placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} required/>
        <button type="button" aria-label="Show or hide password" onClick={()=>setShow(!show)} className="absolute right-3 top-3">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
      <div className="flex justify-between text-sm"><label className="flex gap-2"><input type="checkbox" defaultChecked/>Remember me</label>
        <button type="button" onClick={forgot} className="text-gold">Forgot password?</button></div>
      {err&&<p role="alert" className="text-red-300 text-sm">{err}</p>}{info&&<p className="text-green-300 text-sm">{info}</p>}
      <button className="btn w-full flex justify-center gap-2" disabled={busy}>{busy&&<Loader2 className="animate-spin" size={18}/>}Log in</button>
      <p className="text-xs text-center text-white/50">Accounts are created by SIBSA administrators only.</p>
    </motion.form></main>}
