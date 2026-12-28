/* ========================================
   AUTH.JS — Login, Student Register, Seed v2
======================================== */

// --- HELPER: Show Toast Notification ---
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const icons = {
    success: 'fa-check-circle',
    error: 'fa-times-circle',
    info: 'fa-info-circle'
  };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> <span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// --- REGISTER ---
function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const regId = document.getElementById('reg-regid').value.trim().toUpperCase();
  const course = document.getElementById('reg-course').value;
  const year = document.getElementById('reg-year').value;
  const college = document.getElementById('reg-college').value;
  const role = document.getElementById('reg-role').value;
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const errEl = document.getElementById('reg-error');

  errEl.classList.add('hidden');

  if (password.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.';
    errEl.classList.remove('hidden');
    return;
  }

  let users = JSON.parse(localStorage.getItem('users')) || [];
  if (users.find(u => u.email === email)) {
    errEl.textContent = 'This email is already registered. Please login.';
    errEl.classList.remove('hidden');
    return;
  }

  const newUser = {
    id: 'usr-' + Date.now(),
    name,
    regId: regId || 'EMS-' + Math.floor(10000 + Math.random() * 90000),
    course,
    year,
    college,
    role,
    email,
    password,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  localStorage.setItem('currentUser', JSON.stringify(newUser));

  showToast(`Welcome, ${name}! Registration successful.`, 'success');
  setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
}

// --- LOGIN ---
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');

  errEl.classList.add('hidden');

  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    errEl.textContent = 'Invalid email or password. Try admin@ems.in / admin123 or aarav@lpu.in / student123';
    errEl.classList.remove('hidden');
    return;
  }

  localStorage.setItem('currentUser', JSON.stringify(user));
  showToast(`Welcome back, ${user.name}!`, 'success');
  setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
}

// --- LOGOUT ---
function logout() {
  localStorage.removeItem('currentUser');
  showToast('Logged out successfully.', 'info');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 700);
}

// --- UPDATE NAV UI ---
function updateNavUI() {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const loginEl = document.getElementById('nav-login');
  const dashEl = document.getElementById('nav-dashboard');
  const logoutEl = document.getElementById('nav-logout');

  if (user) {
    if (loginEl) loginEl.classList.add('hidden');
    if (dashEl) dashEl.classList.remove('hidden');
    if (logoutEl) {
      logoutEl.classList.remove('hidden');
      logoutEl.onclick = (e) => { e.preventDefault(); logout(); };
    }
  } else {
    if (loginEl) loginEl.classList.remove('hidden');
    if (dashEl) dashEl.classList.add('hidden');
    if (logoutEl) logoutEl.classList.add('hidden');
  }
}

// --- SEED / UPGRADE DATA FOR EMS v2.0 ---
(function seedEMSData() {
  const version = localStorage.getItem('ems_version');
  if (version === '2.0') return;

  const defaultUsers = [
    {
      id: 'admin-001',
      name: 'System Admin',
      regId: 'ADMIN-001',
      course: 'Administration',
      year: 'PG / Alumni',
      college: 'EMS Headquarters',
      role: 'admin',
      email: 'admin@ems.in',
      password: 'admin123',
      createdAt: '2026-01-01T00:00:00.000Z'
    },
    {
      id: 'stu-101',
      name: 'Aarav Sharma',
      regId: 'LPU12204512',
      course: 'B.Tech CSE',
      year: '3rd Year',
      college: 'LPU',
      role: 'student',
      email: 'aarav@lpu.in',
      password: 'student123',
      createdAt: '2026-02-10T00:00:00.000Z'
    },
    {
      id: 'stu-102',
      name: 'Priya Verma',
      regId: 'DU2301984',
      course: 'B.Com',
      year: '2nd Year',
      college: 'DU',
      role: 'student',
      email: 'priya@du.ac.in',
      password: 'student123',
      createdAt: '2026-02-12T00:00:00.000Z'
    },
    {
      id: 'stu-103',
      name: 'Rohan Deshmukh',
      regId: 'IITB240081',
      course: 'B.Tech ECE',
      year: '1st Year',
      college: 'IIT Mumbai',
      role: 'student',
      email: 'rohan@iitb.ac.in',
      password: 'student123',
      createdAt: '2026-02-15T00:00:00.000Z'
    },
    {
      id: 'stu-104',
      name: 'Sneha Nair',
      regId: 'LPU12109921',
      course: 'MBA',
      year: '4th Year',
      college: 'LPU',
      role: 'student',
      email: 'sneha@lpu.in',
      password: 'student123',
      createdAt: '2026-02-18T00:00:00.000Z'
    },
    {
      id: 'stu-105',
      name: 'Kabir Mehta',
      regId: 'DU2105510',
      course: 'BCA',
      year: '3rd Year',
      college: 'DU',
      role: 'organizer',
      email: 'kabir@du.ac.in',
      password: 'student123',
      createdAt: '2026-02-20T00:00:00.000Z'
    }
  ];

  // Preserve any custom users added earlier, merge with seeded v2 users
  const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
  const mergedUsers = [...defaultUsers];
  existingUsers.forEach(eu => {
    if (eu.email && eu.email !== 'admin@eventhub.com' && !mergedUsers.some(mu => mu.email === eu.email)) {
      mergedUsers.push({
        ...eu,
        regId: eu.regId || 'EMS-' + eu.id.slice(-5),
        course: eu.course || 'B.Tech CSE',
        year: eu.year || '2nd Year',
        college: eu.college || 'Other College'
      });
    }
  });
  localStorage.setItem('users', JSON.stringify(mergedUsers));

  // Clear v1 old event list so fresh college + 15-city events load
  localStorage.removeItem('events');

  // Seed initial bookings with QR tokens for demo
  const existingBookings = JSON.parse(localStorage.getItem('bookings')) || [];
  if (existingBookings.length === 0) {
    const sampleBookings = [
      {
        id: 'bk-1001',
        qrToken: 'EMS-QR-1001',
        userId: 'stu-101',
        userName: 'Aarav Sharma',
        regId: 'LPU12204512',
        course: 'B.Tech CSE',
        year: '3rd Year',
        college: 'LPU',
        eventId: 'e-lpu-1',
        eventTitle: 'LPU YouthVibe 2026 Cultural & Tech Fest',
        eventCampus: 'LPU',
        eventDate: '2026-12-20',
        eventTime: '10:00',
        eventVenue: 'Baldev Raj Mittal Unipolis, LPU',
        eventCity: 'jalandhar',
        eventImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
        tickets: 1,
        totalAmount: 299,
        pricePerTicket: 299,
        paymentMethod: 'UPI (GPay)',
        transactionId: 'TXN982341001',
        bookedAt: '2026-12-01T09:30:00.000Z',
        status: 'confirmed',
        attendanceStatus: 'present',
        checkInTime: '2026-12-20T09:45:00.000Z',
        checkOutTime: null
      },
      {
        id: 'bk-1002',
        qrToken: 'EMS-QR-1002',
        userId: 'stu-102',
        userName: 'Priya Verma',
        regId: 'DU2301984',
        course: 'B.Com',
        year: '2nd Year',
        college: 'DU',
        eventId: 'e-du-1',
        eventTitle: 'DU Crossroads Annual College Fest',
        eventCampus: 'DU',
        eventDate: '2026-12-22',
        eventTime: '11:00',
        eventVenue: 'SRCC North Campus, Delhi University',
        eventCity: 'delhi',
        eventImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
        tickets: 1,
        totalAmount: 0,
        pricePerTicket: 0,
        paymentMethod: 'Free Student Pass',
        transactionId: 'FREE-DU-1002',
        bookedAt: '2026-12-02T11:15:00.000Z',
        status: 'confirmed',
        attendanceStatus: 'pending',
        checkInTime: null,
        checkOutTime: null
      }
    ];
    localStorage.setItem('bookings', JSON.stringify(sampleBookings));
  }

  // Seed 1 sample help ticket
  const existingTickets = JSON.parse(localStorage.getItem('helpTickets')) || [];
  if (existingTickets.length === 0) {
    localStorage.setItem('helpTickets', JSON.stringify([
      {
        id: 'HELP-2041',
        name: 'Rohan Deshmukh',
        contact: 'IITB240081 (rohan@iitb.ac.in)',
        category: 'QR Attendance / Leave',
        priority: 'Normal',
        description: 'Need confirmation on whether QR exit scan is mandatory after IIT Mumbai Techfest workshop.',
        status: 'Open',
        createdAt: '2026-12-10T10:00:00.000Z'
      }
    ]));
  }

  localStorage.setItem('ems_version', '2.0');
})();
