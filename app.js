const DATA_PREFIX = 'ndri_'
function qs(s){return document.querySelector(s)}

async function loadJSON(name){ try{ const r = await fetch(`data/${name}.json`); if(!r.ok) return []; return await r.json() }catch(e){return []} }
function getLocal(name){ return JSON.parse(localStorage.getItem(DATA_PREFIX+name) || '[]') }
function saveLocal(name, arr){ localStorage.setItem(DATA_PREFIX+name, JSON.stringify(arr)) }

async function apiGet(name){ const remote = await loadJSON(name); const local = getLocal(name); // local entries are newer
  return [...local, ...remote]
}

function qsAll(s){return document.querySelectorAll(s)}

// Map handling
let map = null;
let modalStack = [];
let lastSearchResults = [];

function showMap() {
  // build map modal content so Close Map uses closeMap()
  const html = `
    <div class="modal-header">
      <h3><i class="fas fa-map-marker-alt"></i> Ndirande Map</h3>
      <div class="modal-actions">
        <button class="btn icon" onclick="closeMap()"><i class="fas fa-times"></i></button>
      </div>
    </div>
    <div id="mapContainer"><div id="map" style="height: 400px; width: 100%; border-radius: 8px; margin: 12px 0"></div></div>
  `;
  openModal(html);
  if (!map) {
    // Ndirande, Blantyre coordinates
    const lat = -15.7861;
    const lon = 35.0292;
    map = L.map('map').setView([lat, lon], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    L.marker([lat, lon])
      .addTo(map)
      .bindPopup('Ndirande')
      .openPopup();
  }
  setTimeout(() => map.invalidateSize(), 100);
}

async function init(){
  qs('#searchBtn').addEventListener('click', onSearch)
  qs('#searchInput').addEventListener('keydown', e=>{if(e.key==='Enter') onSearch()})
  document.querySelectorAll('.card').forEach(c=>c.addEventListener('click',()=>{const t=c.dataset.target;location.hash=t}))
  // open side menu button
  qs('#openMenuBtn').addEventListener('click', openSideMenu)
  qs('#closeMenuBtn').addEventListener('click', closeSideMenu)
  // close side menu when a link is clicked
  qsAll('.side-nav a').forEach(a=>a.addEventListener('click', ()=> closeSideMenu()))
  // click outside content to close side menu
  const side = qs('#sideMenu'); if(side) side.addEventListener('click', (e)=>{ if(e.target && e.target.id==='sideMenu') closeSideMenu() })
  qs('#openLostForm').addEventListener('click', openLostModal)

  // initialize homepage slider (if present)
  try{ initSlider(); }catch(e){ /* slider not present on page */ }

  await Promise.all([
    renderMarkets(), 
    renderServices(), 
    renderBusinesses(), 
    renderHouses(), 
    renderEvents(), 
    renderLostFound(), 
    renderYouth(), 
    renderHospital(), 
    renderRadio(),
    renderPoliceAnnouncements(),
    renderSchools()
  ])
}

async function renderMarkets(){ const res = await apiGet('markets'); const el = qs('#marketsList'); el.innerHTML=''; res.forEach(m=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(m.name)}</h3><p>${escapeHtml(m.category||'')}</p><p class="muted">${escapeHtml(m.location||'')}</p>`;el.appendChild(div)}) }
async function renderServices(){ const res = await apiGet('services'); const el = qs('#servicesList'); el.innerHTML=''; res.forEach(s=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(s.name)}</h3><p>${escapeHtml(s.type||'')}</p><p class="muted">Contact: ${escapeHtml(s.contact||'')}</p><button class="btn" onclick='bookService(${JSON.stringify({name:s.name,type:s.type,contact:s.contact})})'>Book</button>`;el.appendChild(div)}) }
async function renderBusinesses(){ const res = await apiGet('businesses'); const el = qs('#businessList'); el.innerHTML=''; res.forEach(b=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(b.name)}</h3><p>${escapeHtml(b.category)}</p><p class="muted">Pay via Mpamba / Airtel Money: ${escapeHtml(b.mobile||'')}</p>`;el.appendChild(div)}) }
async function renderHouses(){ const res = await apiGet('houses'); const el = qs('#housesList'); el.innerHTML=''; res.forEach(h=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(h.title)}</h3><p>${escapeHtml(h.area)}</p><p class="muted">Rent: ${escapeHtml(h.rent)}</p><button class="btn" onclick='viewHouse(${JSON.stringify({title:h.title,area:h.area,rent:h.rent,details:h.details})})'>View</button>`;el.appendChild(div)}) }
async function renderEvents(){ const res = await apiGet('events'); const el = qs('#eventsList'); el.innerHTML=''; res.forEach(e=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.type)}</p><p class="muted">${escapeHtml(e.date)}</p>`;el.appendChild(div)}) }
async function renderLostFound(){ const res = await apiGet('lostfound'); const el = qs('#lostList'); el.innerHTML=''; res.forEach(l=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(l.title)}</h3><p>${escapeHtml(l.description)}</p><p class="muted">${escapeHtml(l.contact||'')}</p>`;el.appendChild(div)}) }
async function renderPoliceAnnouncements(){ const res = await apiGet('police_announcements'); const el = qs('#policeAnnouncements'); el.innerHTML=''; res.forEach(p=>{const div=document.createElement('div');div.className='item announcement';div.innerHTML=`<h3><i class="fas fa-bullhorn"></i> ${escapeHtml(p.title)}</h3><p>${escapeHtml(p.description)}</p><p class="muted">${escapeHtml(new Date(p.date).toLocaleDateString())}</p>`;el.appendChild(div)}) }

async function renderSchools() {
  const schools = await apiGet('schools');
  
  // Render nursery schools
  const nurserySchools = schools.filter(s => s.type === 'nursery');
  const nurseryEl = qs('#nurserySchools');
  nurseryEl.innerHTML = '';
  nurserySchools.forEach(school => {
    const div = document.createElement('div');
    div.className = 'item school-item';
    div.innerHTML = `
      <h3><i class="fas fa-baby"></i> ${escapeHtml(school.name)}</h3>
      <p>${escapeHtml(school.address)}</p>
      <p class="muted">Fees: ${escapeHtml(school.fees)}</p>
      <button class="btn" onclick='showSchoolDetails(${JSON.stringify(school)})'>
        <i class="fas fa-info-circle"></i> More Info
      </button>
    `;
    nurseryEl.appendChild(div);
  });

  // Render primary schools
  const primarySchools = schools.filter(s => s.type === 'primary');
  const primaryEl = qs('#primarySchools');
  primaryEl.innerHTML = '';
  primarySchools.forEach(school => {
    const div = document.createElement('div');
    div.className = 'item school-item';
    div.innerHTML = `
      <h3><i class="fas fa-child"></i> ${escapeHtml(school.name)}</h3>
      <p>${escapeHtml(school.address)}</p>
      <p class="muted">Fees: ${escapeHtml(school.fees)}</p>
      <button class="btn" onclick='showSchoolDetails(${JSON.stringify(school)})'>
        <i class="fas fa-info-circle"></i> More Info
      </button>
    `;
    primaryEl.appendChild(div);
  });

  // Render secondary schools
  const secondarySchools = schools.filter(s => s.type === 'secondary');
  const secondaryEl = qs('#secondarySchools');
  secondaryEl.innerHTML = '';
  secondarySchools.forEach(school => {
    const div = document.createElement('div');
    div.className = 'item school-item';
    div.innerHTML = `
      <h3><i class="fas fa-user-graduate"></i> ${escapeHtml(school.name)}</h3>
      <p>${escapeHtml(school.address)}</p>
      <p class="muted">Fees: ${escapeHtml(school.fees)}</p>
      <button class="btn" onclick='showSchoolDetails(${JSON.stringify(school)})'>
        <i class="fas fa-info-circle"></i> More Info
      </button>
    `;
    secondaryEl.appendChild(div);
  });
}

function showSchoolDetails(school) {
  const html = `
    <h3><i class="fas fa-school"></i> ${escapeHtml(school.name)}</h3>
    <div class="school-details">
      <p><strong><i class="fas fa-map-marker-alt"></i> Address:</strong> ${escapeHtml(school.address)}</p>
      <p><strong><i class="fas fa-phone"></i> Contact:</strong> ${escapeHtml(school.contact || 'Not provided')}</p>
      <p><strong><i class="fas fa-money-bill"></i> Fees:</strong> ${escapeHtml(school.fees)}</p>
      ${school.facilities ? `
        <p><strong><i class="fas fa-list-ul"></i> Facilities:</strong></p>
        <ul class="facilities-list">
          ${school.facilities.map(f => `<li><i class="fas fa-check"></i> ${escapeHtml(f)}</li>`).join('')}
        </ul>
      ` : ''}
      ${school.requirements ? `
        <p><strong><i class="fas fa-clipboard-list"></i> Admission Requirements:</strong></p>
        <ul class="requirements-list">
          ${school.requirements.map(r => `<li><i class="fas fa-arrow-right"></i> ${escapeHtml(r)}</li>`).join('')}
        </ul>
      ` : ''}
      ${school.paymentMethods ? `
        <div class="payment-methods">
          <p><strong><i class="fas fa-credit-card"></i> Payment Methods:</strong></p>
          <div class="payment-options">
            ${school.paymentMethods.map(method => `
              <button class="btn payment-btn" onclick="initiatePayment('${escapeHtml(school.name)}', '${escapeHtml(method)}')">
                <i class="fas fa-${method.toLowerCase().includes('mpamba') ? 'mobile' : 
                               method.toLowerCase().includes('airtel') ? 'mobile-alt' : 'money-bill'}"></i>
                Pay via ${escapeHtml(method)}
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
    <button class="btn" onclick="closeModal()">Close</button>
  `;
  openModal(html);
}
async function renderYouth(){ const res = await apiGet('youth'); const el = qs('#youthList'); el.innerHTML=''; res.forEach(y=>{const div=document.createElement('div');div.className='item';div.innerHTML=`<h3>${escapeHtml(y.name)}</h3><p>${escapeHtml(y.story||'')}</p>`;el.appendChild(div)}) }
async function renderHospital(){ const res = await loadJSON('hospital'); qs('#hospitalInfo').innerHTML = `<p class="muted">Hours: ${escapeHtml(res.hours||'')}</p><p class="muted">Contact: ${escapeHtml(res.contact||'')}</p>` }
async function renderRadio(){ const res = await loadJSON('radio'); qs('#radioInfo').innerText = `${res.name} — ${res.frequency}` }

async function onSearch(){
  const q = qs('#searchInput').value.trim(); if(!q) return;
  const terms = q.toLowerCase();
  const sources = ['markets','services','businesses','houses','events','lostfound','youth','schools','police_announcements','radio','hospital'];
  let results = [];
  for(const s of sources){ const arr = await apiGet(s); arr.forEach(it=>{ const hay = JSON.stringify(it).toLowerCase(); if(hay.includes(terms)) results.push({source:s,item:it,title:it.name||it.title||it.schoolName||''}) }) }
  lastSearchResults = results;
  showSearchResults(results)
}
function showSearchResults(res){
  const html = `
    <div class="modal-header">
      <h3><i class="fas fa-search"></i> Search results</h3>
      <div class="modal-actions">
        <button class="btn icon" onclick="closeModal()"><i class="fas fa-times"></i></button>
      </div>
    </div>
    <div class="search-results">
      ${res.length ? res.map((r, i) => `
        <div class="item">
          <h4>${escapeHtml(r.title || r.item.name || r.item.title)}</h4>
          <p class="muted">${escapeHtml(r.item.type || r.item.category || r.item.description || r.item.address || '')}</p>
          <div style="margin-top:8px">
            <button class="btn" onclick="openSearchResult(${i})"><i class="fas fa-eye"></i> Open</button>
          </div>
        </div>
      `).join('') : '<p class="muted">No results</p>'}
    </div>
  `;
  openModal(html)
}

function openSearchResult(idx){
  const r = lastSearchResults[idx];
  if(!r) return;
  const s = r.source;
  const it = r.item;
  // route by source
  if(s === 'schools') return showSchoolDetails(it);
  if(s === 'houses') return viewHouse(it);
  if(s === 'services') return bookService(it);
  if(s === 'markets' || s === 'businesses' || s === 'events' || s === 'lostfound'){
    const html = `<h3>${escapeHtml(it.name||it.title)}</h3><p>${escapeHtml(it.description||it.category||'')}</p><p class="muted">${escapeHtml(it.address||it.location||'')}</p><button class="btn" onclick="closeModal()">Close</button>`;
    return openModal(html);
  }
  // fallback: navigate to section if available
  if(s === 'police_announcements') return openModal(`<h3>${escapeHtml(it.title)}</h3><p>${escapeHtml(it.description)}</p><button class="btn" onclick="closeModal()">Close</button>`)
  if(s === 'radio' || s === 'hospital') return openModal(`<h3>${escapeHtml(it.name||it.title)}</h3><p class="muted">${escapeHtml(JSON.stringify(it))}</p><button class="btn" onclick="closeModal()">Close</button>`)
  return closeModal();
}

// --- Homepage slider implementation ---
let sliderState = {
  container: null,
  slidesEl: null,
  indicatorsEl: null,
  total: 0,
  current: 0,
  intervalId: null,
  delay: 4000
};

function initSlider(){
  const slider = qs('.slider');
  if(!slider) return;
  sliderState.container = slider;
  sliderState.slidesEl = slider.querySelector('.slides');
  sliderState.indicatorsEl = slider.querySelector('.slider-indicators');
  const slides = sliderState.slidesEl.querySelectorAll('.slide');
  sliderState.total = slides.length;

  // build indicators
  sliderState.indicatorsEl.innerHTML = '';
  slides.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.setAttribute('aria-label', `Go to slide ${i+1}`);
    btn.setAttribute('role','tab');
    btn.addEventListener('click', () => goToSlide(i));
    sliderState.indicatorsEl.appendChild(btn);
  });

  // prev / next
  const prev = qs('#prevSlide');
  const next = qs('#nextSlide');
  if(prev) prev.addEventListener('click', sliderPrev);
  if(next) next.addEventListener('click', sliderNext);

  // pause on hover / focus
  slider.addEventListener('mouseenter', pauseSlider);
  slider.addEventListener('mouseleave', playSlider);
  slider.addEventListener('focusin', pauseSlider);
  slider.addEventListener('focusout', playSlider);

  // initial state
  goToSlide(0);
  playSlider();
}

function goToSlide(i){
  if(!sliderState.slidesEl) return;
  sliderState.current = (i + sliderState.total) % sliderState.total;
  const x = -(sliderState.current * 100);
  sliderState.slidesEl.style.transform = `translateX(${x}%)`;
  // update indicators
  sliderState.indicatorsEl.querySelectorAll('button').forEach((b, idx) => b.classList.toggle('active', idx === sliderState.current));
}

function sliderNext(){ goToSlide(sliderState.current + 1); }
function sliderPrev(){ goToSlide(sliderState.current - 1); }

function playSlider(){ if(sliderState.intervalId) return; sliderState.intervalId = setInterval(()=> sliderNext(), sliderState.delay); }
function pauseSlider(){ if(!sliderState.intervalId) return; clearInterval(sliderState.intervalId); sliderState.intervalId = null; }


function openModal(inner){
  const m = qs('#modal');
  // push into modal stack
  modalStack.push(inner);
  // render with header/back/close handled inside content where appropriate
  m.innerHTML = `<div class="box">${inner}</div>`;
  m.classList.remove('hidden');
}

function backModal(){
  if(modalStack.length <= 1){ closeModal(); return; }
  // remove current
  modalStack.pop();
  const prev = modalStack[modalStack.length-1] || '';
  qs('#modal').innerHTML = `<div class="box">${prev}</div>`;
}

function closeModal(){
  qs('#modal').classList.add('hidden');
  qs('#modal').innerHTML = '';
  modalStack = [];
  // don't remove map here - map has its own closeMap
}

function openSideMenu(){
  const menu = qs('#sideMenu');
  if(menu){
    menu.classList.remove('hidden');
    // prevent body from scrolling while menu is open
    document.body.classList.add('no-scroll');
  }
}

function closeSideMenu(){
  const menu = qs('#sideMenu');
  if(menu){
    menu.classList.add('hidden');
    document.body.classList.remove('no-scroll');
  }
}

function closeMap(){
  try{ if(map && typeof map.remove === 'function'){ map.remove(); } }catch(e){}
  map = null;
  closeModal();
}

function openLostModal(){ const html = `
    <h3>Report Lost or Found</h3>
    <div class="form-group">
      <label>Title</label>
      <input id="lf_title" class="form-control" />
    </div>
    <div class="form-group">
      <label>Description</label>
      <textarea id="lf_desc" class="form-control"></textarea>
    </div>
    <div class="form-group">
      <label>Contact (optional)</label>
      <input id="lf_contact" class="form-control" />
    </div>
    <div style="margin-top:8px"><button class="btn" id="lf_submit">Submit</button> <button class="btn" onclick="closeModal()">Cancel</button></div>
  `;
  openModal(html);
  qs('#lf_submit').addEventListener('click', ()=>{
    const payload = {id:Date.now(),title:qs('#lf_title').value,description:qs('#lf_desc').value,contact:qs('#lf_contact').value,created:new Date().toISOString()}
    const cur = getLocal('lostfound'); cur.unshift(payload); saveLocal('lostfound', cur); alert('Reported'); closeModal(); renderLostFound();
  })
}

function viewHouse(h){ const html = `<h3>${escapeHtml(h.title)}</h3><p>${escapeHtml(h.area)}</p><p class="muted">Rent: ${escapeHtml(h.rent)}</p><p>${escapeHtml(h.details||'')}</p><button class="btn" onclick="closeModal()">Close</button>`; openModal(html) }

function bookService(s){ 
  const paymentMethods = ['Mpamba', 'Airtel Money', 'Cash'];
  const html = `
    <h3>Book ${escapeHtml(s.name)}</h3>
    <p class="muted">${escapeHtml(s.type)} — Contact: ${escapeHtml(s.contact||'')}</p>
    <div class="form-group">
      <label>Your name</label>
      <input id="bk_name" class="form-control" required />
    </div>
    <div class="form-group">
      <label>Destination</label>
      <input id="bk_dest" class="form-control" required />
    </div>
    <div class="form-group">
      <label>Payment Method</label>
      <select id="bk_payment" class="form-control" required>
        <option value="">Select payment method...</option>
        ${paymentMethods.map(method => `<option value="${method}">${method}</option>`).join('')}
      </select>
    </div>
    <div style="margin-top:16px">
      <button class="btn" id="bk_submit">
        <i class="fas fa-check"></i> Proceed to Payment
      </button> 
      <button class="btn" onclick="closeModal()">Cancel</button>
    </div>`
  openModal(html)
  qs('#bk_submit').addEventListener('click', ()=>{
    const payload = {id:Date.now(),service:s.name,name:qs('#bk_name').value,destination:qs('#bk_dest').value,created:new Date().toISOString()}
    const cur = getLocal('bookings'); cur.unshift(payload); saveLocal('bookings', cur); alert('Booked'); closeModal();
  })
}

function escapeHtml(s){ if(!s && s!==0) return ''; return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }

function openMentalHealthBooking() {
  const html = `
    <h3><i class="fas fa-brain"></i> Book Mental Health Appointment</h3>
    <div class="form-group">
      <label>Your Name (Optional)</label>
      <input id="mh_name" class="form-control" placeholder="Anonymous">
    </div>
    <div class="form-group">
      <label>Age Group</label>
      <select id="mh_age" class="form-control">
        <option value="13-17">13-17 years</option>
        <option value="18-24">18-24 years</option>
        <option value="25+">25+ years</option>
      </select>
    </div>
    <div class="form-group">
      <label>Preferred Date</label>
      <input type="date" id="mh_date" class="form-control" min="${new Date().toISOString().split('T')[0]}">
    </div>
    <div class="form-group">
      <label>Preferred Time</label>
      <select id="mh_time" class="form-control">
        <option value="morning">Morning (9:00 - 12:00)</option>
        <option value="afternoon">Afternoon (14:00 - 16:00)</option>
      </select>
    </div>
    <div class="form-group">
      <label>Brief Description (Optional)</label>
      <textarea id="mh_description" class="form-control" placeholder="What would you like to discuss?"></textarea>
    </div>
    <div style="display:flex;gap:10px;margin-top:20px">
      <button class="btn" id="mh_submit">
        <i class="fas fa-calendar-check"></i> Book Appointment
      </button>
      <button class="btn" onclick="closeModal()">Cancel</button>
    </div>
  `;
  openModal(html);
  
  qs('#mh_submit').addEventListener('click', () => {
    const payload = {
      id: Date.now(),
      name: qs('#mh_name').value || 'Anonymous',
      ageGroup: qs('#mh_age').value,
      date: qs('#mh_date').value,
      time: qs('#mh_time').value,
      description: qs('#mh_description').value,
      created: new Date().toISOString()
    };
    const cur = getLocal('mentalhealth');
    cur.unshift(payload);
    saveLocal('mentalhealth', cur);
    
    // Show confirmation
    const confirmHtml = `
      <h3><i class="fas fa-check-circle"></i> Appointment Booked</h3>
      <p>Your appointment has been scheduled for:</p>
      <p><strong>${new Date(payload.date).toLocaleDateString()}</strong></p>
      <p><strong>${payload.time === 'morning' ? 'Morning (9:00 - 12:00)' : 'Afternoon (14:00 - 16:00)'}</strong></p>
      <p class="muted">Please arrive 15 minutes early at Ndirande Health Centre.</p>
      <p class="muted">For urgent support, call our 24/7 helpline: 0888-123-456</p>
      <button class="btn" onclick="closeModal()">Close</button>
    `;
    openModal(confirmHtml);
  });
}

function openPoliceReport() {
  const html = `
    <h3><i class="fas fa-shield-alt"></i> Submit Case Report</h3>
    <div class="emergency-notice">
      <i class="fas fa-exclamation-triangle"></i>
      <strong>For emergencies, call 997 immediately!</strong>
    </div>
    
    <form id="policeReportForm" class="form">
      <div class="form-group">
        <label>Type of Incident</label>
        <select id="pr_type" class="form-control" required>
          <option value="">Select incident type...</option>
          <option value="theft">Theft/Robbery</option>
          <option value="assault">Assault</option>
          <option value="vandalism">Vandalism</option>
          <option value="fraud">Fraud</option>
          <option value="noise">Noise Complaint</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div class="form-group">
        <label>Date of Incident</label>
        <input type="date" id="pr_date" class="form-control" required 
               max="${new Date().toISOString().split('T')[0]}">
      </div>

      <div class="form-group">
        <label>Time of Incident (approximate)</label>
        <input type="time" id="pr_time" class="form-control">
      </div>

      <div class="form-group">
        <label>Location</label>
        <input type="text" id="pr_location" class="form-control" required
               placeholder="Street name, area or landmark">
      </div>

      <div class="form-group">
        <label>Detailed Description</label>
        <textarea id="pr_description" class="form-control" required
                  placeholder="Provide as much detail as possible about what happened..."
                  rows="4"></textarea>
      </div>

      <div class="form-group">
        <label>Your Contact Information (optional but recommended)</label>
        <input type="text" id="pr_contact" class="form-control"
               placeholder="Name and phone number">
      </div>

      <div class="form-check">
        <input type="checkbox" id="pr_anonymous" class="form-control">
        <label>Submit anonymously</label>
      </div>

      <div class="form-notice">
        <p class="muted">
          <i class="fas fa-info-circle"></i>
          Your report will be reviewed by Ndirande Police officers. If immediate action is required,
          please visit the station or call 997.
        </p>
      </div>

      <div style="display:flex;gap:10px;margin-top:20px">
        <button type="submit" class="btn" id="pr_submit">
          <i class="fas fa-paper-plane"></i> Submit Report
        </button>
        <button type="button" class="btn" onclick="closeModal()">Cancel</button>
      </div>
    </form>
  `;
  openModal(html);
  
  // Handle form submission
  qs('#policeReportForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      id: Date.now(),
      type: qs('#pr_type').value,
      date: qs('#pr_date').value,
      time: qs('#pr_time').value,
      location: qs('#pr_location').value,
      description: qs('#pr_description').value,
      contact: qs('#pr_anonymous').checked ? 'Anonymous' : qs('#pr_contact').value,
      created: new Date().toISOString(),
      status: 'submitted'
    };
    
    const cur = getLocal('police_reports');
    cur.unshift(payload);
    saveLocal('police_reports', cur);
    
    // Show confirmation
    const confirmHtml = `
      <h3><i class="fas fa-check-circle"></i> Report Submitted</h3>
      <div class="report-confirmation">
        <p>Your report has been submitted successfully.</p>
        <p><strong>Reference Number:</strong> NPD-${payload.id}</p>
        <p><strong>Type:</strong> ${payload.type}</p>
        <p><strong>Date:</strong> ${payload.date}</p>
        <p class="muted">Keep this reference number for follow-up inquiries.</p>
        <p class="muted">Visit the police station with this reference number for updates.</p>
      </div>
      <button class="btn" onclick="closeModal()">Close</button>
    `;
    openModal(confirmHtml);
  });
}

function showSuccessAdvice() {
  const successStories = [
    {
      title: "Starting Small, Growing Big",
      author: "James Banda",
      role: "Local Business Owner",
      story: "I started with just a small market stall. Through persistence and learning from others, I now own three shops in Ndirande market."
    },
    {
      title: "Education Opens Doors",
      author: "Mary Phiri",
      role: "Teacher",
      story: "Despite challenges, I completed my education through evening classes. Now I teach at a local school and help others achieve their dreams."
    },
    {
      title: "Community Leadership",
      author: "John Makawa",
      role: "Youth Leader",
      story: "I organized youth cleanup campaigns which led to creating a recycling initiative, providing jobs for 15 young people."
    }
  ];
  
  const html = `
    <h3><i class="fas fa-lightbulb"></i> Success Stories & Advice</h3>
    <div class="success-stories">
      ${successStories.map(story => `
        <div class="item">
          <h3><i class="fas fa-quote-left"></i> ${escapeHtml(story.title)}</h3>
          <p class="author">By ${escapeHtml(story.author)} - ${escapeHtml(story.role)}</p>
          <p>${escapeHtml(story.story)}</p>
        </div>
      `).join('')}
    </div>
    <div style="margin-top:20px">
      <h4><i class="fas fa-star"></i> Key Advice</h4>
      <ul style="list-style:none;padding:0">
        <li><i class="fas fa-check"></i> Start with what you have</li>
        <li><i class="fas fa-check"></i> Learn continuously</li>
        <li><i class="fas fa-check"></i> Connect with mentors</li>
        <li><i class="fas fa-check"></i> Give back to the community</li>
      </ul>
    </div>
    <div style="margin-top:20px">
      <button class="btn" onclick="closeModal()">Close</button>
    </div>
  `;
  openModal(html);
}

document.addEventListener('DOMContentLoaded', init)
