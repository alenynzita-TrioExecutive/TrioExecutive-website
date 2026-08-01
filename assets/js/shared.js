const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Netflix-style intro splash
const introEl = document.getElementById('introSplash');
if(reduceMotion){ introEl.classList.add('skip'); }
else{ setTimeout(()=>{ introEl.style.display='none'; }, 2700); }

// Header: transparent over hero, solid on scroll (Netflix nav behavior)
const headerEl = document.querySelector('.site-header');
function updateHeader(){ headerEl.classList.toggle('header-compact', window.scrollY > 60); }
updateHeader();
window.addEventListener('scroll', updateHeader, {passive:true});

// Scroll reveal (Netflix-style content fade/slide-in)
const revealObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:.15, rootMargin:'0px 0px -40px 0px'});

function observeReveals(){
  document.querySelectorAll('.reveal:not(.in-view)').forEach(el=>revealObserver.observe(el));
}
observeReveals();

// Lightweight name lists for nav dropdowns (kept in sync with services.js / fleet.js data)
const SERVICE_CATEGORIES = [
  {name:'Executive Chauffeur', anchor:'executive-chauffeur'},
  {name:'Executive, Embassy & VIP Transportation', anchor:'executive-embassy-vip'},
  {name:'Special Requests', anchor:'special-requests'}
];
const FLEET_NAMES = ['Executive Sedan','Luxury Sedan','Premium SUV','Executive SUV','Mercedes Sprinter Van','Executive Shuttle'];

const servicesDropdown = document.getElementById('servicesDropdown');
const servicesMobSub = document.getElementById('servicesMobSub');
const servicesLinksHtml = SERVICE_CATEGORIES.map(c=>`<a href="services.html#${c.anchor}">${c.name}</a>`).join('');
if(servicesDropdown) servicesDropdown.innerHTML = servicesLinksHtml;
if(servicesMobSub) servicesMobSub.innerHTML = servicesLinksHtml;

const fleetDropdown = document.getElementById('fleetDropdown');
const fleetMobSub = document.getElementById('fleetMobSub');
const fleetLinksHtml = FLEET_NAMES.map(name=>`<a href="fleet.html">${name}</a>`).join('');
if(fleetDropdown) fleetDropdown.innerHTML = fleetLinksHtml;
if(fleetMobSub) fleetMobSub.innerHTML = fleetLinksHtml;

// Mobile accordion submenus
document.querySelectorAll('.mob-toggle').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const sub = btn.closest('.mob-item').querySelector('.mob-sub');
    const isOpen = sub.classList.contains('open');
    document.querySelectorAll('.mob-sub.open').forEach(s=>s.classList.remove('open'));
    document.querySelectorAll('.mob-toggle.open').forEach(b=>b.classList.remove('open'));
    if(!isOpen){ sub.classList.add('open'); btn.classList.add('open'); }
  });
});

const burger = document.getElementById('burgerBtn');
const panel = document.getElementById('mobilePanel');
burger.addEventListener('click', ()=>{ panel.classList.toggle('open'); burger.classList.toggle('open'); });
panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{ panel.classList.remove('open'); burger.classList.remove('open'); }));

// Highlight the current page in the desktop nav
(function highlightActiveNav(){
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item[data-page]').forEach(item=>{
    if(item.getAttribute('data-page') === current) item.classList.add('active');
  });
})();

// Shared utilities used by page-specific forms (booking.js, inquire.js)
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._tm);
  showToast._tm = setTimeout(()=>t.classList.remove('show'), 3200);
}

function validateField(id, valid){
  const wrap = document.getElementById('f-'+id);
  wrap.classList.toggle('invalid', !valid);
  return valid;
}
