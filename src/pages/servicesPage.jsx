import { useState } from "react";
import { PLANS, DIGITAL_SERVICES, CATS } from "../data/constants";
/* import { subscriptions } from "../utils/api"; */

// ─── Subscription Card (Fintech style - Commented out) ─────────────────────────
/*
function PlanCard({ plan, billing, onSubscribe, currentPlan }) {
  const price = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
  const saving = Math.round(((plan.monthlyPrice - plan.annualPrice) / plan.monthlyPrice) * 100);
  const isOwned = currentPlan === plan.id;
  const gradStr = `linear-gradient(135deg, ${plan.gradient.join(",")})`;

  return (
    <div style={{position:"relative",borderRadius:24,overflow:"hidden",cursor:"pointer"}} className="plan-card-hover">
      ...
    </div>
  );
}
*/

// ─── Service Card ─────────────────────────────────────────────────────────────
function ServiceCard({ svc, onBook }) {
  const cat = CATS.find(c => c.id === svc.category);
  const canBook = true;

  return (
    <div style={{background:"#fff",borderRadius:16,overflow:"hidden",
      border:"1px solid #e9e7eb",transition:"box-shadow .2s,transform .2s",
      display:"flex",flexDirection:"column"}}
      className="svc-card-hover"
    >
      {/* Header strip — unified brand color */}
      <div style={{background:"#001637",padding:"18px 20px 16px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-20,top:-20,width:100,height:100,
          borderRadius:"50%",background:"rgba(255,255,255,.1)",pointerEvents:"none"}}/>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:44,height:44,borderRadius:12,background:"rgba(255,255,255,.2)",
            display:"flex",alignItems:"center",justifyContent:"center"}}>
            <span className="msym" style={{fontSize:24,color:"#fff"}}>{svc.icon}</span>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:700,color:"#fff",
              overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{svc.title}</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.8)",fontWeight:500}}>{cat?.label}</div>
          </div>
        </div>
        {/* Rating */}
        <div style={{display:"flex",alignItems:"center",gap:4,marginTop:10}}>
          {[1,2,3,4,5].map(i => (
            <span key={i} className="msym" style={{fontSize:14,color: i <= Math.round(svc.rating) ? "#FFC107" : "rgba(255,255,255,.4)"}}>star</span>
          ))}
          <span style={{fontSize:11,color:"rgba(255,255,255,.85)",fontWeight:600,marginLeft:4}}>{svc.rating} ({svc.reviews})</span>
        </div>
      </div>

      {/* Body */}
      <div style={{padding:"16px 20px",flex:1,display:"flex",flexDirection:"column",gap:12}}>
        <p style={{fontSize:13,color:"#44474e",lineHeight:1.6,margin:0}}>{svc.description}</p>

        {/* Tags */}
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {svc.tags.map(t => (
            <span key={t} style={{background:"#f5f3f6",borderRadius:6,padding:"3px 10px",
              fontSize:11,fontWeight:600,color:"#44474e"}}>{t}</span>
          ))}
        </div>

        {/* Meta */}
        <div style={{display:"flex",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#75777f"}}>
            <span className="msym" style={{fontSize:16}}>schedule</span>{svc.delivery}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#75777f"}}>
            <span className="msym" style={{fontSize:16}}>business</span>{svc.vendor}
          </div>
        </div>

        {/* Plan badges */}
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {svc.plans.map(p => {
            const pl = PLANS.find(pl=>pl.id===p);
            return (
              <div key={p} style={{display:"flex",alignItems:"center",gap:4,
                background:`linear-gradient(135deg,${pl.gradient.join(",")})`,
                borderRadius:6,padding:"3px 10px"}}>
                <span className="msym" style={{fontSize:12,color:"#fff"}}>{pl.icon}</span>
                <span style={{fontSize:10,fontWeight:700,color:"#fff",letterSpacing:".04em"}}>{pl.name.toUpperCase()}</span>
              </div>
            );
          })}
        </div>

        {/* Price + CTA */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
          marginTop:"auto",paddingTop:12,borderTop:"1px solid #f0eef1"}}>
          <div>
            <div style={{fontSize:11,color:"#75777f",fontWeight:500}}>Starting from</div>
            <div style={{fontSize:22,fontWeight:800,color:"#001637"}}>
              ${svc.basePrice.toLocaleString()}
              <span style={{fontSize:12,fontWeight:500,color:"#75777f"}}> USD</span>
            </div>
          </div>
          <button
            onClick={() => onBook(svc)}
            disabled={!canBook}
            style={{height:40,padding:"0 20px",borderRadius:10,border:"none",
              background: canBook ? "#001637" : "#e9e7eb",
              color: canBook ? "#fff" : "#75777f",
              fontWeight:700,fontSize:13,cursor: canBook ? "pointer" : "not-allowed",
              fontFamily:"'Inter',sans-serif",display:"flex",alignItems:"center",gap:6,
              transition:"background .15s"}}
          >
            <span className="msym" style={{fontSize:16}}>{canBook ? "add_circle" : "lock"}</span>
            {canBook ? "Book" : "Upgrade"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ServicesPage({ navigate, user }) {
  const [tab, setTab] = useState("services"); // [SUBSCRIPTION SYSTEM COMMENTED OUT] Default to services
  const [filterCat, setFilterCat] = useState("all");

  const filteredSvcs = filterCat === "all"
    ? DIGITAL_SERVICES
    : DIGITAL_SERVICES.filter(s => s.category === filterCat);

  const handleBook = () => {
    if (!user) { navigate("login"); return; }
    navigate("dashboard");
  };

  return (
    <div style={{minHeight:"100dvh",background:"#f5f3f6",fontFamily:"'Inter',sans-serif"}}>

      {/* ─── Top Nav ─── */}
      <header style={{background:"#001637",position:"sticky",top:0,zIndex:50,
        display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",rowGap:8,
        padding:"10px 20px"}}>
        <div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap",rowGap:8}}>
          <div style={{cursor:"pointer",display:"flex",alignItems:"center"}}
            onClick={() => navigate(user ? "dashboard" : "home")}>
            <img src="/logo.jpeg" alt="Lumbrr" style={{ height: 36, width: "auto", objectFit: "contain", mixBlendMode: "screen", display: "block" }} />
          </div>
          <div style={{display:"flex",gap:2,flexWrap:"wrap"}}>
            {[/* ["plans","Plans & Pricing"], */ ["services","Digital Services"]].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)}
                style={{background: tab===k ? "rgba(255,255,255,.1)" : "transparent",
                  border:"none",cursor:"pointer",padding:"6px 14px",borderRadius:8,
                  color: tab===k ? "#fff" : "rgba(255,255,255,.6)",
                  fontSize:13,fontWeight:600,fontFamily:"'Inter',sans-serif",transition:"all .15s",whiteSpace:"nowrap"}}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          {user ? (
            <button onClick={() => navigate("dashboard")}
              style={{background:"#006c47",color:"#fff",border:"none",borderRadius:8,
                padding:"8px 16px",fontSize:13,fontWeight:700,cursor:"pointer",
                fontFamily:"'Inter',sans-serif",display:"flex",alignItems:"center",gap:6}}>
              <span className="msym" style={{fontSize:16}}>dashboard</span>Dashboard
            </button>
          ) : (
            <>
              <button onClick={() => navigate("login")}
                style={{background:"transparent",color:"rgba(255,255,255,.8)",border:"1px solid rgba(255,255,255,.25)",
                  borderRadius:8,padding:"8px 16px",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"'Inter',sans-serif"}}>
                Log in
              </button>
              <button onClick={() => navigate("signup")}
                style={{background:"#006c47",color:"#fff",border:"none",borderRadius:8,
                  padding:"8px 16px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"'Inter',sans-serif"}}>
                Get Started
              </button>
            </>
          )}
        </div>
      </header>

      {/* ─── PLANS TAB (SUBSCRIPTION SYSTEM COMMENTED OUT - PURE ESCROW FEE MODEL) ─── */}
      {/*
      {tab === "plans" && (
        <div style={{maxWidth:1180,margin:"0 auto",padding:"48px 20px"}}>
          ...
        </div>
      )}
      */}

      {/* ─── SERVICES TAB ─── */}
      {tab === "services" && (
        <div style={{maxWidth:1180,margin:"0 auto",padding:"48px 20px"}}>
          <div style={{textAlign:"center",marginBottom:40}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,
              background:"#e8f5ee",borderRadius:20,padding:"6px 18px",
              fontSize:12,fontWeight:700,color:"#006c47",marginBottom:16,letterSpacing:".06em"}}>
              <span className="msym" style={{fontSize:16}}>store</span>
              DIGITAL SERVICES 
            </div>
            <h1 style={{fontSize:36,fontWeight:800,color:"#001637",letterSpacing:"-.5px",marginBottom:12}}>
              Hire Tech Professionals
            </h1>
            <p style={{fontSize:15,color:"#75777f",maxWidth:520,margin:"0 auto",lineHeight:1.6}}>
              All payments protected by escrow. Book a service and funds are held safely until delivery is approved.
            </p>
          </div>

          {/* Category filter */}
          <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center",marginBottom:32}}>
            {[{id:"all",label:"All Services",icon:"apps"},...CATS.filter(c=>DIGITAL_SERVICES.some(s=>s.category===c.id))].map(c => (
              <button key={c.id} onClick={() => setFilterCat(c.id)}
                style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",borderRadius:20,
                  cursor:"pointer",fontFamily:"'Inter',sans-serif",fontWeight:600,fontSize:13,
                  background: filterCat===c.id ? "#001637" : "#fff",
                  color: filterCat===c.id ? "#fff" : "#44474e",
                  border: filterCat===c.id ? "none" : "1px solid #e9e7eb",
                  transition:"all .15s"}}>
                <span className="msym" style={{fontSize:16}}>{c.icon || "code"}</span>{c.label}
              </button>
            ))}
          </div>

          {/* [SUBSCRIPTION SYSTEM COMMENTED OUT - PURE ESCROW FEE MODEL] */}
          {/* Plan requirement note
          {!subscribedPlan && (
            <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:12,
              padding:"14px 20px",marginBottom:28,display:"flex",alignItems:"center",gap:12}}>
              <span className="msym" style={{fontSize:22,color:"#D97706",flexShrink:0}}>info</span>
              <div>
                <div style={{fontSize:13,fontWeight:700,color:"#92400E"}}>Subscribe to book services</div>
                <div style={{fontSize:12,color:"#B45309",marginTop:2}}>Some services require a Gold or Diamond plan.
                  <span style={{cursor:"pointer",fontWeight:700,marginLeft:4,textDecoration:"underline"}}
                    onClick={() => setTab("plans")}>View Plans →</span>
                </div>
              </div>
            </div>
          )}
          */}

          {/* Grid */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:20}}>
            {filteredSvcs.map(svc => (
              <ServiceCard key={svc.id} svc={svc} onBook={handleBook} />
            ))}
          </div>
        </div>
      )}

      {/* ─── Subscribe Modal (Commented out) ─── */}
      {/*
      {selectedPlan && (
        <SubscribeModal
          plan={selectedPlan}
          billing={billing}
          onClose={() => setSelectedPlan(null)}
          onConfirm={handleConfirm}
        />
      )}
      */}

      {/* Extra CSS for hover effects */}
      <style>{`
        .plan-card-hover:hover { transform: translateY(-6px) !important; box-shadow: 0 24px 70px rgba(0,0,0,.18) !important; }
        .plan-card-hover.popular-card:hover { transform: scale(1.03) translateY(-6px) !important; }
        .plan-cta-btn:hover { opacity:.88; transform:translateY(-1px); }
        .svc-card-hover:hover { box-shadow: 0 12px 36px rgba(0,0,0,.12) !important; transform: translateY(-3px); }
      `}</style>
    </div>
  );
}
