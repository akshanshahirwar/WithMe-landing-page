// ── FIREBASE WAITLIST BACKEND (IMPROVED VERSION)
// Firebase config is loaded from firebase-config.js and should stay private.
if (typeof firebaseConfig === 'undefined') {
  throw new Error('Missing firebaseConfig. Add firebase-config.js with your Firebase settings.');
}

(function() {
  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();

  // ── CONFIGURATION ──
  const RATE_LIMIT_MS = 3000; // 3 seconds between submissions
  const TIMEOUT_MS = 10000; // 10 seconds for request timeout
  let lastSubmitTime = 0;

  // ── EMAIL VALIDATION (RFC 5322 Simplified) ──
  function validateEmail(email) {
    // Length check
    if (!email || email.length > 254) return false;
    
    // RFC 5322 simplified regex
    // Allows: user@domain.com, user.name@domain.co.uk, etc.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailRegex.test(email);
  }

  // ── RATE LIMITING ──
  function checkRateLimit() {
    const now = Date.now();
    if (now - lastSubmitTime < RATE_LIMIT_MS) {
      return false;
    }
    lastSubmitTime = now;
    return true;
  }

  // ── ERROR HANDLER ──
  function handleError(err, note, btn, inp) {
    console.error('Firestore error:', err);
    
    let errorMessage = 'Something went wrong. Try again in a moment.';
    
    // Specific error handling
    if (err.code === 'permission-denied') {
      errorMessage = 'Access denied. Please check your connection.';
    } else if (err.code === 'unavailable') {
      errorMessage = 'Service temporarily unavailable. Try again soon.';
    } else if (err.code === 'unauthenticated') {
      errorMessage = 'Authentication failed. Please refresh and try again.';
    } else if (err.code === 'invalid-argument') {
      errorMessage = 'Invalid data. Please check your email and try again.';
    }
    
    note.textContent = errorMessage;
    note.style.color = 'rgba(255,140,100,.9)';
    btn.disabled = false;
    inp.disabled = false;
  }

  // ── MAIN HANDLER ──
  async function handleJoin() {
    const inp = document.getElementById('emailInput');
    const btn = document.getElementById('joinBtn');
    const note = document.getElementById('ctaNote');
    
    if (!inp || !btn || !note) {
      console.error('Required form elements not found');
      return;
    }

    const email = inp.value.trim().toLowerCase(); // Normalize email

    // ── VALIDATION ──
    if (!validateEmail(email)) {
      inp.style.borderColor = 'rgba(232,149,109,.7)';
      inp.style.background = 'rgba(232,149,109,.1)';
      note.textContent = 'Please enter a valid email address (e.g., user@example.com).';
      note.style.color = 'rgba(255,140,100,.9)';
      
      setTimeout(() => {
        inp.style.borderColor = '';
        inp.style.background = '';
        note.textContent = 'No spam. No newsletters. Just one email when it\'s time.';
        note.style.color = '';
      }, 2200);
      return;
    }

    // ── RATE LIMITING ──
    if (!checkRateLimit()) {
      note.textContent = 'Please wait a moment before submitting again.';
      note.style.color = 'rgba(255,140,100,.9)';
      return;
    }

    // ── DISABLE FORM ──
    btn.disabled = true;
    inp.disabled = true;
    note.textContent = 'Saving your spot…';
    note.style.color = 'rgba(255,255,255,.7)';

    // ── TIMEOUT HANDLER ──
    let timeoutId = setTimeout(() => {
      note.textContent = 'Request timed out. Please try again.';
      note.style.color = 'rgba(255,140,100,.9)';
      btn.disabled = false;
      inp.disabled = false;
    }, TIMEOUT_MS);

    try {
      // ── SUBMIT TO FIRESTORE ──
      await db.collection('waitlist').add({
        email: email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        source: window.location.href,
      });

      clearTimeout(timeoutId);

      // ── SUCCESS STATE ──
      inp.value = '';
      inp.placeholder = '✓ You\'re on the list!';
      inp.style.borderColor = 'rgba(255,255,255,.5)';
      note.textContent = 'Welcome. One honest email when it\'s time. 🤍';
      note.style.color = 'rgba(255,255,255,.7)';

      // ── RESET FORM AFTER DELAY ──
      setTimeout(() => {
        inp.placeholder = 'Enter your email';
        inp.style.borderColor = '';
      }, 3000);

    } catch (err) {
      clearTimeout(timeoutId);
      handleError(err, note, btn, inp);
    }
  }

  // ── EVENT LISTENERS ──
  const joinBtn = document.getElementById('joinBtn');
  const emailInput = document.getElementById('emailInput');

  if (joinBtn) {
    joinBtn.addEventListener('click', handleJoin);
  }

  if (emailInput) {
    emailInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleJoin();
      }
    });
  }

  // ── EXPORT FOR TESTING ──
  window.validateEmail = validateEmail;
  window.checkRateLimit = checkRateLimit;
})();
