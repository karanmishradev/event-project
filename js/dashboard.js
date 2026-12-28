/* =====================================================
   DASHBOARD.JS — User, QR Scanner & Admin Analytics
===================================================== */

function loadDashboard() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) return;

  const events = getAllEvents();
  const allBookings = JSON.parse(localStorage.getItem('bookings')) || [];
  const userBookings = allBookings.filter(b => b.userId === user.id);

  // User profile info
  setEl('user-name', user.name);
  setEl('welcome-name', user.name);
  setEl('user-academic-meta', `${user.regId || 'EMS-ID'} · ${user.course || 'Member'} · ${user.year || ''}`);

  const roleBadge = document.getElementById('user-role-badge');
  if (roleBadge) {
    roleBadge.textContent = capitalizeFirst(user.role);
    if (user.role === 'admin') {
      roleBadge.style.background = 'var(--danger-soft)';
      roleBadge.style.color = 'var(--danger)';
    }
  }

  const avatarEl = document.getElementById('user-avatar');
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();

  // Overview stats
  const myEvents = events.filter(e => e.organizer === user.id);
  const totalSpent = userBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const attendedCount = userBookings.filter(b => b.attendanceStatus === 'present' || b.attendanceStatus === 'left').length;

  setEl('stat-bookings', userBookings.length);
  setEl('stat-attended', attendedCount);
  setEl('stat-events', myEvents.length);
  setEl('stat-spent', `₹${totalSpent.toLocaleString('en-IN')}`);

  // Upcoming Booked Events
  const upcomingEl = document.getElementById('upcoming-events');
  if (upcomingEl) {
    const upcoming = userBookings.slice().reverse().slice(0, 3);
    upcomingEl.innerHTML = upcoming.length > 0
      ? upcoming.map(b => bookingItemHTML(b, false)).join('')
      : '<p style="color:var(--text-muted)">No bookings yet. <a href="events.html" style="color:var(--primary);font-weight:700;">Explore Campus &amp; City Events →</a></p>';
  }

  // My Bookings Tab
  const bookingsEl = document.getElementById('bookings-list');
  if (bookingsEl) {
    bookingsEl.innerHTML = userBookings.length > 0
      ? userBookings.slice().reverse().map(b => bookingItemHTML(b, true)).join('')
      : '<p style="color:var(--text-muted)">No bookings found. <a href="events.html" style="color:var(--primary);font-weight:700;">Book an event →</a></p>';
  }

  // My Hosted Events Tab
  const myEventsEl = document.getElementById('my-events-list');
  if (myEventsEl) {
    if (myEvents.length > 0) {
      myEventsEl.innerHTML = myEvents.map(ev => `
        <div>
          ${createEventCard(ev, false)}
          <div style="margin-top:0.5rem;display:flex;justify-content:flex-end;">
            <button onclick="deleteEvent('${ev.id}')" class="btn btn-danger btn-sm">
              <i class="fas fa-trash"></i> Delete Event
            </button>
          </div>
        </div>
      `).join('');
    } else {
      myEventsEl.innerHTML = '<p style="color:var(--text-muted)">You haven\'t hosted any events yet. <a href="create-event.html" style="color:var(--primary);font-weight:700;">Create one →</a></p>';
    }
  }

  // QR Attendance Scanner (Admin or Organizer)
  if (user.role === 'admin' || user.role === 'organizer') {
    const scannerLink = document.getElementById('scanner-link');
    if (scannerLink) scannerLink.style.display = 'flex';
    renderQRScannerTable(allBookings);
  }

  // Admin Panel
  if (user.role === 'admin') {
    const adminLink = document.getElementById('admin-link');
    if (adminLink) adminLink.style.display = 'flex';

    const allUsers = JSON.parse(localStorage.getItem('users')) || [];
    const studentsOnly = allUsers.filter(u => u.role !== 'admin');
    const helpTickets = JSON.parse(localStorage.getItem('helpTickets')) || [];
    const openTickets = helpTickets.filter(t => t.status !== 'Resolved').length;

    setEl('admin-total-students', studentsOnly.length);
    setEl('admin-total-events', events.length);
    setEl('admin-total-bookings', allBookings.length);
    setEl('admin-open-tickets', openTickets);

    renderAdminAnalytics(studentsOnly);
    renderAdminStudents();
    renderAdminEvents(events);
    renderAdminHelpTickets(helpTickets);
  }
}

// --- BOOKING CARD HTML ---
function bookingItemHTML(b, showCancel = false) {
  const dateStr = new Date(b.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const imgUrl = b.eventImage || getCategoryDefaultImage('fest');
  const statusHTML = getAttendanceBadgeHTML(b.attendanceStatus);

  return `
    <div class="booking-item">
      <img src="${imgUrl}" alt="${b.eventTitle}" class="booking-thumb" onerror="this.onerror=null;this.src=getFallbackImage('fest','Event')"/>
      <div class="booking-info">
        <h4>${b.eventTitle}</h4>
        <p><i class="fas fa-calendar" style="color:var(--primary)"></i> ${dateStr} · ${b.eventTime} · <strong>${b.eventCampus || 'Campus'}</strong></p>
        <p><i class="fas fa-map-marker-alt" style="color:var(--primary)"></i> ${b.eventVenue}, ${formatCityName(b.eventCity)}</p>
        <p><i class="fas fa-receipt" style="color:var(--secondary)"></i> ${b.paymentMethod || 'Online'} · TXN: <code>${b.transactionId || b.id}</code></p>
      </div>
      <div class="booking-meta">
        <div class="booking-price">${b.totalAmount === 0 ? 'Free' : `₹${b.totalAmount.toLocaleString('en-IN')}`}</div>
        <div class="booking-tickets">${b.tickets} ticket(s) · ${b.regId || ''}</div>
        ${statusHTML}
        <div class="booking-actions">
          <button onclick="viewQRPass('${b.id}')" class="btn btn-primary btn-sm">
            <i class="fas fa-qrcode"></i> View QR Pass
          </button>
          ${showCancel && b.attendanceStatus === 'pending' ? `
            <button onclick="cancelBooking('${b.id}')" class="btn btn-outline btn-sm" style="color:var(--danger);border-color:#FECACA;">
              <i class="fas fa-times"></i> Cancel
            </button>
          ` : ''}
        </div>
      </div>
    </div>`;
}

// --- QR SCANNER FUNCTIONS ---
function scanTicketByInput(action) {
  const inp = document.getElementById('scanner-ticket-input');
  const val = (inp?.value || '').trim();
  if (!val) {
    showToast('Please enter a Booking ID or QR Token.', 'error');
    return;
  }
  markAttendance(val, action);
  inp.value = '';
}

function renderQRScannerTable(allBookings) {
  const tbody = document.getElementById('scanner-bookings-table');
  if (!tbody) return;

  if (allBookings.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No student bookings yet.</td></tr>';
    return;
  }

  tbody.innerHTML = allBookings.slice().reverse().map(b => `
    <tr>
      <td><strong>${b.id}</strong><br/><small style="color:var(--text-muted)">${b.qrToken}</small></td>
      <td><strong>${b.userName}</strong><br/><small style="color:var(--primary)">${b.regId || 'N/A'}</small></td>
      <td>${b.course || 'N/A'}<br/><small style="color:var(--text-muted)">${b.year || ''}</small></td>
      <td>${b.eventTitle}</td>
      <td>${getAttendanceBadgeHTML(b.attendanceStatus)}</td>
      <td>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
          ${b.attendanceStatus === 'pending' ? `
            <button class="btn btn-success btn-sm" onclick="markAttendance('${b.id}','checkin')">Check-In</button>
          ` : ''}
          ${b.attendanceStatus === 'present' ? `
            <button class="btn btn-primary btn-sm" onclick="markAttendance('${b.id}','checkout')">Mark Leave</button>
          ` : ''}
          <button class="btn btn-outline btn-sm" onclick="viewQRPass('${b.id}')">QR</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// --- ADMIN: YEARLY & COURSE-WISE ANALYTICS ---
function renderAdminAnalytics(students) {
  const yearEl = document.getElementById('admin-year-summary');
  const courseEl = document.getElementById('admin-course-summary');
  if (!yearEl || !courseEl) return;

  const yearCounts = {};
  const courseCounts = {};

  students.forEach(s => {
    const y = s.year || 'Unspecified';
    const c = s.course || 'Other';
    yearCounts[y] = (yearCounts[y] || 0) + 1;
    courseCounts[c] = (courseCounts[c] || 0) + 1;
  });

  yearEl.innerHTML = '<span style="font-size:0.82rem;font-weight:700;color:var(--text-muted);align-self:center;">Yearly-Wise:</span>' +
    Object.entries(yearCounts).map(([y, count]) => `<div class="analytics-chip">${y}: <strong>${count}</strong></div>`).join('');

  courseEl.innerHTML = '<span style="font-size:0.82rem;font-weight:700;color:var(--text-muted);align-self:center;">Course-Wise:</span>' +
    Object.entries(courseCounts).map(([c, count]) => `<div class="analytics-chip">${c}: <strong>${count}</strong></div>`).join('');
}

// --- ADMIN: FILTERABLE STUDENTS TABLE ---
function renderAdminStudents() {
  const tbody = document.getElementById('admin-users-table');
  if (!tbody) return;

  const search = (document.getElementById('admin-student-search')?.value || '').toLowerCase();
  const courseFilter = document.getElementById('admin-filter-course')?.value || '';
  const yearFilter = document.getElementById('admin-filter-year')?.value || '';

  const allUsers = JSON.parse(localStorage.getItem('users')) || [];
  const allBookings = JSON.parse(localStorage.getItem('bookings')) || [];

  let filtered = allUsers.filter(u => u.role !== 'admin');

  if (search) {
    filtered = filtered.filter(u =>
      u.name.toLowerCase().includes(search) ||
      (u.regId || '').toLowerCase().includes(search) ||
      u.email.toLowerCase().includes(search)
    );
  }
  if (courseFilter) filtered = filtered.filter(u => u.course === courseFilter);
  if (yearFilter) filtered = filtered.filter(u => u.year === yearFilter);

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">No students match the selected course/year filter.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(u => {
    const uBookings = allBookings.filter(b => b.userId === u.id).length;
    return `
      <tr>
        <td><strong>${u.name}</strong><br/><small style="color:var(--text-muted)">${u.email}</small></td>
        <td><code>${u.regId || 'N/A'}</code></td>
        <td>${u.course || 'N/A'}</td>
        <td><span class="user-role-badge" style="margin-top:0;">${u.year || 'N/A'}</span></td>
        <td>${u.college || 'N/A'}</td>
        <td><strong>${uBookings}</strong></td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteUser('${u.id}')">
            <i class="fas fa-user-minus"></i> Remove
          </button>
        </td>
      </tr>`;
  }).join('');
}

// --- ADMIN: EVENTS TABLE ---
function renderAdminEvents(events) {
  const evTable = document.getElementById('admin-events-table');
  if (!evTable) return;

  evTable.innerHTML = events.map(ev => `
    <tr>
      <td><strong>${ev.title}</strong></td>
      <td>${ev.campus || 'City'}</td>
      <td>${new Date(ev.date).toLocaleDateString('en-IN')}</td>
      <td>${formatCityName(ev.city)}</td>
      <td>${ev.price === 0 ? 'Free' : `₹${ev.price}`}</td>
      <td>${(ev.seats - ev.bookedSeats).toLocaleString()} / ${ev.seats.toLocaleString()}</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deleteEvent('${ev.id}')">
          <i class="fas fa-trash"></i> Delete
        </button>
      </td>
    </tr>`).join('');
}

// --- ADMIN: HELP TICKETS TABLE ---
function renderAdminHelpTickets(tickets) {
  const tbody = document.getElementById('admin-help-table');
  if (!tbody) return;

  if (tickets.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No technical help tickets yet.</td></tr>';
    return;
  }

  tbody.innerHTML = tickets.slice().reverse().map(t => `
    <tr>
      <td><strong>${t.id}</strong></td>
      <td>${t.name}<br/><small style="color:var(--text-muted)">${t.contact}</small></td>
      <td>${t.category}<br/><small>Priority: ${t.priority}</small></td>
      <td>${t.description}</td>
      <td><span class="ticket-status-pill ${t.status === 'Resolved' ? 'ticket-resolved' : 'ticket-open'}">${t.status}</span></td>
      <td>
        ${t.status !== 'Resolved' ? `
          <button class="btn btn-success btn-sm" onclick="resolveHelpTicket('${t.id}')">Mark Resolved</button>
        ` : '<span style="color:var(--success);font-weight:700;">Resolved</span>'}
      </td>
    </tr>
  `).join('');
}

function resolveHelpTicket(ticketId) {
  let tickets = JSON.parse(localStorage.getItem('helpTickets')) || [];
  tickets = tickets.map(t => t.id === ticketId ? { ...t, status: 'Resolved' } : t);
  localStorage.setItem('helpTickets', JSON.stringify(tickets));
  showToast(`Ticket ${ticketId} marked as Resolved.`, 'success');
  loadDashboard();
}

function deleteUser(userId) {
  if (!confirm('Remove this registered user?')) return;
  let users = JSON.parse(localStorage.getItem('users')) || [];
  users = users.filter(u => u.id !== userId);
  localStorage.setItem('users', JSON.stringify(users));
  showToast('User removed.', 'info');
  loadDashboard();
}

function setEl(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
