/* =====================================================
 * THE YARD EXPERIENCE
 * FRONTEND ENGINE V12 (FULLY WORKING)
 * ===================================================== */

/* ================================
 * CONFIGURATION
 * ================================ */

// ⚠️ UPDATE THIS WITH YOUR DEPLOYED URL ⚠️
const YARD_API = 'https://script.google.com/macros/s/AKfycbyMx52izQ6z6TQ3A4lKQwqDdESAvfKDMWKqSAjzl2XnenW_SmGxGURoVHaD3nrx_enC/exec';
const YARD_WHATSAPP = '260976139108';
const MIN_GUESTS = 10;

let currentQuote = null;

console.log('🍊 THE YARD EXPERIENCE FRONTEND ONLINE');

/* ================================
 * PACKAGE DATABASE
 * ================================ */

const PACKAGES = {
  starter: {
    name: 'Yard Starter Experience',
    service: 2000,
    stock: 5000,
    team: '2 Bartenders + 1 Waitress',
    hours: '4 Hours'
  },
  signature: {
    name: 'Yard Signature Experience',
    service: 5000,
    stock: 9000,
    team: '4 Bartenders + 4 Waitresses',
    hours: '4+ Hours'
  },
  premium: {
    name: 'Yard Premium Experience',
    service: 8000,
    stock: 15000,
    team: '4 Bartenders + 7 Waitresses',
    hours: '5+ Hours'
  }
};

/* ================================
 * GUEST COUNTER
 * ================================ */

window.changeGuests = function(delta) {
  const display = document.getElementById('guestDisplay');
  const hidden = document.getElementById('guests');

  if (!display || !hidden) {
    console.error('Guest counter elements missing');
    return;
  }

  let value = parseInt(display.textContent, 10) || MIN_GUESTS;
  value = Math.max(MIN_GUESTS, value + delta);

  display.textContent = value;
  hidden.value = value;
};

/* ================================
 * SELECT PACKAGE
 * ================================ */

function selectPackage(guests) {
  guests = Number(guests);

  if (guests <= 50) return PACKAGES.starter;
  if (guests <= 100) return PACKAGES.signature;

  return PACKAGES.premium;
}

/* ================================
 * VALIDATION
 * ================================ */

function validateForm() {
  if (!getValue('name')) return 'Please enter your name.';
  if (!getValue('phone')) return 'Please enter your WhatsApp number.';
  if (!getValue('event')) return 'Please select an event type.';
  if (!getValue('date')) return 'Please select an event date.';
  if (!getValue('venue')) return 'Please enter a venue.';
  return null;
}

/* ================================
 * GENERATE QUOTATION
 * ================================ */

window.generateQuote = function() {
  const error = validateForm();
  if (error) {
    alert(error);
    return null;
  }

  const name = getValue('name');
  const phone = getValue('phone');
  const email = getValue('email');
  const event = getValue('event');
  const guests = Number(getValue('guests'));
  const date = getValue('date');
  const venue = getValue('venue');
  const referral = getValue('referral');

  const pack = selectPackage(guests);

  const subtotal = pack.service + pack.stock;

  let discount = 0;

  if (referral) {
    const code = referral.toUpperCase();

    if (code.includes('YARD') || code.includes('VIP')) {
      discount = subtotal * 0.10;
    }
  }

  const total = subtotal - discount;

  currentQuote = {
    bookingID: 'YD-BKG-' + Date.now(),
    name,
    phone,
    email,
    event,
    guests,
    date,
    venue,
    package: pack.name,
    service: pack.service,
    stock: pack.stock,
    discount,
    total,
    deposit: total * 0.5,
    balance: total * 0.5,
    team: pack.team,
    hours: pack.hours
  };

  displayQuote();

  return currentQuote;
};

/* ================================
 * DISPLAY QUOTE
 * ================================ */

function displayQuote() {
  if (!currentQuote) return;

  const q = currentQuote;

  const box = document.getElementById('quoteContent');

  if (!box) {
    console.error('quoteContent missing');
    return;
  }

  box.innerHTML = `
    <div class="quote-box">
      <h2>🍊 THE YARD EXPERIENCE</h2>

      <p><strong>Client:</strong> ${q.name}</p>
      <p><strong>Event:</strong> ${q.event}</p>
      <p><strong>Guests:</strong> ${q.guests}</p>
      <p><strong>Venue:</strong> ${q.venue}</p>

      <hr>

      <p>Service: ZMW ${money(q.service)}</p>
      <p>Stock: ZMW ${money(q.stock)}</p>
      <p>Discount: ZMW ${money(q.discount)}</p>

      <div class="total">TOTAL: ZMW ${money(q.total)}</div>

      <p>Deposit: ZMW ${money(q.deposit)}</p>
      <p>Balance: ZMW ${money(q.balance)}</p>

      <p>${q.team}<br>${q.hours}</p>
    </div>
  `;

  const result = document.getElementById('quotationResult');

  if (result) {
    result.classList.remove('hidden');
    result.scrollIntoView({ behavior: 'smooth' });
  }
}

/* ================================
 * SAVE BOOKING - FIXED VERSION
 * ================================ */

window.saveQuotation = function() {
  try {
    if (!currentQuote) {
      alert('Please create a quotation first.');
      return;
    }

    // Get form data
    const name = document.getElementById('name')?.value || '';
    const email = document.getElementById('email')?.value || '';
    const phone = document.getElementById('phone')?.value || '';
    const event = document.getElementById('event')?.value || '';
    const date = document.getElementById('date')?.value || '';
    const venue = document.getElementById('venue')?.value || '';
    const guests = document.getElementById('guests')?.value || '';

    // Disable button and show loading
    const button = document.querySelector('.btn-primary[onclick*="saveQuotation"]') || 
                   document.querySelector('button[onclick*="saveQuotation"]');
    if (button) {
      button.textContent = '⏳ Processing...';
      button.disabled = true;
    }

    console.log('📤 Sending booking...');
    console.log('📤 Data:', { name, email, phone, event, date, venue, guests });

    // Create unique callback name
    const callbackName = 'jsonp_callback_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    
    // Build URL
    const url = YARD_API + 
      '?callback=' + encodeURIComponent(callbackName) +
      '&action=booking' +
      '&name=' + encodeURIComponent(name) +
      '&email=' + encodeURIComponent(email) +
      '&phone=' + encodeURIComponent(phone) +
      '&event=' + encodeURIComponent(event) +
      '&date=' + encodeURIComponent(date) +
      '&venue=' + encodeURIComponent(venue) +
      '&guests=' + encodeURIComponent(guests) +
      '&package=' + encodeURIComponent(currentQuote.package || '') +
      '&price=' + encodeURIComponent(currentQuote.total || 0);

    console.log('📤 URL:', url);

    // Create script element
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    
    let isResolved = false;
    
    // Cleanup function
    function cleanup() {
      if (isResolved) return;
      isResolved = true;
      
      if (window[callbackName]) {
        delete window[callbackName];
      }
      
      if (script.parentNode) {
        document.body.removeChild(script);
      }
      
      if (button) {
        button.textContent = '📅 BOOK NOW';
        button.disabled = false;
      }
    }
    
    // Success callback
    window[callbackName] = function(response) {
      console.log('✅ API RESPONSE:', response);
      
      if (response && response.success) {
        alert('🍊 Booking confirmed!\n\nBooking ID: ' + (response.bookingID || 'N/A'));
        // Optionally reset the form
        // document.getElementById('bookingForm').reset();
      } else {
        alert('❌ Booking failed:\n' + (response?.error || 'Unknown error'));
      }
      
      cleanup();
    };
    
    // Error handling
    script.onerror = function() {
      console.error('❌ Script loading failed');
      alert('❌ Failed to connect to server. Please check:\n1. Internet connection\n2. API URL is correct\n3. Google Script is deployed');
      cleanup();
    };
    
    // Timeout
    const timeoutId = setTimeout(function() {
      if (!isResolved) {
        console.error('❌ Request timed out after 15 seconds');
        alert('❌ Request timed out. Please try again.');
        cleanup();
      }
    }, 15000);
    
    // Store timeout for cleanup
    window[callbackName]._timeout = timeoutId;
    
    // Add script to page
    document.body.appendChild(script);
    
    console.log('📤 Script added to page, waiting for response...');
    
  } catch (error) {
    console.error('❌ Error:', error);
    alert('❌ Error: ' + (error.message || 'Unknown error'));
    
    // Reset button
    const button = document.querySelector('.btn-primary[onclick*="saveQuotation"]') || 
                   document.querySelector('button[onclick*="saveQuotation"]');
    if (button) {
      button.textContent = '📅 BOOK NOW';
      button.disabled = false;
    }
  }
};

/* ================================
 * WHATSAPP
 * ================================ */

window.sendWhatsApp = function() {
  if (!currentQuote) {
    alert('Generate quotation first');
    return;
  }

  const q = currentQuote;

  const message = `
🍊 THE YARD EXPERIENCE

Client: ${q.name}
Event: ${q.event}
Guests: ${q.guests}
Venue: ${q.venue}

Investment: ZMW ${money(q.total)}

THE YARD MOBILE COCKTAIL BAR
#theyardzm
`;

  window.open(
    'https://wa.me/' + YARD_WHATSAPP + '?text=' + encodeURIComponent(message)
  );
};

/* ================================
 * HELPERS
 * ================================ */

function getValue(id) {
  const element = document.getElementById(id);
  return element ? element.value : '';
}

function money(value) {
  return Number(value).toLocaleString('en-ZM');
}

/* ================================
 * INIT - Debug
 * ================================ */

console.log('✅ All functions loaded successfully!');
console.log('✅ API URL:', YARD_API);
console.log('✅ changeGuests:', typeof window.changeGuests);
console.log('✅ generateQuote:', typeof window.generateQuote);
console.log('✅ saveQuotation:', typeof window.saveQuotation);
console.log('✅ sendWhatsApp:', typeof window.sendWhatsApp);