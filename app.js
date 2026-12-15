import { defaultContent } from "./content.js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase.js";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
let supabase = null;
if (configured) {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
let content = structuredClone(defaultContent);
if (supabase) {
  const { data } = await supabase.from("portfolio_content").select("content").eq("id", 1).maybeSingle();
  if (data?.content) content = { ...content, ...data.content };
}
const byId = id => document.getElementById(id);
const setText = (id, value) => { if (byId(id)) byId(id).textContent = value || ""; };
function render() {
  setText("role",content.role); setText("heroName",content.fullName + ".");
  setText("tagline",content.tagline); setText("aboutText",content.about);
  setText("preferredName",content.preferredName); setText("department",content.department);
  setText("university",content.university); setText("batch",content.batch);
  setText("contactText",content.contactText);
  const cv=byId("cvLink"); cv.href=content.cvUrl || "#"; cv.style.display=content.cvUrl?"inline-flex":"none";
  const email=byId("emailLink"); email.href=content.email?"mailto:"+content.email:"#";
  const img=byId("profileImage"), placeholder=byId("portraitPlaceholder");
  if(content.profileImage){img.src=content.profileImage;img.hidden=false;placeholder.hidden=true;}
  renderList("educationList",content.education,(x)=>`<article class="timeline-item"><span class="timeline-mark"></span><div><p class="timeline-date">${esc(x.date)}</p><h3>${esc(x.title)}</h3><p>${esc(x.detail)}</p></div></article>`);
  renderList("skillsList",content.skills,(x,i)=>`<div class="skill-card"><span>${String(i+1).padStart(2,"0")}</span><h3>${esc(x.title)}</h3><p>${esc(x.detail)}</p></div>`);
  const projects=content.projects||[];
  byId("projectsList").innerHTML=projects.length?projects.map((x,i)=>`<article class="project-card"><span class="project-number">${String(i+1).padStart(2,"0")}</span><div><p class="project-type">${esc(x.type||"PROJECT")}</p><h3>${esc(x.title)}</h3><p>${esc(x.detail)}</p>${x.link?`<p><a href="${esc(x.link)}" target="_blank" rel="noopener">View project ↗</a></p>`:""}</div></article>`).join(""):`<article class="project-card project-empty"><span class="project-number">01</span><div><p class="project-type">PORTFOLIO</p><h3>Projects coming soon</h3><p>Add your academic projects, assignments and activities from the admin editor.</p></div></article>`;
}
function renderList(id,arr,template){byId(id).innerHTML=(arr||[]).map(template).join("");}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
// LOAD MY INTERESTS
async function loadInterests() {
  const container = byId("interestsList");

  if (!container || !supabase) return;

  const { data, error } = await supabase
    .from("interest_categories")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    container.textContent = "Unable to load interests.";
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = "<p>No interests added yet.</p>";
    return;
  }

  container.innerHTML = data.map(category => `
    <a class="interest-card" href="interest.html?id=${category.id}">
      <img src="${esc(category.image_url || "")}" alt="${esc(category.title)}">
      <div>
        <h3>${esc(category.title)}</h3>
        <p>${esc(category.description || "")}</p>
        <span>Explore More →</span>
      </div>
    </a>
  `).join("");
}

loadInterests();
render();
byId("menuToggle").addEventListener("click",()=>byId("nav").classList.toggle("open"));
document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>byId("nav").classList.remove("open")));
