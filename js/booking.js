/* =====================================================
   BOOKING.JS — Payment Gateway + QR Attendance & Leave
===================================================== */

let currentBookingEventId = null;
let ticketCount = 1;
let selectedPaymentMethod = 'upi';

// --- ENSURE MODALS EXIST ON ANY PAGE ---
function ensureBookingModals() {
  if (document.getElementById('booking-modal')) return;

  const modalHTML = `
    <div id="modal-overlay" class="modal-overlay hidden" onclick="closeAllModals()"></div>

    <!-- BOOKING + PAYMENT GATEWAY MODAL -->
    <div id="booking-modal" class="modal hidden">
      <button class="modal-close" onclick="closeAllModals()"><i class="fas fa-times"></i></button>
      <h2 id="modal-event-title">Event Checkout</h2>
      <div id="modal-event-details" class="modal-details"></div>

      <form id="booking-form" onsubmit="confirmBooking(event)">
        <div class="form-row">
          <div class="form-group">
            <label>Number of Tickets</label>
            <div class="ticket-counter">
              <button type="button" onclick="changeTickets(-1)">-</button>
              <span id="ticket-count">1</span>
              <button type="button" onclick="changeTickets(1)">+</button>
            </div>
          </div>
          <div class="form-group">
            <label>Total Payable</label>
            <div id="total-amount" class="price-display">₹0</div>
          </div>
        </div>

        <!-- PAYMENT GATEWAY SECTION -->
        <div id="payment-gateway-box">
          <label style="display:block;font-size:0.84rem;font-weight:700;color:var(--text-secondary);margin-bottom:0.5rem;">
            <i class="fas fa-lock" style="color:var(--secondary)"></i> Secure Payment Gateway
          </label>
          <div class="payment-methods">
            <button type="button" class="pay-method-btn active" id="pm-upi" onclick="selectPaymentMethod('upi')">
              <i class="fas fa-mobile-screen"></i> UPI / GPay
            </button>
            <button type="button" class="pay-method-btn" id="pm-card" onclick="selectPaymentMethod('card')">
              <i class="fas fa-credit-card"></i> Debit/Credit Card
            </button>
            <button type="button" class="pay-method-btn" id="pm-net" onclick="selectPaymentMethod('netbanking')">
              <i class="fas fa-building-columns"></i> NetBanking
            </button>
          </div>

          <div id="panel-upi" class="payment-panel">
            <div class="form-group" style="margin-bottom:0;">
              <label>UPI ID (PhonePe / GPay / Paytm)</label>
              <input type="text" id="pay-upi-id" placeholder="e.g. aarav@okaxis" value="student@upi"/>
            </div>
          </div>

          <div id="panel-card" class="payment-panel hidden">
            <div class="form-group">
              <label>Card Number</label>
              <input type="text" id="pay-card-num" placeholder="4532 •••• •••• 8841" maxlength="19"/>
            </div>
            <div class="form-row">
              <div class="form-group" style="margin-bottom:0;">
                <label>Expiry (MM/YY)</label>
                <input type="text" id="pay-card-exp" placeholder="12/29" maxlength="5"/>
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label>CVV</label>
                <input type="password" id="pay-card-cvv" placeholder="•••" maxlength="3"/>
              </div>
            </div>
          </div>

          <div id="panel-net" class="payment-panel hidden">
            <div class="form-group" style="margin-bottom:0;">
              <label>Select Bank</label>
              <select id="pay-bank">
                <option value="State Bank of India">State Bank of India (SBI)</option>
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="Axis Bank">Axis Bank</option>
                <option value="Punjab National Bank">Punjab National Bank</option>
              </select>
            </div>
          </div>
        </div>

        <button type="submit" id="pay-submit-btn" class="btn btn-primary full-width">
          <i class="fas fa-shield-check"></i> Pay &amp; Generate QR Pass
        </button>
      </form>
    </div>

    <!-- DIGITAL QR ATTENDANCE & LEAVE PASS MODAL -->
    <div id="qr-pass-modal" class="modal hidden">
      <button class="modal-close" onclick="closeAllModals()"><i class="fas fa-times"></i></button>
      <h2><i class="fas fa-qrcode" style="color:var(--primary)"></i> Student QR Entry &amp; Leave Pass</h2>
      <div id="qr-pass-content"></div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// --- OPEN BOOKING MODAL ---
function openBookingModal(eventId) {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) {
    showToast('Please login first to book tickets and get your QR Pass.', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 1000);
    return;
  }

  ensureBookingModals();

  const events = getAllEvents();
  const ev = events.find(e => e.id === eventId);
  if (!ev) return;

  currentBookingEventId = eventId;
  ticketCount = 1;
  selectPaymentMethod('upi');

  document.getElementById('modal-event-title').textContent = ev.title;
  const dateStr = new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  document.getElementById('modal-event-details').innerHTML = `
    <p><i class="fas fa-university"></i> <strong>${ev.campus || 'City Venue'}</strong> · ${ev.venue}, ${formatCityName(ev.city)}</p>
    <p><i class="fas fa-calendar"></i> ${dateStr} at ${ev.time}</p>
    <p><i class="fas fa-user-graduate"></i> Attendee: <strong>${user.name}</strong> (${user.regId || 'EMS-USER'} · ${user.course || 'Student'}, ${user.year || ''})</p>
    <p><i class="fas fa-users"></i> Seats Available: <strong>${(ev.seats - ev.bookedSeats).toLocaleString()}</strong></p>
  `;

  document.getElementById('ticket-count').textContent = ticketCount;
  updateTotalAmount(ev.price);

  document.getElementById('payment-gateway-box').classList.toggle('hidden', ev.price === 0);
  document.getElementById('booking-modal').classList.remove('hidden');
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function selectPaymentMethod(method) {
  selectedPaymentMethod = method;
  document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-upi')?.classList.add('hidden');
  document.getElementById('panel-card')?.classList.add('hidden');
  document.getElementById('panel-net')?.classList.add('hidden');

  if (method === 'upi') {
    document.getElementById('pm-upi')?.classList.add('active');
    document.getElementById('panel-upi')?.classList.remove('hidden');
  } else if (method === 'card') {
    document.getElementById('pm-card')?.classList.add('active');
    document.getElementById('panel-card')?.classList.remove('hidden');
  } else {
    document.getElementById('pm-net')?.classList.add('active');
    document.getElementById('panel-net')?.classList.remove('hidden');
  }
}

function closeAllModals() {
  document.getElementById('booking-modal')?.classList.add('hidden');
  document.getElementById('qr-pass-modal')?.classList.add('hidden');
  document.getElementById('modal-overlay')?.classList.add('hidden');
  document.body.style.overflow = '';
  currentBookingEventId = null;
}

function changeTickets(delta) {
  const events = getAllEvents();
  const ev = events.find(e => e.id === currentBookingEventId);
  if (!ev) return;

  const maxSeats = ev.seats - ev.bookedSeats;
  ticketCount = Math.max(1, Math.min(ticketCount + delta, maxSeats, 10));
  document.getElementById('ticket-count').textContent = ticketCount;
  updateTotalAmount(ev.price);
}

function updateTotalAmount(pricePerTicket) {
  const total = pricePerTicket * ticketCount;
  const display = document.getElementById('total-amount');
  const btn = document.getElementById('pay-submit-btn');

  if (total === 0) {
    display.textContent = 'Free';
    if (btn) btn.innerHTML = '<i class="fas fa-qrcode"></i> Confirm Free Pass &amp; Generate QR';
  } else {
    display.textContent = `₹${total.toLocaleString('en-IN')}`;
    if (btn) btn.innerHTML = `<i class="fas fa-lock"></i> Pay ₹${total.toLocaleString('en-IN')} &amp; Get QR Pass`;
  }
}

// --- CONFIRM BOOKING & SIMULATE PAYMENT GATEWAY ---
function confirmBooking(e) {
  e.preventDefault();

  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user || !currentBookingEventId) return;

  const events = getAllEvents();
  const evIndex = events.findIndex(ev => ev.id === currentBookingEventId);
  if (evIndex === -1) return;

  const ev = events[evIndex];
  const seatsLeft = ev.seats - ev.bookedSeats;
  if (ticketCount > seatsLeft) {
    showToast(`Only ${seatsLeft} seats left!`, 'error');
    return;
  }

  const totalAmount = ev.price * ticketCount;
  let paymentLabel = 'Free Student Pass';

  if (totalAmount > 0) {
    if (selectedPaymentMethod === 'upi') {
      const upiId = document.getElementById('pay-upi-id').value.trim();
      if (!upiId || !upiId.includes('@')) {
        showToast('Please enter a valid UPI ID (e.g. name@upi)', 'error');
        return;
      }
      paymentLabel = `UPI (${upiId})`;
    } else if (selectedPaymentMethod === 'card') {
      const cardNum = document.getElementById('pay-card-num').value.trim();
      if (cardNum.length < 12) {
        showToast('Please enter a valid card number.', 'error');
        return;
      }
      paymentLabel = `Card (•••• ${cardNum.slice(-4)})`;
    } else {
      const bank = document.getElementById('pay-bank').value;
      paymentLabel = `NetBanking (${bank})`;
    }
  }

  const btn = document.getElementById('pay-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';

  setTimeout(() => {
    events[evIndex].bookedSeats += ticketCount;
    saveEvents(events);

    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    const newBooking = {
      id: 'bk-' + Date.now().toString().slice(-6),
      qrToken: 'EMS-QR-' + uniqueNum + '-' + Date.now().toString().slice(-3),
      userId: user.id,
      userName: user.name,
      regId: user.regId || 'EMS-' + user.id.slice(-4),
      course: user.course || 'General',
      year: user.year || 'N/A',
      college: user.college || 'EMS',
      eventId: ev.id,
      eventTitle: ev.title,
      eventCampus: ev.campus || 'City Venue',
      eventDate: ev.date,
      eventTime: ev.time,
      eventVenue: ev.venue,
      eventCity: ev.city,
      eventImage: ev.image,
      tickets: ticketCount,
      totalAmount,
      pricePerTicket: ev.price,
      paymentMethod: paymentLabel,
      transactionId: totalAmount === 0 ? `FREE-${uniqueNum}` : `TXN${Date.now().toString().slice(-8)}`,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      attendanceStatus: 'pending',
      checkInTime: null,
      checkOutTime: null
    };

    bookings.push(newBooking);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    btn.disabled = false;
    document.getElementById('booking-modal').classList.add('hidden');
    showToast(`Payment successful! QR Attendance Pass generated.`, 'success');

    if (typeof loadAllEvents === 'function') loadAllEvents();
    if (typeof loadDashboard === 'function') loadDashboard();

    viewQRPass(newBooking.id);
  }, 750);
}

// --- RENDER QR CODE (QRCodeJS + Offline Canvas Fallback) ---
function renderQRCodeElement(containerId, qrText) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';

  if (typeof QRCode !== 'undefined') {
    new QRCode(el, {
      text: qrText,
      width: 176,
      height: 176,
      colorDark: '#0F172A',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M
    });
    return;
  }

  // Deterministic offline fallback canvas QR matrix
  const canvas = document.createElement('canvas');
  canvas.width = 176;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 176, 176);

  const grid = 21;
  const cell = 8;
  const offset = 4;
  let hash = 0;
  for (let i = 0; i < qrText.length; i++) {
    hash = ((hash << 5) - hash + qrText.charCodeAt(i)) | 0;
  }

  const drawFinder = (gx, gy) => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(offset + gx * cell, offset + gy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(offset + (gx + 1) * cell, offset + (gy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(offset + (gx + 2) * cell, offset + (gy + 2) * cell, 3 * cell, 3 * cell);
  };

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const inFinder = (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
      if (inFinder) continue;
      const bit = Math.abs((hash * (r + 3) + (c + 7) * 31) ^ (r * c)) % 3 === 0;
      if (bit) {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }
  drawFinder(0, 0);
  drawFinder(grid - 7, 0);
  drawFinder(0, grid - 7);
  el.appendChild(canvas);
}

// --- VIEW QR PASS MODAL ---
function viewQRPass(bookingId) {
  ensureBookingModals();
  const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
  const b = bookings.find(item => item.id === bookingId);
  if (!b) return;

  const statusBadge = getAttendanceBadgeHTML(b.attendanceStatus);
  const checkInStr = b.checkInTime ? new Date(b.checkInTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Not scanned yet';
  const checkOutStr = b.checkOutTime ? new Date(b.checkOutTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Pending completion';

  const qrPayload = `EMS|ID:${b.id}|TOKEN:${b.qrToken}|REG:${b.regId}|EVENT:${b.eventId}`;

  document.getElementById('qr-pass-content').innerHTML = `
    <div class="qr-pass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.5rem;">
        <span class="card-category" style="background:var(--primary-soft)">${b.eventCampus || 'Campus'}</span>
        ${statusBadge}
      </div>
      <h3 style="margin-bottom:0.25rem;">${b.eventTitle}</h3>
      <p style="font-size:0.86rem;color:var(--text-muted);">${b.eventVenue}, ${formatCityName(b.eventCity)}</p>

      <div class="qr-canvas-box">
        <div id="qr-render-target"></div>
      </div>
      <div style="font-family:monospace;font-size:0.82rem;font-weight:700;color:var(--primary);">${b.qrToken} · ID: ${b.id}</div>

      <div class="qr-meta-grid">
        <div><span>Student Name</span><strong>${b.userName}</strong></div>
        <div><span>Registration ID</span><strong>${b.regId || 'N/A'}</strong></div>
        <div><span>Course &amp; Year</span><strong>${b.course || 'N/A'} (${b.year || ''})</strong></div>
        <div><span>Payment / TXN</span><strong>${b.totalAmount === 0 ? 'Free' : `₹${b.totalAmount}`} · ${b.transactionId}</strong></div>
        <div><span>Entry Check-In</span><strong>${checkInStr}</strong></div>
        <div><span>Exit / Leave Time</span><strong>${checkOutStr}</strong></div>
      </div>

      <div style="display:flex;gap:0.65rem;flex-wrap:wrap;justify-content:center;">
        ${b.attendanceStatus === 'pending' ? `
          <button class="btn btn-success btn-sm" onclick="markAttendance('${b.id}', 'checkin')">
            <i class="fas fa-sign-in-alt"></i> Scan Entry Attendance
          </button>
        ` : ''}
        ${b.attendanceStatus === 'present' ? `
          <button class="btn btn-primary btn-sm" onclick="markAttendance('${b.id}', 'checkout')">
            <i class="fas fa-door-open"></i> Mark Event Completed &amp; Leave
          </button>
        ` : ''}
        <button class="btn btn-outline btn-sm" onclick="window.print()">
          <i class="fas fa-print"></i> Print Pass
        </button>
      </div>
    </div>
  `;

  document.getElementById('qr-pass-modal').classList.remove('hidden');
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  setTimeout(() => renderQRCodeElement('qr-render-target', qrPayload), 40);
}

// --- MARK ATTENDANCE (ENTRY CHECK-IN & EXIT LEAVE) ---
function markAttendance(bookingIdOrToken, action) {
  let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
  const idx = bookings.findIndex(b => b.id === bookingIdOrToken || b.qrToken === bookingIdOrToken);
  if (idx === -1) {
    showToast('Invalid Booking ID or QR Token.', 'error');
    return;
  }

  const now = new Date().toISOString();
  if (action === 'checkin') {
    bookings[idx].attendanceStatus = 'present';
    bookings[idx].checkInTime = bookings[idx].checkInTime || now;
    showToast(`Entry Attendance Marked: ${bookings[idx].userName} (${bookings[idx].regId}) is Present.`, 'success');
  } else if (action === 'checkout') {
    if (!bookings[idx].checkInTime) bookings[idx].checkInTime = now;
    bookings[idx].attendanceStatus = 'left';
    bookings[idx].checkOutTime = now;
    showToast(`Exit Recorded: ${bookings[idx].userName} left after event completion.`, 'success');
  }

  localStorage.setItem('bookings', JSON.stringify(bookings));

  if (!document.getElementById('qr-pass-modal')?.classList.contains('hidden')) {
    viewQRPass(bookings[idx].id);
  }
  if (typeof loadDashboard === 'function') loadDashboard();
}

function getAttendanceBadgeHTML(status) {
  if (status === 'present') {
    return '<span class="attendance-pill att-present"><i class="fas fa-check-circle"></i> Checked In (Present)</span>';
  }
  if (status === 'left') {
    return '<span class="attendance-pill att-left"><i class="fas fa-door-open"></i> Completed &amp; Left</span>';
  }
  return '<span class="attendance-pill att-pending"><i class="fas fa-clock"></i> Pending Entry QR</span>';
}

// --- CANCEL BOOKING ---
function cancelBooking(bookingId) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;

  let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
  const booking = bookings.find(b => b.id === bookingId);
  if (!booking) return;

  const events = getAllEvents();
  const evIndex = events.findIndex(e => e.id === booking.eventId);
  if (evIndex !== -1) {
    events[evIndex].bookedSeats = Math.max(0, events[evIndex].bookedSeats - booking.tickets);
    saveEvents(events);
  }

  bookings = bookings.filter(b => b.id !== bookingId);
  localStorage.setItem('bookings', JSON.stringify(bookings));

  showToast('Booking cancelled and seats restored.', 'info');
  if (typeof loadDashboard === 'function') loadDashboard();
}
