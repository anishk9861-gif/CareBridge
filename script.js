/* CareBridge JavaScript. Every part does ONE job. */

/* ---------- Small helpers ---------- */
function byId(id) { return document.getElementById(id); }
function getAll(selector) { return Array.from(document.querySelectorAll(selector)); }

function matches(text, typed) {
  return typed.toLowerCase().split(' ').every(function (word) { return text.toLowerCase().includes(word); });
}

/* ---------- 1. PAGES: show one page at a time ---------- */
var titles = {
  home: 'CareBridge: Connecting people to better healthcare',
  doctors: 'Doctors | CareBridge',
  hospitals: 'Hospitals near you | CareBridge',
  medicines: 'Your medicines | CareBridge'
};
var currentPage = '';

function showPage() {
  var name = location.hash.replace('#', '');
  if (!titles[name]) name = currentPage || 'home';
  if (name === currentPage) return;
  currentPage = name;

  getAll('.page').forEach(function (page) { page.classList.toggle('active', page.id === name); });
  getAll('nav a').forEach(function (link) {
    if (link.getAttribute('href') === '#' + name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  var announce = byId('announce');
  if (announce) announce.hidden = name !== 'home';
  document.title = titles[name];
  window.scrollTo({ top: 0, behavior: 'instant' });
}

document.documentElement.classList.add('js');
window.addEventListener('hashchange', showPage);
showPage();

/* ---------- 2. SEARCH: hide the cards that do not match ---------- */
function showCount(name, noun, items, filterLabel, hint, countFn) {
  var found = items.filter(countFn || function (item) { return !item.hidden; }).length;
  var countEl = byId('c-' + name);
  var emptyEl = byId('e-' + name);
  if (countEl) countEl.textContent = filterLabel ? found + ' of ' + items.length + ' ' + noun + ' match' : '';
  if (emptyEl) {
    emptyEl.hidden = !(filterLabel && found === 0);
    if (filterLabel && found === 0) emptyEl.textContent = 'No ' + noun + ' match “' + filterLabel + '”. ' + hint;
  }
}

var symptoms = {
  'general physician': 'fever cold cough flu check-up', 'cardiologist': 'heart chest pain blood pressure bp',
  'dermatologist': 'skin rash acne hair fall allergy', 'gastroenterologist': 'stomach digestion acidity loose motion',
  'orthopedic surgeon': 'bone joint back pain fracture knee', 'neurologist': 'headache dizziness migraine nerve',
  'pediatrician': 'child baby kids vaccine', 'gynecologist': 'women pregnancy periods',
  'ent specialist': 'ear nose throat sinus', 'pulmonologist': 'lungs asthma breathing cough',
  'psychiatrist': 'stress anxiety sleep mental health', 'ophthalmologist': 'eye vision',
  'endocrinologist': 'diabetes thyroid hormone sugar', 'dentist': 'tooth teeth gum',
  'urologist': 'kidney stone urine', 'oncologist': 'cancer tumour', 'nephrologist': 'kidney dialysis',
  'general surgeon': 'hernia gallbladder appendix',
  'rheumatologist': 'arthritis lupus joint pain',
  'hematologist': 'blood anaemia',
  'neurosurgeon': 'brain spine surgery',
  'cardiothoracic surgeon': 'heart bypass valve',
  'plastic surgeon': 'burns scar',
  'vascular surgeon': 'varicose veins',
  'pediatric surgeon': 'child surgery',
  'neonatologist': 'newborn baby',
  'infectious disease specialist': 'dengue tuberculosis infection fever',
  'allergist and immunologist': 'allergy immunity',
  'geriatrician': 'elderly old age',
  'emergency medicine specialist': 'accident trauma',
  'anesthesiologist': 'anaesthesia',
  'pain management specialist': 'chronic pain',
  'fertility specialist': 'ivf infertility',
  'sports medicine specialist': 'sports injury',
  'radiologist': 'scan xray mri',
  'pathologist': 'lab test report',
  'rehabilitation medicine specialist': 'rehab stroke recovery',
  'ayurveda doctor': 'ayurvedic',
  'homeopathy doctor': 'homeopathic'
};

var doctorGrid = document.querySelector('#doctors .grid');
getAll('#doctors .doctor').forEach(function (card, index) {
  card.dataset.order = index;
});

function doctorMetric(card, kind) {
  if (kind === 'rating') {
    var rateEl = card.querySelector('.rate');
    return rateEl ? parseFloat(rateEl.textContent.replace(/[^0-9.]/g, '')) || 0 : 0;
  }
  if (kind === 'fee') {
    var feeEl = card.querySelector('.fee');
    return feeEl ? parseFloat(feeEl.textContent.replace(/[^0-9.]/g, '')) || 0 : 0;
  }
  if (kind === 'exp') {
    var mutedEls = card.querySelectorAll('.doctor-top .muted');
    var expText = mutedEls.length > 1 ? mutedEls[1].textContent : '';
    var m = expText.match(/(\d+)\s*years?/i);
    return m ? parseInt(m[1], 10) : 0;
  }
  if (kind === 'name') {
    var nameEl = card.querySelector('h3');
    return nameEl ? nameEl.textContent.replace(/^Dr\.\s*/i, '').trim().toLowerCase() : '';
  }
  return parseInt(card.dataset.order, 10) || 0;
}

function sortDoctors() {
  if (!doctorGrid) return;
  var sortSelect = byId('d-sort');
  var sortBy = sortSelect ? sortSelect.value : 'default';
  var cards = getAll('#doctors .doctor');
  cards.sort(function (a, b) {
    if (sortBy === 'rating-desc') {
      return (doctorMetric(b, 'rating') - doctorMetric(a, 'rating')) || (doctorMetric(b, 'exp') - doctorMetric(a, 'exp'));
    }
    if (sortBy === 'fee-asc') {
      return doctorMetric(a, 'fee') - doctorMetric(b, 'fee');
    }
    if (sortBy === 'fee-desc') {
      return doctorMetric(b, 'fee') - doctorMetric(a, 'fee');
    }
    if (sortBy === 'exp-desc') {
      return doctorMetric(b, 'exp') - doctorMetric(a, 'exp');
    }
    if (sortBy === 'name-asc') {
      return doctorMetric(a, 'name').localeCompare(doctorMetric(b, 'name'));
    }
    return doctorMetric(a, 'order') - doctorMetric(b, 'order');
  });
  cards.forEach(function (card) { doctorGrid.appendChild(card); });
}

function activeDoctorMode() {
  if (byId('f-online') && byId('f-online').checked) return 'online';
  if (byId('f-home') && byId('f-home').checked) return 'home';
  if (byId('f-hospital') && byId('f-hospital').checked) return 'hospital';
  return '';
}

function searchDoctors() {
  sortDoctors();
  var typed = byId('q-doctors').value.trim();
  var mode = activeDoctorMode();
  var cards = getAll('#doctors .doctor');
  cards.forEach(function (card) {
    var text = card.textContent.toLowerCase();
    Object.keys(symptoms).forEach(function (type) {
      if (text.includes(type)) text += ' ' + symptoms[type];
    });
    card.hidden = !matches(text, typed);
  });
  var label = typed || (mode === 'online' ? 'Online' : mode === 'home' ? 'Home visit' : mode === 'hospital' ? 'At hospital' : '');
  showCount('doctors', 'doctors', cards, label, 'Try a name, a specialty like Cardiologist, or a symptom like fever.', function (card) {
    return !card.hidden && (!mode || card.classList.contains(mode));
  });
}

function searchHospitals() {
  var typed = byId('q-hospitals').value.trim();
  var city = byId('h-city').value;
  var cards = getAll('#hospitals .box');
  cards.forEach(function (card) {
    var rightCity = !city || card.getAttribute('data-city') === city;
    card.hidden = !(rightCity && matches(card.textContent, typed));
  });
  var label = typed && city ? typed + ' in ' + city : (typed || city);
  showCount('hospitals', 'hospitals', cards, label, 'Try another city, an area or a service like ICU.');
}

var groups = getAll('#medicines .med-group');
groups.forEach(function (group) {
  group.wasOpen = group.open;
  group.addEventListener('toggle', function () {
    if (!byId('q-medicines').value.trim()) group.wasOpen = group.open;
  });
});

function searchConditions() {
  var typed = byId('q-medicines').value.trim();
  groups.forEach(function (group) {
    var heading = group.querySelector('summary').textContent;
    var found = 0;
    group.querySelectorAll('.med-list li').forEach(function (line) {
      line.hidden = !matches(heading + ' ' + line.textContent, typed);
      if (!line.hidden) found++;
    });
    group.hidden = typed !== '' && found === 0;
    group.open = typed ? found > 0 || group.open : group.wasOpen;
  });
  showCount('medicines', 'conditions', groups, typed, 'Try a medicine name or a condition like fever.');
}

function findMedicines() {
  var typed = byId('g-q').value.trim();
  var category = byId('g-cat').value;
  var form = byId('g-form').value;
  var prescription = byId('g-rx').value;
  var cards = getAll('.gen');
  var found = 0;
  cards.forEach(function (card) {
    card.hidden = !(matches(card.dataset.words, typed) &&
      (!category || card.dataset.cat === category) &&
      (!form || card.dataset.form === form) &&
      (!prescription || card.dataset.rx === prescription));
    if (!card.hidden) found++;
  });
  var filtering = typed || category || form || prescription;
  byId('g-count').textContent = filtering ? found + ' of ' + cards.length + ' medicines match' : '';
  byId('g-empty').hidden = found > 0;
}

byId('q-doctors').addEventListener('input', searchDoctors);
getAll('#doctors .filter input').forEach(function (button) { button.addEventListener('change', searchDoctors); });
if (byId('d-sort')) byId('d-sort').addEventListener('change', searchDoctors);
byId('q-hospitals').addEventListener('input', searchHospitals);
byId('h-city').addEventListener('change', searchHospitals);
byId('q-medicines').addEventListener('input', searchConditions);
byId('g-q').addEventListener('input', findMedicines);
['g-cat', 'g-form', 'g-rx'].forEach(function (id) { byId(id).addEventListener('change', findMedicines); });
byId('g-reset').addEventListener('click', function () {
  ['g-q', 'g-cat', 'g-form', 'g-rx'].forEach(function (id) { byId(id).value = ''; });
  findMedicines();
});
byId('g-jump').addEventListener('click', function () { byId('generic-list').scrollIntoView({ behavior: 'smooth' }); });

searchDoctors();
searchHospitals();
searchConditions();
findMedicines();

byId('hero-search').addEventListener('submit', function (event) {
  event.preventDefault();
  if (byId('f-all')) byId('f-all').checked = true;
  byId('q-doctors').value = event.target.elements.q.value.trim();
  searchDoctors();
  location.hash = '#doctors';
});

/* ---------- 3. LOGIN window (a demo: accounts are saved only in this browser) ---------- */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var pop = $('login'), btn = $('login-btn'), err = $('l-err'), signup = false, user = null, mem = {};
  var fields = ['l-name', 'l-email', 'l-pass'];

  function load(k) { try { var v = localStorage.getItem(k); if (v !== null) return v; } catch (e) {} return mem[k] || null; }
  function save(k, v) { mem[k] = v; try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function accounts() { try { return JSON.parse(load('cb_accounts')) || {}; } catch (e) { return {}; } }
  function hash(t) {
    var s = 'cb:' + t;
    function plain() { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'x' + h; }
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      }).catch(function () { return plain(); });
    }
    return Promise.resolve(plain());
  }

  function cleanId(v) {
    v = v.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return v.toLowerCase();
    var d = v.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');
    return /^[6-9][0-9]{9}$/.test(d) ? d : null;
  }

  function setUser(name) {
    user = name;
    btn.textContent = name ? 'Hi, ' + name : 'Login';
    save('cb_user', name);
  }
  function clearErr() { err.hidden = true; fields.forEach(function (i) { $(i).classList.remove('bad'); }); }
  function fail(field, msg) {
    err.textContent = msg; err.hidden = false;
    $(field).classList.add('bad'); $(field).focus();
    pop.classList.remove('shake'); void pop.offsetWidth; pop.classList.add('shake');
  }
  function view() {
    $('l-form-view').hidden = !!user;
    $('l-user-view').hidden = !user;
    $('l-user-name').textContent = user || '';
    $('l-avatar').textContent = user ? user.charAt(0).toUpperCase() : '';
  }
  function toggle(open) {
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { view(); if (!user) setTimeout(function () { $('l-email').focus(); }, 60); }
  }
  function mode(isSignup) {
    signup = isSignup;
    $('l-title').textContent = isSignup ? 'Create your account' : 'Welcome back';
    $('l-sub').textContent = isSignup ? 'Join CareBridge to book and track your care.' : 'Log in to see your appointments and prescriptions.';
    $('l-submit').textContent = isSignup ? 'Create account' : 'Login';
    $('l-ask').textContent = isSignup ? 'Already have an account?' : 'New to CareBridge?';
    $('l-switch').textContent = isSignup ? 'Login' : 'Create an account';
    $('l-pass').placeholder = isSignup ? 'At least 6 characters' : 'Your password';
    $('l-name-row').hidden = !isSignup;
    clearErr();
  }
  function done(name) {
    setUser(name);
    fields.forEach(function (i) { $(i).value = ''; });
    mode(false); toggle(false);
  }

  function submit() {
    clearErr();
    var name = $('l-name').value.trim(), raw = $('l-email').value, pw = $('l-pass').value, id = cleanId(raw), list = accounts();
    if (signup && name.length < 2) return fail('l-name', 'Please enter your name.');
    if (!raw.trim()) return fail('l-email', 'Please enter your email or mobile number.');
    if (!id) return fail('l-email', 'That is not a valid email or 10-digit mobile number.');
    if (!pw) return fail('l-pass', 'Please enter your password.');
    if (signup) {
      if (pw.length < 6) return fail('l-pass', 'Password must be at least 6 characters.');
      if (list[id]) return fail('l-email', 'An account with this email or mobile already exists. Please log in.');
      hash(pw).then(function (h) {
        list[id] = { name: name.split(' ')[0], h: h };
        save('cb_accounts', JSON.stringify(list));
        done(list[id].name);
      });
      return;
    }
    if (!list[id]) return fail('l-email', 'No account found for this email or mobile. Please create an account first.');
    hash(pw).then(function (h) {
      if (h !== list[id].h) return fail('l-pass', 'Incorrect password. Please try again.');
      done(list[id].name);
    });
  }

  var saved = load('cb_user');
  if (saved) setUser(saved);

  btn.addEventListener('click', function (e) { e.preventDefault(); toggle(pop.hidden); });
  $('l-switch').addEventListener('click', function (e) { e.preventDefault(); mode(!signup); });
  $('l-submit').addEventListener('click', submit);
  $('l-logout').addEventListener('click', function () { setUser(null); toggle(false); });
  fields.forEach(function (i) {
    $(i).addEventListener('input', clearErr);
    $(i).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  });
  document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { toggle(false); btn.focus(); } });
  window.addEventListener('hashchange', function () { toggle(false); });
})();

/* ---------- 4. POP-UPS: emergency, booking, confirmation ---------- */
(function () {
  var modals = document.querySelectorAll('.modal');
  var bDoc = byId('b-doc'), bMode = byId('b-mode'), bTime = byId('b-time'), bName = byId('b-name'), bErr = byId('b-err'), bConfirm = byId('b-confirm');

  function clearBookingErr() {
    if (bErr) bErr.hidden = true;
    if (bName) bName.classList.remove('bad');
  }
  function preselectDoctor(docName) {
    if (!bDoc || !docName) return;
    for (var i = 0; i < bDoc.options.length; i++) {
      if (bDoc.options[i].text.indexOf(docName) === 0) {
        bDoc.selectedIndex = i;
        break;
      }
    }
  }
  function closeAll() {
    Array.prototype.forEach.call(modals, function (m) { m.classList.remove('is-open'); });
    clearBookingErr();
  }
  function open(m) {
    closeAll();
    if (m.id === 'booking' && bName && !bName.value.trim()) {
      try {
        var savedUser = localStorage.getItem('cb_user');
        if (savedUser) bName.value = savedUser;
      } catch (e) {}
    }
    m.classList.add('is-open');
    var first = m.querySelector('select, input, button, .btn');
    if (first) first.focus({ preventScroll: true });
  }
  function fromHash() {
    var m = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    if (m && m.classList.contains('modal')) open(m);
  }
  function confirmBooking() {
    clearBookingErr();
    var patient = bName ? bName.value.trim() : '';
    if (patient.length < 2) {
      if (bErr) { bErr.textContent = 'Please enter your name to confirm the appointment.'; bErr.hidden = false; }
      if (bName) { bName.classList.add('bad'); bName.focus(); }
      return;
    }
    var summary = byId('booked-summary');
    if (summary && bDoc && bMode && bTime) {
      summary.textContent = 'Confirmed for ' + patient + ' with ' + bDoc.value + ' (' + bMode.value + ') on ' + bTime.value + '. Your details have been sent to the doctor.';
    }
    var bookedModal = byId('booked');
    if (bookedModal) open(bookedModal);
  }

  if (bConfirm) bConfirm.addEventListener('click', confirmBooking);
  if (bName) {
    bName.addEventListener('input', clearBookingErr);
    bName.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); confirmBooking(); } });
  }

  document.addEventListener('click', function (e) {
    if (e.target.classList && e.target.classList.contains('modal')) { closeAll(); return; }
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var m = id ? document.getElementById(id) : null;
    if (m && m.classList.contains('modal')) {
      e.preventDefault();
      if (id === 'booking') {
        var docCard = a.closest('.doctor');
        if (docCard) {
          var h3 = docCard.querySelector('h3');
          if (h3) preselectDoctor(h3.textContent.trim());
        }
      }
      open(m);
    } else if (!id && a.closest('.modal')) {
      e.preventDefault();
      closeAll();
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();

/* ---------- 5. BACK TO TOP button ---------- */
document.querySelector('.totop').addEventListener('click', function (event) {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* Home page reviews: 3 shown, "Show more reviews" slides the other 4 open */
(function () {
  var button = document.getElementById('reviews-toggle');
  var panel = document.getElementById('more-reviews');
  if (!button || !panel) return;
  var label = button.querySelector('.quotes-toggle-label');

  button.addEventListener('click', function () {
    var open = panel.classList.toggle('is-open');
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    label.textContent = open ? 'Show fewer reviews' : 'Show more reviews';
  });
})();

/* Logo click: scroll smoothly to top if already on Home */
(function () {
  var logo = document.querySelector('header .logo');
  if (!logo) return;
  logo.addEventListener('click', function () {
    if (currentPage === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* Medicines checklist: remember ticked medicines in this browser */
(function () {
  var boxes = getAll('#medicines .med-list input[type="checkbox"]');
  if (!boxes.length) return;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('cb_meds')) || {}; } catch (e) {}
  boxes.forEach(function (box, idx) {
    var key = 'm_' + idx;
    if (saved[key]) box.checked = true;
    box.addEventListener('change', function () {
      saved[key] = box.checked;
      try { localStorage.setItem('cb_meds', JSON.stringify(saved)); } catch (e) {}
    });
  });
})();


/* Home page: Health Tip of the Day carousel */
(function () {
  var card = byId('htip-card');
  var media = byId('htip-media');
  var titleEl = byId('htip-title');
  var descEl = byId('htip-desc');
  var badgeEl = byId('htip-badge');
  var prevBtn = byId('htip-prev');
  var nextBtn = byId('htip-next');
  var dotsWrap = byId('htip-dots');
  if (!card || !media || !titleEl || !descEl || !badgeEl || !prevBtn || !nextBtn || !dotsWrap) return;

  var tips = [
    {
      title: 'Stay Hydrated!',
      desc: 'Drinking enough water helps your body function better, boosts energy and keeps your skin healthy.',
      badge: 'Drink 6–8 glasses a day!',
      svg: media.innerHTML
    },
    {
      title: 'Move Your Body Daily!',
      desc: 'A brisk walk or light stretching improves circulation, lifts your mood and keeps your heart strong.',
      badge: 'Walk 30 minutes a day!',
      svg: '<svg viewBox="0 0 220 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="htip-bg-2" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#E4F3EC"/>' +
            '<stop offset="100%" stop-color="#D4E8F8"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="220" height="140" fill="url(#htip-bg-2)"/>' +
        '<circle cx="174" cy="34" r="20" fill="#FFD66B" opacity="0.85"/>' +
        '<path d="M0 104 Q60 90 115 102 T220 96 L220 140 L0 140 Z" fill="#9ED5B5"/>' +
        '<path d="M0 116 Q75 106 140 118 T220 112 L220 140 L0 140 Z" fill="#78BD96"/>' +
        '<circle cx="96" cy="68" r="34" fill="#FFFFFF" opacity="0.92"/>' +
        '<path d="M96 86 C78 74 75 56 85 52 C91 50 94.5 54 96 59 C97.5 54 101 50 107 52 C117 56 114 74 96 86 Z" fill="#7C5CFC"/>' +
        '<polyline points="72 68 85 68 90 59 96 76 102 63 106 68 120 68" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    },
    {
      title: 'Prioritize Quality Sleep!',
      desc: 'Consistent restful sleep helps your immune system recover, sharpens focus and lowers daily stress.',
      badge: 'Aim for 7–8 hours nightly!',
      svg: '<svg viewBox="0 0 220 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="htip-bg-3" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#272356"/>' +
            '<stop offset="100%" stop-color="#483D8B"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="220" height="140" fill="url(#htip-bg-3)"/>' +
        '<circle cx="52" cy="34" r="2" fill="#FFF7CC"/>' +
        '<circle cx="164" cy="28" r="2.5" fill="#FFF7CC"/>' +
        '<circle cx="184" cy="58" r="1.8" fill="#FFF7CC"/>' +
        '<circle cx="42" cy="78" r="1.8" fill="#FFF7CC"/>' +
        '<path d="M118 32 A34 34 0 1 0 148 84 A27 27 0 1 1 118 32 Z" fill="#FFE27A"/>' +
        '<path d="M0 112 Q55 98 110 110 T220 104 L220 140 L0 140 Z" fill="#6353B8" opacity="0.65"/>' +
        '<path d="M0 122 Q70 112 140 122 T220 116 L220 140 L0 140 Z" fill="#7C5CFC" opacity="0.8"/>' +
      '</svg>'
    }
  ];

  var idx = 0;
  var dots = Array.from(dotsWrap.querySelectorAll('button'));

  function render(newIdx) {
    idx = (newIdx + tips.length) % tips.length;
    var item = tips[idx];
    media.innerHTML = item.svg;
    titleEl.textContent = item.title;
    descEl.textContent = item.desc;
    badgeEl.textContent = item.badge;
    dots.forEach(function (dot, i) {
      var active = i === idx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    card.classList.remove('is-switching');
    void card.offsetWidth;
    card.classList.add('is-switching');
  }

  prevBtn.addEventListener('click', function () { render(idx - 1); });
  nextBtn.addEventListener('click', function () { render(idx + 1); });
  dotsWrap.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-tip]');
    if (btn) render(parseInt(btn.getAttribute('data-tip'), 10));
  });
})();
