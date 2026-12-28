/* ========================================
   EVENTS.JS — Campus + 15 Indian Cities Events
======================================== */

function getCategoryDefaultImage(cat) {
  const map = {
    fest: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
    tech: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    sports: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
    business: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
    music: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
    food: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80',
    art: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80'
  };
  return map[cat] || map.fest;
}

function getFallbackImage(cat, title) {
  const colors = {
    fest: ['#4F46E5', '#EC4899'],
    tech: ['#4F46E5', '#0D9488'],
    sports: ['#0D9488', '#16A34A'],
    business: ['#334155', '#4F46E5'],
    music: ['#7C3AED', '#F97316'],
    food: ['#EA580C', '#F59E0B'],
    art: ['#DB2777', '#6366F1']
  };
  const [c1, c2] = colors[cat] || colors.fest;
  const safeTitle = (title || 'Event Management System').replace(/[<>&"']/g, '').slice(0, 32);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="700" cy="80" r="120" fill="rgba(255,255,255,0.1)"/>
    <circle cx="100" cy="390" r="90" fill="rgba(255,255,255,0.08)"/>
    <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="30" font-weight="700">${safeTitle}</text>
    <text x="50%" y="59%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="Arial, sans-serif" font-size="18">Event Management System</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

// --- SAMPLE EVENTS (LPU, DU, IIT Mumbai + 10 Major & 5 Sub-Medium Indian Cities) ---
function getSampleEvents() {
  return [
    {
      id: 'e-lpu-1',
      title: 'LPU YouthVibe 2026 Cultural & Tech Fest',
      category: 'fest',
      campus: 'LPU',
      image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
      description: 'Mega annual campus fest at Lovely Professional University with star night, robotics arena, and dance battles.',
      date: '2026-12-20',
      time: '10:00',
      venue: 'Baldev Raj Mittal Unipolis, LPU',
      city: 'jalandhar',
      price: 299,
      seats: 3000,
      bookedSeats: 1120,
      organizer: 'admin-001',
      organizerName: 'LPU Student Council'
    },
    {
      id: 'e-iitb-1',
      title: 'IIT Mumbai Techfest 2026 & AI Expo',
      category: 'tech',
      campus: 'IIT Mumbai',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
      description: 'Asia\'s largest science & technology festival hosted at IIT Bombay Powai featuring Robowars, AI Summit, and workshops.',
      date: '2026-12-18',
      time: '09:30',
      venue: 'Convocation Hall, IIT Bombay, Powai',
      city: 'mumbai',
      price: 499,
      seats: 2500,
      bookedSeats: 1450,
      organizer: 'admin-001',
      organizerName: 'IIT Bombay Tech Team'
    },
    {
      id: 'e-du-1',
      title: 'DU Crossroads Annual College Fest',
      category: 'fest',
      campus: 'DU',
      image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
      description: 'Delhi University\'s iconic cultural carnival featuring battle of bands, fashion show, and street theatre.',
      date: '2026-12-22',
      time: '11:00',
      venue: 'SRCC North Campus, Delhi University',
      city: 'delhi',
      price: 0,
      seats: 4000,
      bookedSeats: 2150,
      organizer: 'admin-001',
      organizerName: 'DU Cultural Society'
    },
    {
      id: 'e-biz-1',
      title: 'India Business & Startup Fest 2026',
      category: 'business',
      campus: 'City Venue',
      image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
      description: 'Founders pitch arena, VC networking, fintech panel, and leadership masterclasses in Bengaluru.',
      date: '2026-12-24',
      time: '09:00',
      venue: 'BIEC Convention Centre',
      city: 'bangalore',
      price: 1499,
      seats: 1200,
      bookedSeats: 640,
      organizer: 'admin-001',
      organizerName: 'India Startup Forum'
    },
    {
      id: 'e-spt-1',
      title: 'Inter-University Premier Sports Cup',
      category: 'sports',
      campus: 'IIT Mumbai',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
      description: 'National inter-college football, athletics, and basketball championship with live QR athlete tracking.',
      date: '2026-12-26',
      time: '15:00',
      venue: 'IIT Bombay Gymkhana & DY Patil Ground',
      city: 'mumbai',
      price: 250,
      seats: 5000,
      bookedSeats: 2300,
      organizer: 'admin-001',
      organizerName: 'All India Sports Board'
    },
    {
      id: 'e-lpu-2',
      title: 'LPU National Coding & Robotics Summit',
      category: 'tech',
      campus: 'LPU',
      image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
      description: '36-hour national hackathon, cloud architecture bootcamp, and placement tech challenge inside LPU Campus.',
      date: '2026-12-27',
      time: '09:00',
      venue: 'Block 32 Innovation Studio, LPU',
      city: 'jalandhar',
      price: 199,
      seats: 800,
      bookedSeats: 510,
      organizer: 'admin-001',
      organizerName: 'LPU Coding Club'
    },
    {
      id: 'e-du-2',
      title: 'DU Inter-College Cricket & Sports Meet',
      category: 'sports',
      campus: 'DU',
      image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80',
      description: 'North vs South Campus T20 cricket series and track events at Delhi University Stadium.',
      date: '2026-12-29',
      time: '08:30',
      venue: 'University Polo & Cricket Ground, DU',
      city: 'delhi',
      price: 150,
      seats: 1800,
      bookedSeats: 790,
      organizer: 'admin-001',
      organizerName: 'DU Sports Council'
    },
    {
      id: 'e-biz-2',
      title: 'Hyderabad FinTech & Entrepreneurship Fest',
      category: 'business',
      campus: 'City Venue',
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80',
      description: 'Explore B2B SaaS, D2C branding, and angel investing workshops with 100+ corporate mentors.',
      date: '2026-12-30',
      time: '10:00',
      venue: 'HICC, HITEC City',
      city: 'hyderabad',
      price: 999,
      seats: 900,
      bookedSeats: 420,
      organizer: 'admin-001',
      organizerName: 'Deccan Business Guild'
    },
    {
      id: 'e-ind-1',
      title: 'Indore Smart City Food & Music Carnival',
      category: 'food',
      campus: 'City Venue',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80',
      description: '80+ regional street food stalls, live indie acoustic bands, and family culinary workshops in Indore.',
      date: '2027-01-03',
      time: '16:00',
      venue: 'Brilliant Convention Grounds',
      city: 'indore',
      price: 120,
      seats: 2200,
      bookedSeats: 940,
      organizer: 'admin-001',
      organizerName: 'Indore Fest Committee'
    },
    {
      id: 'e-pune-1',
      title: 'Pune Art, Design & Culture Expo',
      category: 'art',
      campus: 'City Venue',
      image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80',
      description: 'Contemporary painting gallery, digital UI/UX showcase, pottery live stations, and student art fair.',
      date: '2027-01-05',
      time: '10:30',
      venue: 'Bal Gandharva Kala Dalan',
      city: 'pune',
      price: 200,
      seats: 600,
      bookedSeats: 210,
      organizer: 'admin-001',
      organizerName: 'Pune Art Collective'
    },
    {
      id: 'e-lko-1',
      title: 'Lucknow Youth Music & Literature Fest',
      category: 'music',
      campus: 'City Venue',
      image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80',
      description: 'Live Sufi & indie concerts, poetry slams, and student music competitions in Lucknow.',
      date: '2027-01-08',
      time: '17:30',
      venue: 'Indira Gandhi Pratishthan',
      city: 'lucknow',
      price: 399,
      seats: 1500,
      bookedSeats: 620,
      organizer: 'admin-001',
      organizerName: 'Awadh Cultural Club'
    },
    {
      id: 'e-chn-1',
      title: 'Chennai Robotics & Tech Symposium',
      category: 'tech',
      campus: 'City Venue',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
      description: 'Deep-tech engineering showcase, autonomous drone racing, and embedded IoT paper presentations.',
      date: '2027-01-10',
      time: '09:30',
      venue: 'Chennai Trade Centre',
      city: 'chennai',
      price: 450,
      seats: 1100,
      bookedSeats: 380,
      organizer: 'admin-001',
      organizerName: 'South Tech Forum'
    }
  ];
}

// --- GET ALL EVENTS ---
function getAllEvents() {
  let events = JSON.parse(localStorage.getItem('events'));
  if (!events || events.length === 0) {
    events = getSampleEvents();
    localStorage.setItem('events', JSON.stringify(events));
  }
  return events;
}

function saveEvents(events) {
  localStorage.setItem('events', JSON.stringify(events));
}

// --- CREATE EVENT CARD HTML ---
function createEventCard(ev, showBook = true) {
  const isFull = ev.bookedSeats >= ev.seats;
  const seatsLeft = ev.seats - ev.bookedSeats;
  const priceText = ev.price === 0 ? 'Free' : `₹${ev.price.toLocaleString('en-IN')}`;
  const dateStr = new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const imgUrl = ev.image || getCategoryDefaultImage(ev.category);
  const safeTitle = (ev.title || '').replace(/'/g, "\\'");

  return `
    <div class="event-card" data-id="${ev.id}">
      <div class="card-media">
        <img src="${imgUrl}" alt="${ev.title}" onerror="this.onerror=null;this.src=getFallbackImage('${ev.category}','${safeTitle}')"/>
        <div class="card-badge-row">
          <span class="card-category">${ev.category === 'fest' ? 'College Fest' : capitalizeFirst(ev.category)}</span>
          <span class="card-campus-badge"><i class="fas fa-university"></i> ${ev.campus || 'City Venue'}</span>
        </div>
        <span class="card-price-tag">${priceText}</span>
      </div>
      <div class="card-body">
        <h3>${ev.title}</h3>
        <div class="card-meta-line"><i class="fas fa-calendar"></i> ${dateStr} · ${ev.time}</div>
        <div class="card-meta-line"><i class="fas fa-map-marker-alt"></i> ${ev.venue}, ${formatCityName(ev.city)}</div>
        <p class="card-desc">${ev.description.substring(0, 92)}${ev.description.length > 92 ? '...' : ''}</p>
        <div class="card-footer">
          <div>
            <div class="card-price">${priceText}</div>
            <div class="card-seats">${isFull ? 'Sold Out' : `${seatsLeft.toLocaleString()} seats left`}</div>
          </div>
          ${showBook ? `
            <button class="btn-book" onclick="openBookingModal('${ev.id}')" ${isFull ? 'disabled' : ''}>
              ${isFull ? 'Full' : '<i class="fas fa-qrcode"></i> Book &amp; QR Pass'}
            </button>
          ` : ''}
        </div>
      </div>
    </div>`;
}

function loadAllEvents() {
  filterEvents();
}

function filterEvents() {
  const search = (document.getElementById('search-input')?.value || '').toLowerCase();
  const category = document.getElementById('filter-category')?.value || '';
  const campus = document.getElementById('filter-campus')?.value || '';
  const city = document.getElementById('filter-city')?.value || '';
  const sort = document.getElementById('filter-sort')?.value || 'date';

  let events = getAllEvents();

  if (search) {
    events = events.filter(e =>
      e.title.toLowerCase().includes(search) ||
      e.description.toLowerCase().includes(search) ||
      e.venue.toLowerCase().includes(search) ||
      (e.campus || '').toLowerCase().includes(search) ||
      (e.city || '').toLowerCase().includes(search)
    );
  }
  if (category) events = events.filter(e => e.category === category);
  if (campus) events = events.filter(e => (e.campus || '') === campus);
  if (city) events = events.filter(e => e.city === city);

  if (sort === 'date') events.sort((a, b) => new Date(a.date) - new Date(b.date));
  else if (sort === 'price') events.sort((a, b) => a.price - b.price);
  else if (sort === 'name') events.sort((a, b) => a.title.localeCompare(b.title));

  const container = document.getElementById('all-events');
  const noEl = document.getElementById('no-events');
  const countEl = document.getElementById('results-count');

  if (container) container.innerHTML = events.map(ev => createEventCard(ev)).join('');
  if (countEl) countEl.textContent = `Showing ${events.length} event${events.length !== 1 ? 's' : ''}`;
  if (noEl) noEl.classList.toggle('hidden', events.length > 0);
}

// --- CREATE EVENT ---
function createEvent(e) {
  e.preventDefault();
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) { window.location.href = 'login.html'; return; }

  const title = document.getElementById('ev-title').value.trim();
  const category = document.getElementById('ev-category').value;
  const campus = document.getElementById('ev-campus').value;
  const image = document.getElementById('ev-image').value.trim() || getCategoryDefaultImage(category);
  const desc = document.getElementById('ev-desc').value.trim();
  const date = document.getElementById('ev-date').value;
  const time = document.getElementById('ev-time').value;
  const venue = document.getElementById('ev-venue').value.trim();
  const city = document.getElementById('ev-city').value;
  const price = parseInt(document.getElementById('ev-price').value) || 0;
  const seats = parseInt(document.getElementById('ev-seats').value);

  const errEl = document.getElementById('create-error');
  const sucEl = document.getElementById('create-success');

  errEl.classList.add('hidden');
  sucEl.classList.add('hidden');

  if (!title || !category || !desc || !date || !time || !venue || !city || seats < 1) {
    errEl.textContent = 'Please fill in all required fields.';
    errEl.classList.remove('hidden');
    return;
  }

  const newEvent = {
    id: 'ev-' + Date.now(),
    title,
    category,
    campus,
    image,
    description: desc,
    date,
    time,
    venue,
    city,
    price,
    seats,
    bookedSeats: 0,
    organizer: user.id,
    organizerName: user.name,
    createdAt: new Date().toISOString()
  };

  const events = getAllEvents();
  events.unshift(newEvent);
  saveEvents(events);

  sucEl.textContent = 'Event published successfully with QR Attendance enabled! Redirecting...';
  sucEl.classList.remove('hidden');
  document.getElementById('create-event-form').reset();

  setTimeout(() => { window.location.href = 'events.html'; }, 1300);
}

// --- DELETE EVENT ---
function deleteEvent(eventId) {
  if (!confirm('Are you sure you want to delete this event?')) return;
  let events = getAllEvents();
  events = events.filter(e => e.id !== eventId);
  saveEvents(events);
  showToast('Event deleted.', 'success');
  if (typeof loadDashboard === 'function') loadDashboard();
}

// --- HELPERS ---
function capitalizeFirst(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function formatCityName(city) {
  if (city === 'jalandhar') return 'Jalandhar (LPU)';
  return capitalizeFirst(city);
}
