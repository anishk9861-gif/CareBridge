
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
  var modeLabel = mode === 'online' ? 'Online' : mode === 'home' ? 'Home visit' : mode === 'hospital' ? 'At hospital' : '';
  var label = typed && modeLabel ? typed + ' (' + modeLabel + ')' : (typed || modeLabel);
  showCount('doctors', 'doctors', cards, label, 'Try another name, specialty, symptom, or switch the filter to All doctors.', function (card) {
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
  var doctorModes = {
    'Dr. Meera Kapoor': ['Online video', 'Doctor visits me', 'At the hospital'],
    'Dr. Arjun Rao': ['Online video', 'Doctor visits me'],
    'Dr. Sanjay Verma': ['Online video', 'At the hospital'],
    'Dr. Isha Nair': ['Online video', 'At the hospital'],
    'Dr. Farhan Ali': ['Online video', 'Doctor visits me', 'At the hospital'],
    'Dr. Ritu Sharma': ['Online video', 'At the hospital'],
    'Dr. Kabir Menon': ['Online video', 'At the hospital'],
    'Dr. Anjali Deshmukh': ['Online video', 'Doctor visits me', 'At the hospital'],
    'Dr. Rohan Mehta': ['Online video', 'At the hospital'],
    'Dr. Priya Banerjee': ['Online video', 'At the hospital']
  };

  function syncModes() {
    if (!bDoc || !bMode) return;
    var docName = bDoc.value.split(' (')[0];
    var allowed = doctorModes[docName] || ['Online video', 'Doctor visits me', 'At the hospital'];
    var prev = bMode.value;
    bMode.innerHTML = '';
    allowed.forEach(function (m) {
      var opt = document.createElement('option');
      opt.textContent = m;
      bMode.appendChild(opt);
    });
    if (allowed.indexOf(prev) !== -1) bMode.value = prev;
  }

  if (bDoc) bDoc.addEventListener('change', syncModes);

  function closeAll() {
    Array.prototype.forEach.call(modals, function (m) { m.classList.remove('is-open'); });
    clearBookingErr();
  }
  function open(m) {
    closeAll();
    if (m.id === 'booking') {
      syncModes();
      if (bName && !bName.value.trim()) {
        try {
          var savedUser = localStorage.getItem('cb_user');
          if (savedUser) bName.value = savedUser;
        } catch (e) {}
      }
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


/* ---------- 6. NEARBY HOSPITALS: Geolocation + Nominatim + Overpass APIs + Leaflet map ---------- */
(function () {
  var statusEl = byId('near-status');
  var listEl = byId('near-list');
  var mapEl = byId('hmap');
  var map = null, layer = null, markers = [];

  var OVERPASS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.classList.toggle('is-error', !!isError);
  }

  /* distance in km between two lat/lon points (haversine formula) */
  function distanceKm(lat1, lon1, lat2, lon2) {
    var rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /* API 1: browser Geolocation API */
  function getMyLocation() {
    return new Promise(function (resolve, reject) {
      if (!navigator.geolocation) { reject(new Error('Your browser does not support location.')); return; }
      navigator.geolocation.getCurrentPosition(
        function (pos) { resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }); },
        function (err) {
          reject(new Error(err.code === 1
            ? 'Location permission was denied. Allow it in your browser, or type a city or PIN code instead.'
            : 'Could not get your location. Try typing a city or PIN code.'));
        },
        { enableHighAccuracy: false, timeout: 10000 }
      );
    });
  }

  /* API 2: Nominatim (OpenStreetMap) turns a city or PIN code into coordinates */
  function findPlace(text) {
    var url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=' + encodeURIComponent(text);
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('Place search failed.');
      return res.json();
    }).then(function (data) {
      if (!data.length) throw new Error('We could not find "' + text + '". Try another city or PIN code.');
      return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    });
  }

  /* API 3: Overpass (OpenStreetMap) returns real hospitals around a point. Tries a backup server if the first fails. */
  function fetchHospitals(lat, lon, tryIndex) {
    tryIndex = tryIndex || 0;
    var query = '[out:json][timeout:20];(node["amenity"="hospital"](around:6000,' + lat + ',' + lon + ');' +
                'way["amenity"="hospital"](around:6000,' + lat + ',' + lon + '););out center 40;';
    return fetch(OVERPASS[tryIndex] + '?data=' + encodeURIComponent(query)).then(function (res) {
      if (!res.ok) throw new Error('Server busy');
      return res.json();
    }).then(function (data) {
      return data.elements.map(function (el) {
        var pLat = el.lat !== undefined ? el.lat : (el.center && el.center.lat);
        var pLon = el.lon !== undefined ? el.lon : (el.center && el.center.lon);
        var t = el.tags || {};
        var parts = [t['addr:street'], t['addr:suburb'] || t['addr:city']].filter(Boolean);
        return {
          name: t.name || 'Hospital (name not listed)',
          lat: pLat, lon: pLon,
          address: parts.join(', '),
          phone: t.phone || t['contact:phone'] || '',
          emergency: t.emergency === 'yes',
          km: distanceKm(lat, lon, pLat, pLon)
        };
      }).filter(function (h) { return h.lat !== undefined && h.lon !== undefined; })
        .sort(function (a, b) { return a.km - b.km; })
        .slice(0, 12);
    }).catch(function (err) {
      if (tryIndex + 1 < OVERPASS.length) return fetchHospitals(lat, lon, tryIndex + 1);
      throw new Error('Could not load hospitals right now. Please try again in a moment.');
    });
  }

  /* Leaflet map: created the first time it is needed (the page must be visible) */
  function ensureMap(lat, lon) {
    mapEl.hidden = false;
    if (!map) {
      map = L.map(mapEl).setView([lat, lon], 13);
      /* No API key is needed for either tile source.
         - Hosted site (Live Server / GitHub Pages): OpenStreetMap tiles. OSM only asks that a Referer is sent.
         - Page opened as file:// has no Referer, so OSM blocks it. We use Esri tiles there instead.
           Esri has real map data only up to zoom 15-16, so maxNativeZoom stretches those tiles when zooming closer. */
      var onFile = location.protocol === 'file:';
      var tiles = onFile
        ? L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 18, maxNativeZoom: 15, attribution: 'Tiles &copy; Esri'
          })
        : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19, referrerPolicy: 'no-referrer-when-downgrade',
            attribution: '&copy; OpenStreetMap contributors'
          });
      tiles.addTo(map);
      layer = L.layerGroup().addTo(map);
    }
    map.invalidateSize();
  }

  function makeButton(label, className, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = className; b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  function showResults(center, hospitals) {
    ensureMap(center.lat, center.lon);
    layer.clearLayers();
    markers = [];
    listEl.innerHTML = '';

    L.circleMarker([center.lat, center.lon], { radius: 9, color: '#7C5CFC', fillColor: '#7C5CFC', fillOpacity: .9 })
      .bindPopup('You are here').addTo(layer);

    var bounds = [[center.lat, center.lon]];
    hospitals.forEach(function (h, i) {
      var marker = L.marker([h.lat, h.lon]).addTo(layer);
      var pop = document.createElement('div');
      var strong = document.createElement('b');
      strong.textContent = h.name;
      pop.appendChild(strong);
      pop.appendChild(document.createElement('br'));
      pop.appendChild(document.createTextNode(h.km.toFixed(1) + ' km away'));
      marker.bindPopup(pop);
      markers.push(marker);
      bounds.push([h.lat, h.lon]);

      var card = document.createElement('div');
      card.className = 'near-card';
      var title = document.createElement('h3'); title.textContent = h.name;
      var dist = document.createElement('p'); dist.className = 'near-dist'; dist.textContent = h.km.toFixed(1) + ' km away';
      card.appendChild(title); card.appendChild(dist);
      if (h.address) { var ad = document.createElement('p'); ad.className = 'muted'; ad.textContent = h.address; card.appendChild(ad); }
      if (h.phone) { var ph = document.createElement('p'); ph.className = 'muted'; ph.textContent = 'Phone: ' + h.phone; card.appendChild(ph); }
      if (h.emergency) { var pill = document.createElement('div'); var sp = document.createElement('span'); sp.className = 'pill'; sp.textContent = 'Emergency'; pill.appendChild(sp); card.appendChild(pill); }

      var actions = document.createElement('div'); actions.className = 'near-actions';
      actions.appendChild(makeButton('Show on map', 'btn btn-outline', function () {
        map.flyTo([h.lat, h.lon], 16);
        marker.openPopup();
        mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
      var dir = document.createElement('a');
      dir.className = 'btn'; dir.target = '_blank'; dir.rel = 'noopener'; dir.textContent = 'Directions';
      dir.href = 'https://www.google.com/maps/dir/?api=1&destination=' + h.lat + ',' + h.lon;
      actions.appendChild(dir);
      card.appendChild(actions);
      listEl.appendChild(card);
    });

    if (bounds.length > 1) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
    else map.setView([center.lat, center.lon], 14);
  }

  var isLoading = false;

  function setLoading(loading) {
    isLoading = loading;
    byId('near-btn').disabled = loading;
    byId('near-go').disabled = loading;
  }

  function run(getCenter) {
    if (isLoading) return;
    if (typeof L === 'undefined') { setStatus('The map library did not load. Check your internet connection.', true); return; }
    setLoading(true);
    setStatus('Looking for hospitals near you...', false);
    getCenter().then(function (center) {
      return fetchHospitals(center.lat, center.lon).then(function (list) {
        if (!list.length) {
          setStatus('No hospitals found within 6 km. Try another area.', true);
          ensureMap(center.lat, center.lon); map.setView([center.lat, center.lon], 13); layer.clearLayers(); listEl.innerHTML = '';
          return;
        }
        showResults(center, list);
        setTimeout(function () { if (map) map.invalidateSize(); }, 120);
        setStatus('Showing the ' + list.length + ' closest hospitals (within 6 km).', false);
      });
    }).catch(function (err) {
      setStatus(err.message, true);
    }).finally(function () {
      setLoading(false);
    });
  }

  byId('near-btn').addEventListener('click', function () { run(getMyLocation); });

  function searchArea() {
    var text = byId('near-q').value.trim();
    if (text.length < 3) { setStatus('Please type a city or a PIN code first.', true); return; }
    run(function () { return findPlace(text); });
  }
  byId('near-go').addEventListener('click', searchArea);
  byId('near-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); searchArea(); } });

  /* the map needs a resize when the Hospitals page becomes visible again */
  window.addEventListener('hashchange', function () {
    if (map) setTimeout(function () { map.invalidateSize(); }, 80);
  });
})();
