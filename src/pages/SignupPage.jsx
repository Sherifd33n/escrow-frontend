import { useState } from "react";
import { Spin } from "../components/ui";
import AuthShell from "./AuthShell";
import { auth } from "../utils/api";
import AuthContain from "../components/AuthContain";
import RegImage from "../../src/assets/image/regBackImage1.png"
import Animate from "../components/Animate";

const SignupPage = ({ onSuccess, navigate }) => {
  const [fm, setFm] = useState({ name: "", email: "", password: "", confirm: "", role: "client" });
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [err, setErr] = useState("");
  const [ld, setLd] = useState(false);
  const [done, setDone] = useState(false);
  const [agree, setAgree] = useState(false);

  const h = k => e => setFm(p => ({ ...p, [k]: e.target.value }));

  const sub = async (e) => {
    e.preventDefault();
    setErr("");
    if (!fm.name) return setErr("Full name is required.");
    if (!fm.email || !fm.password) return setErr("Please fill in all fields.");
    if (fm.password.length < 8) return setErr("Password must be at least 8 characters.");
    // if (fm.password !== fm.confirm) return setErr("Passwords do not match.");
    if (!agree) return setErr("Please accept the Terms of Service and Privacy Policy.");

    setLd(true);
    const { data, error } = await auth.signup(fm.name, fm.email, fm.password, fm.role);
    setLd(false);

    if (error) {
      return setErr(error);
    }

    setDone(true);
    setTimeout(() => onSuccess(data.user), 900);
  };

  return (
    // <AuthShell navigate={navigate}>
    //   <div style={{width:"100%",maxWidth:440}}>
    //     <div style={{textAlign:"center",marginBottom:28}}>
    //       <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:60,height:60,borderRadius:16,background:"linear-gradient(135deg,#001637,#172b4d)",marginBottom:14,boxShadow:"0 8px 24px rgba(0,22,55,.22)"}}>
    //         <span className="msym" style={{fontSize:28,color:"#fff"}}>shield_lock</span>
    //       </div>
    //       <h1 style={{fontSize:28,fontWeight:700,color:"#001637",letterSpacing:"-.4px",marginBottom:6}}>Create account</h1>
    //       <p style={{fontSize:14,color:"#44474e",lineHeight:1.6}}>Join the secure escrow platform for digital services</p>
    //     </div>
    //     <div className="auth-card">
    //       {done?(
    //         <div style={{textAlign:"center",padding:"16px 0"}}>
    //           <div style={{width:56,height:56,background:"#f0fdf4",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}><span className="msym" style={{fontSize:30,color:"#1e9e5e"}}>check_circle</span></div>
    //           <div style={{fontWeight:700,fontSize:18,color:"#001637",marginBottom:5}}>Account created!</div>
    //           <div style={{fontSize:13.5,color:"#75777f"}}>Taking you to your dashboard…</div>
    //         </div>
    //       ):(
    //         <form onSubmit={sub} style={{display:"flex",flexDirection:"column",gap:16}}>
    //           {err&&<div style={{background:"#ffdad6",border:"1px solid #ba1a1a33",borderRadius:9,padding:"10px 14px",fontSize:13.5,color:"#93000a",display:"flex",alignItems:"center",gap:8}}><span className="msym" style={{fontSize:18}}>error</span>{err}</div>}
    //           <div>
    //             <label style={{display:"block",fontSize:12.5,fontWeight:700,color:"#44474e",marginBottom:6,letterSpacing:".02em"}}>FULL NAME</label>
    //             <div style={{position:"relative"}}>
    //               <span className="msym" style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,color:"#75777f",pointerEvents:"none"}}>person</span>
    //               <input className="auth-input" type="text" placeholder="Your full name" value={fm.name} onChange={h("name")} required/>
    //             </div>
    //           </div>
    //           <div>
    //             <label style={{display:"block",fontSize:12.5,fontWeight:700,color:"#44474e",marginBottom:6,letterSpacing:".02em"}}>EMAIL ADDRESS</label>
    //             <div style={{position:"relative"}}>
    //               <span className="msym" style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,color:"#75777f",pointerEvents:"none"}}>mail</span>
    //               <input className="auth-input" type="email" placeholder="name@company.com" value={fm.email} onChange={h("email")} required/>
    //             </div>
    //           </div>
    //           <div>
    //             <label style={{display:"block",fontSize:12.5,fontWeight:700,color:"#44474e",marginBottom:6,letterSpacing:".02em"}}>PASSWORD</label>
    //             <div style={{position:"relative"}}>
    //               <span className="msym" style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,color:"#75777f",pointerEvents:"none"}}>lock</span>
    //               <input className="auth-input auth-input-pr" type={showPw?"text":"password"} placeholder="Min. 8 characters" value={fm.password} onChange={h("password")} required/>
    //               <button type="button" onClick={()=>setShowPw(v=>!v)} style={{position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#75777f",display:"flex",alignItems:"center"}}>
    //                 <span className="msym" style={{fontSize:20}}>{showPw?"visibility_off":"visibility"}</span>
    //               </button>
    //             </div>
    //           </div>
    //           <div>
    //             <label style={{display:"block",fontSize:12.5,fontWeight:700,color:"#44474e",marginBottom:6,letterSpacing:".02em"}}>CONFIRM PASSWORD</label>
    //             <div style={{position:"relative"}}>
    //               <span className="msym" style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,color:"#75777f",pointerEvents:"none"}}>lock</span>
    //               <input className="auth-input auth-input-pr" type={showCf?"text":"password"} placeholder="Repeat password" value={fm.confirm} onChange={h("confirm")} required/>
    //               <button type="button" onClick={()=>setShowCf(v=>!v)} style={{position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#75777f",display:"flex",alignItems:"center"}}>
    //                 <span className="msym" style={{fontSize:20}}>{showCf?"visibility_off":"visibility"}</span>
    //               </button>
    //             </div>
    //           </div>
    //           {/* Role selector */}
    //           <div>
    //             <label style={{display:"block",fontSize:12.5,fontWeight:700,color:"#44474e",marginBottom:8,letterSpacing:".02em"}}>I AM A</label>
    //             <div style={{display:"flex",gap:10}}>
    //               {[["client","person","Client","Hiring services"],["provider","engineering","Service Provider","Selling services"]].map(([v,icon,l,sub])=>(
    //                 <button key={v} type="button" onClick={()=>setFm(p=>({...p,role:v}))}
    //                   style={{flex:1,padding:"12px 10px",border:`2px solid ${fm.role===v?"#001637":"#e4e2e5"}`,borderRadius:10,background:fm.role===v?"rgba(0,22,55,.06)":"#fff",cursor:"pointer",textAlign:"center",transition:"all .15s"}}>
    //                   <span className="msym" style={{fontSize:22,color:fm.role===v?"#001637":"#75777f",display:"block",marginBottom:4}}>{icon}</span>
    //                   <div style={{fontSize:13,fontWeight:700,color:fm.role===v?"#001637":"#44474e"}}>{l}</div>
    //                   <div style={{fontSize:11,color:"#75777f",marginTop:2}}>{sub}</div>
    //                 </button>
    //               ))}
    //             </div>
    //           </div>
    //           <button type="submit" className="auth-btn-primary" disabled={ld}>
    //             {ld?<><Spin/>Creating account…</>:<>Create Account <span className="msym" style={{fontSize:18}}>arrow_forward</span></>}
    //           </button>
    //           <p style={{textAlign:"center",fontSize:13.5,color:"#44474e",borderTop:"1px solid #e4e2e5",paddingTop:16,margin:0}}>
    //             Already have an account?{" "}
    //             <span style={{color:"#001637",fontWeight:700,cursor:"pointer"}} onClick={()=>navigate("login")}>Sign in →</span>
    //           </p>
    //         </form>
    //       )}
    //     </div>
    //   </div>
    // </AuthShell>
    <AuthContain
      headInfo="Good work deserves a safer way to get paid."
      title="Create your account"
      desc="Set up your Lumbrr account to get started."
      Image={RegImage}
      navigate={navigate}
    >

      <form onSubmit={sub} className="w-full h-auto flex flex-col gap-5">

        {/* Role selector */}
        <div className="w-full h-auto flex flex-col gap-2 ">
          <p className="text-[14px] text-[#191C29] font-semibold font-outfit">I’m joining as</p>
          <Animate className="w-full h-auto flex flex-col sm:flex-row justify-between items-center gap-2.5 overflow-hidden">
            {[
              { value: "client", label: "Client" },
              { value: "provider", label: "Service Provider" },
            ].map(({ value, label }) => {
              const active = fm.role === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFm(p => ({ ...p, role: value }))}
                  aria-pressed={active}
                  className={`group w-full   cursor-pointer font-outfit text-[12px] sm:text-[14px] pl-4 flex justify-start items-center sm:flex-1 h-12 rounded-[10px] gap-2 border border-solid transition-colors hover:text-[#4C3FF0] hover:bg-[#F0EEFF] hover:border-[#8C83F5] ${active
                      ? "text-[#4C3FF0] bg-[#F0EEFF] border-[#8C83F5]"
                      : "text-[#191C29] bg-[#FFFFFF] border-[#DADDE7]"
                    }`}
                >
                  <div
                    className={`w-2.5 h-2.5 shrink  rounded-[10px] border border-solid outline outline-solid group-hover:border-[#FFFFFF] group-hover:outline-[#4C3FF0] group-hover:bg-[#4C3FF0] ${active
                        ? "border-[#FFFFFF] outline-[#4C3FF0] bg-[#4C3FF0]"
                        : "border-[#191C29] outline-transparent bg-[#FFFFFF]"
                      }`}
                  ></div>
                  {label}
                </button>
              );
            })}
          </Animate>
        </div>

        <Animate className="w-full h-auto flex flex-col gap-2 ">
          <label htmlFor="full_name" className="text-[14px] text-[#191C29] font-semibold font-outfit">Full Name</label>
          <input
            type="text"
            name="full_name"
            id="full_name"
            placeholder="Enter your full name"
            value={fm.name}
            onChange={h("name")}
            autoComplete="name"
            required
            className=" font-outfit rounded-[10px] bg-[#FBFBFD] w-full h-14 border border-solid border-[#DADDE7] box-border px-6 font-medium text-[14px] text-[#191C29] outline-none "
          />
        </Animate>

        <Animate className="w-full h-auto flex flex-col gap-2 ">
          <label htmlFor="email" className="text-[14px] text-[#191C29] font-semibold font-outfit">Email address</label>
          <input
            type="email"
            name="email"
            id="email"
            placeholder="Enter your email address"
            value={fm.email}
            onChange={h("email")}
            autoComplete="email"
            required
            className=" font-outfit rounded-[10px] bg-[#FBFBFD] w-full h-14 border border-solid border-[#DADDE7] box-border px-6 font-medium text-[14px] text-[#191C29] outline-none "
          />
        </Animate>

        <Animate className="w-full h-auto flex flex-col gap-2 ">
          <label htmlFor="password" className="text-[14px] text-[#191C29] font-semibold font-outfit">Password</label>
          <div className="relative w-full">
            <input
              type={showPw ? "text" : "password"}
              name="password"
              id="password"
              placeholder="Create a password"
              value={fm.password}
              onChange={h("password")}
              autoComplete="new-password"
              minLength={8}
              required
              className=" font-outfit rounded-[10px] bg-[#FBFBFD] w-full h-14 border border-solid border-[#DADDE7] box-border pl-6 pr-14 font-medium text-[14px] text-[#191C29] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPw(v => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-[#848B9B] flex items-center"
            >
              <span className="msym" style={{ fontSize: 20 }}>
                {showPw ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
        </Animate>

        <Animate className="flex justify-between items-center gap-2 w-full h-auto ">
          <input
            type="checkbox"
            name="agreement"
            id="agreement"
            checked={agree}
            onChange={e => setAgree(e.target.checked)}
            className="w-3.5 h-3.5 cursor-pointer accent-[#4C3FF0]"
          />
          <label htmlFor="agreement" className=" flex-1 text-[13px] text-[#6C7384] font-medium font-outfit cursor-pointer">
            I agree to the Terms of Service and Privacy Policy.
          </label>
        </Animate>

        <Animate className="w-full h-auto flex flex-col gap-2.5 ">
          <p className="font-medium text-[14px] text-[red]">{err}</p>
          <button
            type="submit"
            disabled={ld || done || !fm.name || !fm.email || !fm.password || !agree}
            className={`w-full h-14 rounded-[10px] flex justify-center items-center gap-2 font-semibold text-[14px] transition-colors ${fm.name && fm.email && fm.password && agree && !ld && !done
                ? "bg-[#4C3FF0] text-white cursor-pointer"
                : "bg-[#ECEEF4] text-[#848B9B] cursor-not-allowed"
              }`}
          >
            {ld ? <><Spin />Creating account…</> : done ? "Account created! Redirecting…" : "Create account"}
          </button>
        </Animate>

        <Animate className="text-[12px] sm:text-[14px] text-[#747C8E] font-medium font-outfit text-center flex gap-2 justify-center items-center">
          Already have an account?
          <span
            onClick={() => navigate("login")}
            className="font-outfit text-[#4C3FF0] font-semibold cursor-pointer"
          >
            Log in
          </span>
        </Animate>

      </form>

    </AuthContain>
  );
};
export default SignupPage;
