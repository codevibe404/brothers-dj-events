(() => {
  const cfg = window.DJ_CONFIG || {};
  const configured = cfg.SUPABASE_URL?.includes("supabase.co") && !cfg.SUPABASE_URL.includes("YOUR-PROJECT") && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes("YOUR_");
  const db = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const fallbackSetups = [
    {id:"sample-1",name:"Essential DJ Setup",category:"dj",description:"A clean, powerful setup for intimate celebrations and house parties.",price:0,price_label:"Get a quote",image_url:"https://images.unsplash.com/photo-1571266028243-d220c9c3b4c8?auto=format&fit=crop&w=1000&q=85"},
    {id:"sample-2",name:"Wedding Signature Setup",category:"stage",description:"A premium DJ experience with a statement stage and immersive sound.",price:0,price_label:"Get a quote",image_url:"https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85"},
    {id:"sample-3",name:"Lighting Experience",category:"lighting",description:"Dynamic lighting that transforms the room and elevates the dance floor.",price:0,price_label:"Get a quote",image_url:"https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1000&q=85"}
  ];
  const fallbackEvents = ["Wedding","Reception","Birthday Party","Kitty Party","Engagement","Anniversary","Corporate Event","College / School Event","Private Party","Other Function"].map((name,i)=>({id:"e"+i,name}));
  let setups = fallbackSetups, events = fallbackEvents, settings = {business_name:"BROTHERS EVENT",instagram_url:"",contact_phone:"",whatsapp_number:""};
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function setupCard(s){return `<article class="setup-card"><div class="setup-image"><img src="${esc(s.image_url || fallbackSetups[0].image_url)}" alt="${esc(s.name)}" loading="lazy"><span class="card-number">DJ / ${String(setups.indexOf(s)+1).padStart(2,"0")}</span><span class="card-arrow">↗</span></div><div class="setup-info"><div class="setup-type">${esc(s.category || "DJ SETUP")}</div><h3>${esc(s.name)}</h3><p>${esc(s.description || "")}</p><div class="setup-bottom"><strong>${s.price && Number(s.price)>0 ? "₹"+Number(s.price).toLocaleString("en-IN") : esc(s.price_label || "Get a quote")}</strong><a href="#booking" data-setup="${esc(s.id)}">ENQUIRE ↗</a></div></div></article>`}
  function renderSetups(filter="all"){const list=filter==="all"?setups:setups.filter(s=>s.category===filter);$("#setupGrid").innerHTML=list.length?list.map(setupCard).join(""):'<div class="empty-state">No setups in this category yet. Check back soon.</div>';document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===filter));}
  function renderEvents(){
    $("#eventGrid").innerHTML=events.map((e,i)=>`<a class="event-item" href="#booking" data-event="${esc(e.name)}"><span>${String(i+1).padStart(2,"0")}</span><strong>${esc(e.name)}</strong><b>↗</b></a>`).join("");
    $("#eventChoices").innerHTML=events.map((e,i)=>`<label class="choice-option"><input type="checkbox" name="event_choice" value="${esc(e.name)}"><span>${esc(e.name)}</span></label>`).join("");
  }
  function renderSetupChoices(){
    $("#setupChoices").innerHTML=setups.map((s,i)=>`<label class="choice-option"><input type="checkbox" name="setup_choice" value="${esc(s.id)}"><span>${esc(s.name)}${s.price>0?" — ₹"+Number(s.price).toLocaleString("en-IN"):""}</span></label>`).join("");
  }
  function selectedValues(name){return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(input=>input.value);}

  async function loadData(){
    if(db){try{const [a,b,c]=await Promise.all([db.from("setups").select("*").eq("active",true).order("sort_order"),db.from("event_categories").select("*").eq("active",true).order("sort_order"),db.from("site_settings").select("*").eq("id",1).maybeSingle()]);if(!a.error&&a.data?.length)setups=a.data;if(!b.error&&b.data?.length)events=b.data;if(!c.error&&c.data)settings=c.data;}catch(e){console.warn(e)}}
    renderSetups();renderEvents();renderSetupChoices();
    if(settings.instagram_url){$("#instagramLink").href=settings.instagram_url;$("#footerInstagram").href=settings.instagram_url;}else{$("#instagramLink").style.display="none";}
    $("#contactPhone").textContent=settings.contact_phone||"Contact us through the booking form"; 
    const gallery=$("#galleryGrid");
    if(db){const {data,error}=await db.from("gallery").select("*").eq("active",true).order("sort_order");if(!error&&data?.length){gallery.innerHTML=data.slice(0,8).map((g,i)=>`<div class="gallery-item ${i===0?"tall":""}"><img src="${esc(g.image_url)}" alt="${esc(g.caption||"DJ event")}"><span>${esc(g.caption||"THE EXPERIENCE")}</span></div>`).join("");return;}}
    gallery.innerHTML=fallbackSetups.map((s,i)=>`<div class="gallery-item ${i===0?"tall":""}"><img src="${s.image_url}" alt="DJ event"><span>THE EXPERIENCE</span></div>`).join("");
  }
  $("#setupFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b)renderSetups(b.dataset.filter)});
  document.addEventListener("click",e=>{
    const s=e.target.closest("[data-setup]");
    if(s){e.preventDefault();const box=[...document.querySelectorAll('input[name="setup_choice"]')].find(x=>x.value===s.dataset.setup);if(box)box.checked=!box.checked;$("#booking").scrollIntoView({behavior:"smooth"});}
    const ev=e.target.closest("[data-event]");
    if(ev){e.preventDefault();const box=[...document.querySelectorAll('input[name="event_choice"]')].find(x=>x.value===ev.dataset.event);if(box)box.checked=!box.checked;$("#booking").scrollIntoView({behavior:"smooth"});}
  });
  $("#bookingForm").addEventListener("submit",async e=>{
    e.preventDefault();const form=e.currentTarget, data=Object.fromEntries(new FormData(form).entries()), status=$("#formStatus");const btn=form.querySelector("button[type=submit]");btn.disabled=true;btn.textContent="SENDING REQUEST…";status.textContent="";
  const chosenEvents = selectedValues("event_choice");
const chosenSetupIds = selectedValues("setup_choice");

const chosenSetups = setups.filter(s =>
  chosenSetupIds.includes(String(s.id))
);

// Important: these are form controls, not database columns
delete data.event_choice;
delete data.setup_choice;

if (!chosenEvents.length) {
  status.textContent = "Please select at least one event type.";
  status.className = "form-status error";
  return;
}

data.event_type = chosenEvents.join(", ");
data.setup_id = chosenSetupIds[0] || null;

const selectedSetupNames = chosenSetups.map(s => s.name);
const userNotes = data.message || "None";

data.message =
  `Selected services: ${selectedSetupNames.length
    ? selectedSetupNames.join(", ")
    : "Not selected"}\nCustomer notes: ${userNotes}`;

data.status = "pending";
data.id = crypto.randomUUID();
    if(!db){status.textContent="Website database is not connected yet. Add your Supabase details in js/config.js, then try again.";status.className="form-status error";btn.disabled=false;btn.innerHTML='SEND BOOKING REQUEST <span>↗</span>';return;}
    try{
      const {error}=await db.from("bookings").insert([data]);if(error)throw error;
      status.textContent="Your booking request has been submitted. We will contact you shortly.";status.className="form-status success";form.reset();
      const setupName=selectedSetupNames.length?selectedSetupNames.join(", "):"Not selected";
      const msg=`New DJ booking request%0AName: ${encodeURIComponent(data.customer_name)}%0APhone: ${encodeURIComponent(data.phone)}%0AEvent: ${encodeURIComponent(data.event_type)}%0ADate: ${encodeURIComponent(data.event_date)}%0ALocation: ${encodeURIComponent(data.location)}%0ASelected services: ${encodeURIComponent(setupName)}%0ADetails: ${encodeURIComponent(userNotes)}`;
      if(settings.whatsapp_number){const url=`https://wa.me/${settings.whatsapp_number.replace(/\D/g,"")}?text=${msg}`;const w=window.open(url,"_blank","noopener");if(!w)status.textContent+=" Open WhatsApp from your device to send the admin notification.";}
      if(cfg.WHATSAPP_FUNCTION_ENABLED){db.functions.invoke("notify-whatsapp",{body:{booking_id:data.id}}).catch(console.warn);}
    }catch(err){console.error(err);status.textContent=err.message||"Something went wrong. Please try again or contact us.";status.className="form-status error";}
    finally{btn.disabled=false;btn.innerHTML='SEND BOOKING REQUEST <span>↗</span>';}
  });
  $("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
  document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
  const dateInput=document.querySelector('input[name="event_date"]');dateInput.min=new Date().toISOString().split("T")[0];$("#year").textContent=new Date().getFullYear();
  loadData();
})();