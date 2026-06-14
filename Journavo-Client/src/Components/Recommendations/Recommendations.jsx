import { useState, useContext, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

// ── Static fallback destinations ─────────────────────────────────────────────
const STATIC = [
  { _id:"s1",title:"Cairo",subtitle:"City of a Thousand Minarets",image:"https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=800&q=80",location:"Cairo, Egypt",category:"Historical",price:"500",rating:4.9,tags:["Historical","Cultural","Iconic"],description:"Explore the ancient pyramids, the Sphinx, and vibrant bazaars of Egypt's capital." },
  { _id:"s2",title:"Luxor",subtitle:"World's Greatest Open-Air Museum",image:"https://images.unsplash.com/photo-1565967511849-76a60a516170?w=800&q=80",location:"Luxor, Upper Egypt",category:"Historical",price:"650",rating:4.8,tags:["Temples","Pharaohs","Nile"],description:"Walk among ancient temples and tombs standing for over 3,000 years." },
  { _id:"s3",title:"Hurghada",subtitle:"Red Sea Riviera",image:"https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80",location:"Hurghada, Red Sea",category:"Beach",price:"1200",rating:4.7,tags:["Beach","Diving","Luxury"],description:"Crystal-clear waters, vibrant coral reefs, and world-class beach resorts." },
  { _id:"s4",title:"Sharm El Sheikh",subtitle:"Pearl of the Red Sea",image:"https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80",location:"Sharm El Sheikh, Sinai",category:"Luxury",price:"1500",rating:4.8,tags:["Luxury","Snorkeling","Nightlife"],description:"World-renowned diving spots, luxury hotels, and breathtaking desert landscapes." },
  { _id:"s5",title:"Aswan",subtitle:"Gateway to Nubia",image:"https://images.unsplash.com/photo-1580834341580-8c17a3a630ca?w=800&q=80",location:"Aswan, Upper Egypt",category:"Cultural",price:"750",rating:4.6,tags:["Nile","Nubian","Relaxing"],description:"Sail feluccas on the Nile and discover the colorful Nubian culture." },
  { _id:"s6",title:"Siwa Oasis",subtitle:"The Hidden Desert Gem",image:"https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80",location:"Siwa, Western Desert",category:"Adventure",price:"900",rating:4.9,tags:["Desert","Oasis","Adventure"],description:"A magical oasis with ancient ruins, salt lakes, and stunning desert dunes." },
  { _id:"s7",title:"Dahab",subtitle:"Bohemian Paradise",image:"https://images.unsplash.com/photo-1559827291-72ee739d0d9a?w=800&q=80",location:"Dahab, South Sinai",category:"Adventure",price:"800",rating:4.7,tags:["Diving","Relaxing","Adventure"],description:"Famous Blue Hole diving, colorful markets, and a laid-back beach atmosphere." },
  { _id:"s8",title:"Alexandria",subtitle:"The Mediterranean Queen",image:"https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&q=80",location:"Alexandria, North Coast",category:"Cultural",price:"400",rating:4.5,tags:["Mediterranean","History","Cultural"],description:"Ancient library, Roman ruins, and fresh seafood on the Mediterranean coast." },
  { _id:"s9",title:"Marsa Alam",subtitle:"Untouched Coral Paradise",image:"https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800&q=80",location:"Marsa Alam, Red Sea",category:"Beach",price:"1100",rating:4.6,tags:["Beach","Diving","Relaxing"],description:"Remote and pristine beaches with some of Egypt's best snorkeling sites." },
  { _id:"s10",title:"Ain Sokhna",subtitle:"Weekend Escape",image:"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",location:"Ain Sokhna, Suez",category:"Relaxing",price:"600",rating:4.4,tags:["Beach","Relaxing","Family"],description:"Cairo's favorite weekend getaway — calm Red Sea waters just 2 hours away." },
  { _id:"s11",title:"Nile Cruise",subtitle:"Floating Through History",image:"https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=800&q=80",location:"Luxor to Aswan",category:"Luxury",price:"2500",rating:4.9,tags:["Luxury","Nile","Historical"],description:"Sail the legendary Nile on a luxury cruise between Luxor and Aswan." },
  { _id:"s12",title:"Abu Simbel",subtitle:"Temple of Ramesses II",image:"https://images.unsplash.com/photo-1539768942893-daf53e448371?w=800&q=80",location:"Abu Simbel, Aswan",category:"Historical",price:"1800",rating:4.8,tags:["Historical","Pharaohs","Adventure"],description:"Witness the colossal rock temples carved by Ramesses II 3,200 years ago." },
];

const STYLES=[{id:"all",label:"All",emoji:"🌍"},{id:"Adventure",label:"Adventure",emoji:"🏔️"},{id:"Luxury",label:"Luxury",emoji:"✨"},{id:"Historical",label:"Historical",emoji:"🏛️"},{id:"Beach",label:"Beach",emoji:"🏖️"},{id:"Cultural",label:"Cultural",emoji:"🎭"},{id:"Relaxing",label:"Relaxing",emoji:"🧘"}];
const BUDGETS=[{id:"",label:"Any Budget",emoji:"💳"},{id:"500",label:"< 500 EGP",emoji:"💚"},{id:"1000",label:"< 1000 EGP",emoji:"💛"},{id:"2000",label:"< 2000 EGP",emoji:"🧡"},{id:"5000",label:"< 5000 EGP",emoji:"💜"}];
const CAT_COLORS={Historical:{bg:"#FEE2E2",text:"#991B1B",dot:"#EF4444"},Beach:{bg:"#CFFAFE",text:"#155E75",dot:"#06B6D4"},Luxury:{bg:"#F3E8FF",text:"#6B21A8",dot:"#A855F7"},Adventure:{bg:"#FEF9C3",text:"#713F12",dot:"#EAB308"},Cultural:{bg:"#FFE4E6",text:"#9F1239",dot:"#F43F5E"},Relaxing:{bg:"#F0FDF4",text:"#166534",dot:"#22C55E"},Hotels:{bg:"#FEF3C7",text:"#92400E",dot:"#F59E0B"},Trips:{bg:"#DCFCE7",text:"#166534",dot:"#22C55E"},Transportation:{bg:"#DBEAFE",text:"#1E40AF",dot:"#3B82F6"}};

function Stars({r=4.5}){return(<span style={{display:"inline-flex",alignItems:"center",gap:"1px"}}>{[1,2,3,4,5].map(s=>(<svg key={s} width="11" height="11" viewBox="0 0 24 24" fill={s<=Math.round(r)?"#FBBF24":"#E5E7EB"}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>))}<span style={{fontSize:"11px",color:"#9CA3AF",marginLeft:"3px"}}>{r}</span></span>);}

function Toast({msg,type,onClose}){useEffect(()=>{const t=setTimeout(onClose,3000);return()=>clearTimeout(t);},[onClose]);return(<div style={{position:"fixed",bottom:"28px",right:"24px",zIndex:9999,background:type==="success"?"#10B981":type==="error"?"#EF4444":"#6366F1",color:"#fff",padding:"12px 22px",borderRadius:"14px",fontSize:"13px",fontWeight:"700",boxShadow:"0 8px 24px rgba(0,0,0,0.18)",animation:"rFadeUp .3s ease"}}>{msg}</div>);}

function Card({item,idx,aiPick,wishlist,onWishlist,onBook}){
  const[hov,setHov]=useState(false);
  const[wHov,setWHov]=useState(false);
  const cc=CAT_COLORS[item.category]||{bg:"#F1F5F9",text:"#475569",dot:"#94A3B8"};
  const inWishlist=wishlist?.some(w=>String(w._id)===String(item._id));
  return(
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{borderRadius:"20px",overflow:"hidden",background:"#fff",boxShadow:hov?"0 20px 55px rgba(59,130,246,0.15)":"0 2px 14px rgba(0,0,0,0.06)",transform:hov?"translateY(-7px) scale(1.015)":"translateY(0) scale(1)",transition:"all 0.38s cubic-bezier(0.34,1.56,0.64,1)",animation:`rFadeUp .45s ease ${idx*0.06}s both`,display:"flex",flexDirection:"column"}}>
      <div style={{position:"relative",height:"190px",overflow:"hidden",flexShrink:0}}>
        <img src={item.image} alt={item.title} style={{width:"100%",height:"100%",objectFit:"cover",transform:hov?"scale(1.09)":"scale(1)",transition:"transform .65s ease"}} onError={e=>{e.target.src=STATIC[0].image;}}/>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.55) 0%,transparent 55%)"}}/>
        {aiPick&&<div style={{position:"absolute",top:10,left:10,background:"linear-gradient(135deg,#6366f1,#3b82f6)",color:"#fff",fontSize:"10px",fontWeight:"800",padding:"3px 9px",borderRadius:"20px",display:"flex",alignItems:"center",gap:"4px",boxShadow:"0 2px 10px rgba(99,102,241,0.4)"}}>✦ AI Pick</div>}
        <button onMouseEnter={()=>setWHov(true)} onMouseLeave={()=>setWHov(false)} onClick={e=>{e.stopPropagation();onWishlist(item);}} title={inWishlist?"Remove from Wishlist":"Add to Wishlist"} style={{position:"absolute",top:10,right:10,width:"30px",height:"30px",borderRadius:"50%",border:"none",cursor:"pointer",background:inWishlist?"rgba(239,68,68,0.9)":wHov?"rgba(239,68,68,0.75)":"rgba(255,255,255,0.85)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"13px",transition:"all .25s",boxShadow:"0 2px 8px rgba(0,0,0,0.2)",zIndex:10}}>{inWishlist?"❤️":"🤍"}</button>
        <div style={{position:"absolute",top:10,right:48,background:cc.bg,color:cc.text,fontSize:"10px",fontWeight:"700",padding:"3px 9px",borderRadius:"20px",display:"flex",alignItems:"center",gap:"4px"}}><span style={{width:"5px",height:"5px",borderRadius:"50%",background:cc.dot,display:"inline-block"}}/>{item.category}</div>
        <div style={{position:"absolute",bottom:10,left:12,right:12}}>
          <div style={{color:"#fff",fontWeight:"800",fontSize:"15px",textShadow:"0 1px 4px rgba(0,0,0,0.5)",lineHeight:1.2}}>{item.title}</div>
          {item.subtitle&&<div style={{color:"rgba(255,255,255,0.7)",fontSize:"10px",marginTop:"1px"}}>{item.subtitle}</div>}
        </div>
      </div>
      <div style={{padding:"14px 15px",flex:1,display:"flex",flexDirection:"column",gap:"7px"}}>
        <div style={{fontSize:"12px",color:"#64748B",display:"flex",alignItems:"center",gap:"3px"}}>📍 {item.location}</div>
        {item.description&&<p style={{margin:0,fontSize:"12px",color:"#64748B",lineHeight:1.55,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{item.description}</p>}
        {item.tags?.length>0&&<div style={{display:"flex",gap:"5px",flexWrap:"wrap"}}>{item.tags.slice(0,3).map(t=>(<span key={t} style={{fontSize:"10px",fontWeight:"600",padding:"2px 8px",borderRadius:"20px",background:"#F0F9FF",color:"#0369A1"}}>{t}</span>))}</div>}
        <Stars r={item.rating||4.5}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:"10px",borderTop:"1px solid #F1F5F9",marginTop:"auto"}}>
          <div><span style={{fontSize:"17px",fontWeight:"800",color:"#0F172A"}}>{item.price}</span><span style={{fontSize:"10px",color:"#94A3B8"}}> EGP/person</span></div>
          <button onClick={()=>onBook(item)} style={{background:hov?"linear-gradient(135deg,#4f46e5,#2563eb)":"linear-gradient(135deg,#6366f1,#3b82f6)",color:"#fff",border:"none",borderRadius:"11px",padding:"7px 13px",fontSize:"11px",fontWeight:"700",boxShadow:"0 3px 10px rgba(99,102,241,0.28)",transition:"all .3s",cursor:"pointer"}}>Book Now →</button>
        </div>
      </div>
    </div>
  );
}

function Skeleton(){return(<div style={{borderRadius:"20px",overflow:"hidden",background:"#fff",boxShadow:"0 2px 12px rgba(0,0,0,0.05)"}}><div style={{height:"190px",background:"linear-gradient(90deg,#f0f4f8 25%,#e2e8f0 50%,#f0f4f8 75%)",backgroundSize:"200% 100%",animation:"rShimmer 1.4s infinite"}}/><div style={{padding:"14px 15px",display:"flex",flexDirection:"column",gap:"9px"}}>{[75,55,85,45].map((w,i)=>(<div key={i} style={{height:i===0?"14px":"10px",width:`${w}%`,borderRadius:"8px",background:"linear-gradient(90deg,#f0f4f8 25%,#e2e8f0 50%,#f0f4f8 75%)",backgroundSize:"200% 100%",animation:"rShimmer 1.4s infinite"}}/>))}</div></div>);}

function Section({emoji,title,sub,items,loading,aiPick,wishlist,onWishlist,onBook}){
  return(
    <div style={{marginBottom:"44px"}}>
      <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"18px"}}>
        <span style={{fontSize:"26px"}}>{emoji}</span>
        <div>
          <h3 style={{margin:0,fontSize:"19px",fontWeight:"800",color:"#0F172A",display:"flex",alignItems:"center",gap:"8px"}}>{title}<span style={{fontSize:"11px",fontWeight:"700",color:"#6366F1",background:"#EEF2FF",padding:"2px 9px",borderRadius:"20px"}}>{items.length} picks</span></h3>
          <p style={{margin:"2px 0 0",fontSize:"12px",color:"#64748B"}}>{sub}</p>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(255px,1fr))",gap:"18px"}}>
        {loading?[1,2,3].map(i=><Skeleton key={i}/>):items.length===0?(<div style={{gridColumn:"1/-1",textAlign:"center",padding:"40px",color:"#94A3B8",fontSize:"14px",background:"#FAFAFA",borderRadius:"16px",border:"2px dashed #E2E8F0"}}>No destinations match your current filter. Try a different style or budget. 🔍</div>):items.map((item,idx)=>(<Card key={item._id+emoji} item={item} idx={idx} aiPick={aiPick} wishlist={wishlist} onWishlist={onWishlist} onBook={onBook}/>))}
      </div>
    </div>
  );
}

export default function Recommendations(){
  const{user,setUser,isLogin}=useContext(UserContext);
  const navigate=useNavigate();
  const[recs,setRecs]=useState({recommended:[],trending:[],popular:[]});
  const[loading,setLoading]=useState(false);
  const[style,setStyle]=useState("all");
  const[budget,setBudget]=useState("");
  const[aiMsg,setAiMsg]=useState("");
  const[typed,setTyped]=useState(false);
  const[toast,setToast]=useState(null);
  const timer=useRef(null);

  const name=user?.name?.split(" ")[0]||"Explorer";
  const wishlist=user?.wishlist||[];

  useEffect(()=>{
    const msg=`Hi ${name}! Select your travel style and budget — our AI will find the perfect Egyptian destination for you ✨`;
    setTyped(false);setAiMsg("");let i=0;
    clearInterval(timer.current);
    timer.current=setInterval(()=>{i++;setAiMsg(msg.slice(0,i));if(i>=msg.length){clearInterval(timer.current);setTyped(true);}},22);
    return()=>clearInterval(timer.current);
  },[name]);

  const fetchRecs=useCallback(async()=>{
    if(!isLogin||user?.role!=="user")return;
    setLoading(true);
    try{
      const token=localStorage.getItem("token");
      const res=await http.client.post("/recommend",{travelStyle:style,budget},{headers:{Authorization:`Bearer ${token}`}});
      setRecs({recommended:res.data?.recommended||[],trending:res.data?.trending||[],popular:res.data?.popular||[]});
    }catch{setRecs({recommended:[],trending:[],popular:[]});}
    finally{setLoading(false);}
  },[isLogin,user?.role,style,budget]);

  useEffect(()=>{fetchRecs();},[fetchRecs]);

  if(!isLogin||user?.role!=="user")return null;

  const budgetNum=budget?Number(budget):Infinity;

  // ── Real filtering by style AND budget ──────────────────────────────────────
  const filterItems=(arr)=>arr.filter(item=>{
    const matchStyle=style==="all"?true:item.category?.toLowerCase()===style.toLowerCase()||item.tags?.some(t=>t.toLowerCase()===style.toLowerCase());
    const matchBudget=Number(item.price)<=budgetNum;
    return matchStyle&&matchBudget;
  });

  const merge=(dbArr,n)=>{
    const filteredDb=filterItems(dbArr);
    if(filteredDb.length>=n)return{items:filteredDb.slice(0,n),ai:true};
    const used=new Set(filteredDb.map(d=>d.title));
    const fill=filterItems(STATIC).filter(s=>!used.has(s.title));
    return{items:[...filteredDb,...fill].slice(0,n),ai:filteredDb.length>0};
  };

  const rec=merge(recs.recommended,6);
  const trend=merge(recs.trending,4);
  const pop=merge(recs.popular,4);

  // ── Wishlist handler ─────────────────────────────────────────────────────────
  const handleWishlist=async(item)=>{
    const token=localStorage.getItem("token");
    const inList=wishlist.some(w=>String(w._id)===String(item._id));
    try{
      if(inList){
        // Remove
        if(String(item._id).startsWith("s")){
          const updated={...user,wishlist:wishlist.filter(w=>String(w._id)!==String(item._id))};
          localStorage.setItem("user",JSON.stringify(updated));
          setUser(updated);
        }else{
          const res=await http.client.post(`/user/removeItemFromwishlist/${item._id}`,"",{headers:{Authorization:`Bearer ${token}`}});
          if(res.data?.data){setUser(res.data.data);localStorage.setItem("user",JSON.stringify(res.data.data));}
        }
        setToast({msg:`❌ Removed ${item.title} from wishlist`,type:"error"});
      }else{
        // Add
        if(String(item._id).startsWith("s")){
          const updated={...user,wishlist:[...wishlist,item]};
          localStorage.setItem("user",JSON.stringify(updated));
          setUser(updated);
        }else{
          const res=await http.client.post(`/user/wishList/${item._id}`,"",{headers:{Authorization:`Bearer ${token}`}});
          if(res.data?.data){setUser(res.data.data);localStorage.setItem("user",JSON.stringify(res.data.data));}
        }
        setToast({msg:`❤️ Added ${item.title} to wishlist!`,type:"success"});
      }
    }catch{setToast({msg:"Failed to update wishlist",type:"error"});}
  };

  const handleBook=(item)=>{
    localStorage.setItem("rec_booking",JSON.stringify(item));
    navigate("/RecBooking");
  };

  return(
    <>
      <style>{`@keyframes rFadeUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}@keyframes rShimmer{0%{background-position:-200% center}100%{background-position:200% center}}@keyframes rFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@keyframes rPulse{0%,100%{opacity:1}50%{opacity:.35}}@keyframes rGrad{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}.rpill:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(99,102,241,.2)!important}.bpill:hover{transform:translateY(-2px)}`}</style>
      {toast&&<Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

      <div style={{padding:"32px 20px 44px",maxWidth:"1100px",margin:"0 auto",fontFamily:"'Segoe UI',system-ui,sans-serif"}}>

        {/* Hero */}
        <div style={{borderRadius:"28px",padding:"36px 32px",marginBottom:"30px",background:"linear-gradient(135deg,#0f172a 0%,#1e3a8a 50%,#0f172a 100%)",backgroundSize:"200% 200%",animation:"rGrad 7s ease infinite",position:"relative",overflow:"hidden"}}>
          {[{w:210,h:210,t:-55,r:-55,c:"rgba(99,102,241,.22)"},{w:130,h:130,b:-35,l:"38%",c:"rgba(59,130,246,.17)"},{w:80,h:80,t:"42%",l:-22,c:"rgba(139,92,246,.18)"}].map((c,i)=>(<div key={i} style={{position:"absolute",width:c.w,height:c.h,borderRadius:"50%",background:`radial-gradient(circle,${c.c},transparent)`,top:c.t,bottom:c.b,left:c.l,right:c.r,animation:`rFloat ${4+i}s ease-in-out ${i*.9}s infinite`}}/>))}
          <div style={{position:"relative",zIndex:1}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:"7px",background:"rgba(99,102,241,.18)",border:"1px solid rgba(99,102,241,.35)",borderRadius:"30px",padding:"5px 16px",marginBottom:"16px"}}><span style={{width:"7px",height:"7px",borderRadius:"50%",background:"#818CF8",display:"inline-block",animation:"rPulse 1.4s ease infinite"}}/><span style={{color:"#A5B4FC",fontSize:"11px",fontWeight:"800",letterSpacing:"1.2px"}}>AI-POWERED TRAVEL RECOMMENDATIONS</span></div>
            <h2 style={{margin:"0 0 10px",fontWeight:"900",lineHeight:1.15,fontSize:"clamp(22px,4vw,32px)",background:"linear-gradient(135deg,#fff 30%,#93C5FD)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Discover Your Perfect Egypt ✨</h2>
            <p style={{color:"#94A3B8",fontSize:"14px",lineHeight:1.65,maxWidth:"560px",minHeight:"44px",margin:"0 0 22px"}}>{aiMsg}{!typed&&<span style={{display:"inline-block",width:"2px",height:"13px",background:"#6366F1",marginLeft:"2px",verticalAlign:"middle",animation:"rPulse .75s ease infinite"}}/>}</p>
            <div style={{display:"flex",gap:"24px",flexWrap:"wrap"}}>
              {[{e:"🏛️",v:"12+",l:"Destinations"},{e:"⭐",v:"4.8",l:"Avg Rating"},{e:"🎯",v:style==="all"?"All":style,l:"Your Style"},{e:"💳",v:budget?`${budget} EGP`:"Any",l:"Budget"},{e:"❤️",v:wishlist.length,l:"Wishlist"},{e:"🤖",v:"AI",l:"Powered"}].map(s=>(<div key={s.l} style={{textAlign:"center"}}><div style={{fontSize:"17px"}}>{s.e}</div><div style={{color:"#F1F5F9",fontSize:"15px",fontWeight:"800",lineHeight:1.2}}>{s.v}</div><div style={{color:"#475569",fontSize:"9px",fontWeight:"700",letterSpacing:".5px",marginTop:"1px"}}>{s.l}</div></div>))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div style={{background:"#fff",borderRadius:"20px",padding:"20px 22px",boxShadow:"0 2px 16px rgba(0,0,0,0.05)",marginBottom:"28px",border:"1px solid #F1F5F9"}}>
          <p style={{margin:"0 0 10px",fontSize:"11px",fontWeight:"800",color:"#64748B",letterSpacing:".8px"}}>✈️ TRAVEL STYLE</p>
          <div style={{display:"flex",gap:"8px",flexWrap:"wrap",marginBottom:"18px"}}>
            {STYLES.map(s=>(<button key={s.id} className="rpill" onClick={()=>setStyle(s.id)} style={{padding:"8px 15px",borderRadius:"30px",border:"2px solid",borderColor:style===s.id?"#6366F1":"#E2E8F0",background:style===s.id?"#EEF2FF":"#FAFAFA",color:style===s.id?"#4F46E5":"#64748B",cursor:"pointer",fontSize:"12px",fontWeight:"700",transition:"all .25s ease",display:"flex",alignItems:"center",gap:"5px"}}>{s.emoji} {s.label}</button>))}
          </div>
          <p style={{margin:"0 0 10px",fontSize:"11px",fontWeight:"800",color:"#64748B",letterSpacing:".8px"}}>💳 BUDGET (EGP/PERSON)</p>
          <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
            {BUDGETS.map(b=>(<button key={b.id} className="bpill" onClick={()=>setBudget(b.id)} style={{padding:"7px 14px",borderRadius:"20px",border:"1.5px solid",borderColor:budget===b.id?"#10B981":"#E2E8F0",background:budget===b.id?"#ECFDF5":"#FAFAFA",color:budget===b.id?"#065F46":"#64748B",cursor:"pointer",fontSize:"12px",fontWeight:"700",transition:"all .25s ease",display:"flex",alignItems:"center",gap:"5px"}}>{b.emoji} {b.label}</button>))}
          </div>
        </div>

        {/* AI Banner */}
        <div style={{background:"linear-gradient(135deg,#EEF2FF,#F0F9FF)",border:"1px solid #C7D2FE",borderRadius:"16px",padding:"14px 20px",marginBottom:"28px",display:"flex",alignItems:"center",gap:"12px"}}>
          <div style={{fontSize:"24px",animation:"rFloat 3s ease-in-out infinite"}}>🤖</div>
          <p style={{margin:0,fontSize:"13px",color:"#3730A3",fontWeight:"600",lineHeight:1.5}}>
            <strong>Journavo AI says:</strong> {style!=="all"?`"Showing ${style} destinations${budget?` under ${budget} EGP`:""} — click 🤍 to wishlist, or Book Now to reserve your trip!"`:
            `"Showing all destinations${budget?` under ${budget} EGP`:""} — use the filters above to narrow your search, then click Book Now!"`}
          </p>
        </div>

        {/* Sections */}
        <Section emoji="⭐" title="Recommended For You" sub={rec.ai?"AI-curated picks matching your style & budget":"Top-rated destinations for your preferences"} items={rec.items} loading={loading} aiPick={rec.ai} wishlist={wishlist} onWishlist={handleWishlist} onBook={handleBook}/>
        <Section emoji="🔥" title="Trending Destinations" sub="What travelers are booking most right now" items={trend.items} loading={loading} aiPick={trend.ai} wishlist={wishlist} onWishlist={handleWishlist} onBook={handleBook}/>
        <Section emoji="📈" title="Popular This Week" sub="Best-reviewed experiences travelers can't stop talking about" items={pop.items} loading={loading} aiPick={pop.ai} wishlist={wishlist} onWishlist={handleWishlist} onBook={handleBook}/>

        {/* CTA */}
        <div style={{borderRadius:"22px",padding:"26px 30px",background:"linear-gradient(135deg,#EFF6FF,#F0FDF4)",border:"1px solid #DBEAFE",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"14px"}}>
          <div><h3 style={{margin:0,fontSize:"16px",fontWeight:"800",color:"#0F172A"}}>🤖 Want more personalized picks?</h3><p style={{margin:"4px 0 0",fontSize:"12px",color:"#64748B"}}>Change your travel style or budget to see different AI recommendations.</p></div>
          <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
            <button onClick={fetchRecs} style={{background:"#fff",border:"2px solid #E2E8F0",borderRadius:"13px",padding:"9px 18px",fontSize:"12px",fontWeight:"700",color:"#475569",cursor:"pointer"}}>↻ Refresh AI</button>
            <button onClick={()=>navigate("/Wishlist")} style={{background:"linear-gradient(135deg,#EF4444,#F97316)",color:"#fff",border:"none",borderRadius:"13px",padding:"9px 20px",fontSize:"12px",fontWeight:"700",boxShadow:"0 4px 14px rgba(239,68,68,.3)",cursor:"pointer"}}>❤️ My Wishlist ({wishlist.length})</button>
            <a href="/Trips" style={{background:"linear-gradient(135deg,#6366F1,#3B82F6)",color:"#fff",textDecoration:"none",borderRadius:"13px",padding:"9px 20px",fontSize:"12px",fontWeight:"700",boxShadow:"0 4px 14px rgba(99,102,241,.3)"}}>Explore All Trips →</a>
          </div>
        </div>
      </div>
    </>
  );
}
