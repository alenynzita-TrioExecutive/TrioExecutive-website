// hasPhoto:true vehicles use a real photo; the rest still show the "coming soon" placeholder
// (same swap-in pattern: drop an image at the noted path and add hasPhoto:true).
const CAMERA_ICON = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h1.5l1-1.5h9l1 1.5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z"/><circle cx="12" cy="13" r="4"/></svg>`;

const fleet = [
  {slug:'executive-sedan', name:'Executive Sedan', cap:'Airport transfers, executive meetings &amp; business travel', examples:'Mercedes-Benz E-Class, BMW 5 Series, Audi A6, Cadillac CT5', hasPhoto:true},
  {slug:'luxury-sedan', name:'Luxury Sedan', cap:'Diplomats, executives &amp; VIP transportation', examples:'Mercedes-Benz S-Class, BMW 7 Series, Audi A8, Genesis G90', hasPhoto:true},
  {slug:'premium-suv', name:'Premium SUV', cap:'Families, airport transfers &amp; small groups', examples:'Chevrolet Suburban, GMC Yukon XL, Ford Expedition Max, Lincoln Navigator', hasPhoto:true},
  {slug:'executive-suv', name:'Executive SUV', cap:'Diplomatic delegations, executives &amp; VIP clients', examples:'Cadillac Escalade, Lincoln Navigator L, Mercedes-Benz GLS, BMW X7', hasPhoto:true},
  {slug:'mercedes-sprinter', name:'Mercedes Sprinter Van', cap:'Embassy delegations, executive teams &amp; conferences · Seats 10–14', examples:'Mercedes-Benz Sprinter', hasPhoto:true},
  {slug:'executive-shuttle', name:'Executive Shuttle', cap:'Corporate events, conferences &amp; embassy functions', examples:'Group transportation, capacity varies by event', hasPhoto:true}
];

const fleetGrid = document.getElementById('fleetGrid');
fleetGrid.innerHTML = fleet.map(v=>`
  <div class="fleet-card reveal">
    <div class="fleet-img">
      <div class="photo-frame" data-photo-slot="assets/images/fleet/${v.slug}.jpg">
        ${v.hasPhoto
          ? `<img src="assets/images/fleet/${v.slug}.webp" alt="TRIO Executive ${v.name}" loading="lazy">`
          : `${CAMERA_ICON}<span>${v.name}<br>Professional photography coming soon</span>`}
      </div>
    </div>
    <div class="fleet-body">
      <h3>${v.name}</h3>
      <div class="cap">${v.cap}</div>
      <p class="fleet-examples"><strong>Representative vehicles include:</strong> ${v.examples}</p>
    </div>
  </div>
`).join('');
observeReveals();
