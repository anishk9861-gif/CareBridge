
function byId(id) { return document.getElementById(id); }
function getAll(selector) { return Array.from(document.querySelectorAll(selector)); }

function matches(text, typed) {
  return typed.toLowerCase().split(' ').every(function (word) { return text.toLowerCase().includes(word); });
}



var titles = {
  home: 'CareBridge: Connecting people to better healthcare',
  doctors: 'Doctors | CareBridge',
  hospitals: 'Hospitals near you | CareBridge',
  medicines: 'Your medicines | CareBridge',
  bridgebot: 'BridgeBot care assistant | CareBridge'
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

function activeDoctorMode() {
  if (byId('f-online') && byId('f-online').checked) return 'online';
  if (byId('f-home') && byId('f-home').checked) return 'home';
  if (byId('f-hospital') && byId('f-hospital').checked) return 'hospital';
  return '';
}

function searchDoctors() {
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
  group.wasOpen = group.open;   /* remember what the user had open */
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


var menus = {
  doctors: { title: 'Find by specialty', all: 'View all doctors', side: 'Popular doctors',
    links: [['General Physician'], ['Cardiologist'], ['Dermatologist'], ['Pediatrician'], ['Gynecologist'], ['Orthopedic Surgeon']],
    cards: [['MK', 'Dr. Meera Kapoor', 'General Physician &middot; &#9733; 4.9', '&#8377;500', 'Meera Kapoor'],
            ['SV', 'Dr. Sanjay Verma', 'Cardiologist &middot; &#9733; 4.9', '&#8377;900', 'Sanjay Verma'],
            ['IN', 'Dr. Isha Nair', 'Dermatologist &middot; &#9733; 4.8', '&#8377;700', 'Isha Nair']] },
  hospitals: { title: 'Browse by service', all: 'View all hospitals', side: 'Featured hospitals',
    links: [['Emergency'], ['Surgery'], ['ICU'], ['Clinic']],
    cards: [['&#127973;', 'CareBridge City Hospital', 'Saket, New Delhi', 'Emergency &middot; Surgery &middot; ICU', 'CareBridge City'],
            ['&#127973;', 'Banyan Medical Centre', 'Andheri West, Mumbai', 'Emergency &middot; Surgery', 'Banyan Medical'],
            ['&#127973;', 'Lakeview Hospital', 'Indiranagar, Bengaluru', 'Emergency &middot; Clinic', 'Lakeview']] },
  medicines: { title: 'Find by condition', all: 'View all medicines', side: 'Need a doctor first?',
    links: [['Viral fever or flu'], ['Chest pain or breathing trouble'], ['Skin rash or allergy'], ['Stomach or digestion problem'], ['Joint, bone or back pain'], ['Headache or dizziness']],
    cards: [['&#129658;', 'General Physician', 'Fever, cold and flu', 'Find a doctor', 'general physician', 'doctors'],
            ['&#10084;', 'Cardiologist', 'Chest pain, blood pressure', 'Find a doctor', 'cardiologist', 'doctors'],
            ['&#129520;', 'Dermatologist', 'Skin rash and allergy', 'Find a doctor', 'dermatologist', 'doctors']] },
  bridgebot: { title: 'BridgeBot AI', side: 'Ask BridgeBot',
    links: [['Chat with BridgeBot'], ['Browse doctors', '', 'doctors']],
    cards: [['&#129302;', 'BridgeBot care assistant', 'Tell it how you feel and it suggests the right specialty.', 'Chat now', '']] }
};

var header = document.querySelector('header');
var menuBox = document.createElement('div');
var menuTimer;
menuBox.className = 'mega';
header.appendChild(menuBox);


Object.keys(menus).forEach(function (page) {
  var menu = menus[page];
  var number = 0;  
  var html = '<div class="mega-pane" data-pane="' + page + '"><div class="mega-links"><h4>' + menu.title + '</h4>';

  menu.links.forEach(function (link) {
    var word = link.length > 1 ? link[1] : link[0];
    html += '<a href="#' + (link[2] || page) + '" data-q="' + word + '" style="--i:' + number++ + '">' + link[0] + '</a>';
  });
  if (menu.all) html += '<a class="all" href="#' + page + '" data-q="" style="--i:' + number++ + '">' + menu.all + ' &rarr;</a>';

  html += '</div><div><h4>' + menu.side + '</h4><div class="mega-cards">';
  menu.cards.forEach(function (card) {
    html += '<a class="m-card" href="#' + (card[5] || page) + '" data-q="' + card[4] + '" style="--i:' + number++ + '">' +
      '<span class="m-badge">' + card[0] + '</span><b>' + card[1] + '</b><span>' + card[2] + '</span>' +
      (card[3] ? '<span class="m-end">' + card[3] + '</span>' : '') + '</a>';
  });
  menuBox.insertAdjacentHTML('beforeend', html + '</div></div></div>');
});

function openMenu(page) {
  clearTimeout(menuTimer);
  Array.from(menuBox.children).forEach(function (pane) { pane.classList.toggle('active', pane.getAttribute('data-pane') === page); });
  getAll('nav a').forEach(function (link) { link.classList.toggle('menu-open', link.getAttribute('href') === '#' + page); });
  menuBox.classList.add('open');
}
function closeMenu() {
  clearTimeout(menuTimer);
  menuBox.classList.remove('open');
  getAll('nav a').forEach(function (link) { link.classList.remove('menu-open'); });
}
function closeMenuSoon() {
  clearTimeout(menuTimer);
  menuTimer = setTimeout(closeMenu, 150);
}

getAll('nav a').forEach(function (link) {
  var page = link.getAttribute('href').replace('#', '');
  function show() { if (menus[page]) openMenu(page); else closeMenu(); }
  link.addEventListener('mouseenter', show);
  link.addEventListener('focus', show);
});
header.addEventListener('mouseleave', closeMenuSoon);
menuBox.addEventListener('mouseenter', function () { clearTimeout(menuTimer); });
header.addEventListener('focusout', function (event) { if (!header.contains(event.relatedTarget)) closeMenuSoon(); });
window.addEventListener('hashchange', closeMenu);


menuBox.addEventListener('click', function (event) {
  var link = event.target.closest('a');
  if (!link) return;
  var targetPage = link.getAttribute('href').replace('#', '');
  if (targetPage === 'doctors' && byId('f-all')) byId('f-all').checked = true;
  if (targetPage === 'hospitals' && byId('h-city')) byId('h-city').value = '';
  var box = byId('q-' + targetPage);
  if (box) {
    box.value = link.getAttribute('data-q');
    box.dispatchEvent(new Event('input'));
  }
  closeMenu();
});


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

/* ---------- 5. POP-UPS: emergency, booking, confirmation ---------- */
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
    if (e.target.classList && e.target.classList.contains('modal')) { closeAll(); return; }   // click on the dark backdrop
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

/* ---------- 6. ESCAPE KEY closes the menu ---------- */
document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeMenu(); });

/* ---------- 7. BACK TO TOP button ---------- */
document.querySelector('.totop').addEventListener('click', function (event) {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- 8. BRIDGEBOT AI: the chat talks to an AI service (Groq, with Gemini as a backup) straight from the browser ---------- */
/* We have no server of our own. The keys and model lists come from config.js.
   The AI only decides WHAT kind of doctor to see. Our code then picks the real doctors from the Doctors page. */
(function () {
  var box = byId('bot-body'), form = byId('bot-form'), input = byId('bot-input'), sendButton = byId('bot-send');
  var history = [];      /* the chat so far. It is sent again every time, so the AI remembers */
  var waiting = false;   /* true while we wait for a reply, so the user cannot send twice */

  /* 8a. read the doctors from the Doctors page, so the bot only suggests doctors that really exist here */
  var doctors = getAll('#doctors .doctor').map(function (card) {
    var avatar = card.querySelector('.avatar');
    return {
      name: card.querySelector('h3').textContent.trim(),
      specialty: card.querySelector('.doctor-top .muted').textContent.trim(),
      rating: parseFloat(card.querySelector('.rate').textContent.replace(/[^0-9.]/g, '')),
      fee: card.querySelector('.fee').textContent.trim(),
      initials: avatar.textContent.trim(),
      avatarClass: avatar.className
    };
  });
  var specialties = [];
  doctors.forEach(function (d) { if (specialties.indexOf(d.specialty) === -1) specialties.push(d.specialty); });

  /* 8b. the instructions we give the AI (its "job description") */
  function instructions() {
    return 'You are BridgeBot, a friendly AI care assistant on CareBridge, a healthcare website in India. ' +
      'You are not a doctor. Never diagnose and never give medicine doses. ' +
      'Use simple, warm English in at most 3 short sentences, with no markdown. ' +
      'If the symptoms are unclear, ask ONE short follow-up question and leave specialty empty. ' +
      'When the symptoms are clear, say which type of doctor to see and why, in one line. ' +
      'The specialty must be exactly one of: ' + specialties.join(', ') + '. If none fits, use General Physician. ' +
      'If it could be life-threatening (chest pain with sweating, trouble breathing, heavy bleeding, stroke signs, fainting, thoughts of self-harm), ' +
      'set emergency to true and tell the person to call 112 now. ' +
      'If the question is not about health or this website, politely say you can only help with health and CareBridge. ' +
      'Reply ONLY as JSON like {"reply":"...","specialty":"...","emergency":false}.';
  }

  /* 8c. the AI services we can ask. Groq is first, Gemini is the backup. Only services that have a key in config.js are used. */
  function setting(name, fallback) {   /* read a setting from config.js, or use a default if it is missing */
    var value = window[name];
    return (value === undefined || value === '') ? fallback : value;
  }
  var showErrors = setting('SHOW_ERRORS', true) !== false;

  /* send one request and return the answer. If Google/Groq says no, the error remembers the status number (503, 429, 404...) */
  function request(url, headers, body) {
    return fetch(url, { method: body ? 'POST' : 'GET', headers: headers, body: body ? JSON.stringify(body) : undefined })
      .then(function (response) {
        if (response.ok) return response.json();
        return response.json().catch(function () { return {}; }).then(function (data) {
          var error = new Error((data.error && data.error.message) || 'The AI service answered with error ' + response.status);
          error.status = response.status;
          throw error;
        });
      });
  }

  /* our chat history, in the format Groq wants (a list of {role, content}) */
  function groqMessages() {
    var messages = [{ role: 'system', content: instructions() }];
    history.slice(-11).forEach(function (m) {   /* the last 11 messages; this always starts with the user's message */
      messages.push({ role: m.role === 'model' ? 'assistant' : 'user', content: m.parts[0].text });
    });
    return messages;
  }

  var groq = {
    name: 'Groq',
    key: String(setting('GROQ_KEY', '')).trim(),
    /* every model has its OWN daily limit, so a longer list means more free messages */
    models: setting('GROQ_MODELS', ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'llama-3.1-8b-instant']).slice(),
    ask: function (model) {
      return request('https://api.groq.com/openai/v1/chat/completions',
        { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + groq.key },
        { model: model, messages: groqMessages(), temperature: 0.4 })
        .then(function (data) { return data.choices[0].message.content; });
    },
    list: function () {   /* asks Groq which models this key can use */
      return request('https://api.groq.com/openai/v1/models', { 'Authorization': 'Bearer ' + groq.key })
        .then(function (data) {
          return data.data.map(function (m) { return m.id; })
            .filter(function (id) { return !/whisper|guard|safeguard|tts|orpheus|playai|embed|compound/.test(id); });
        });
    }
  };

  var gemini = {
    name: 'Gemini',
    key: String(setting('GEMINI_KEY', '')).trim(),
    models: setting('GEMINI_MODELS', ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash']).slice(),
    ask: function (model) {
      return request('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
        { 'Content-Type': 'application/json', 'x-goog-api-key': gemini.key },
        { systemInstruction: { parts: [{ text: instructions() }] }, contents: history.slice(-11),
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } })
        .then(function (data) {
          return data.candidates[0].content.parts.map(function (part) { return part.text || ''; }).join('');
        });
    },
    list: function () {
      return request('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', { 'x-goog-api-key': gemini.key })
        .then(function (data) {
          return (data.models || [])
            .filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') !== -1; })
            .map(function (m) { return m.name.replace('models/', ''); })
            .filter(function (n) { return /flash/.test(n) && !/image|tts|audio|live|embed|vision|robotics|computer/.test(n); });
        });
    }
  };

  var providers = [groq, gemini].filter(function (p) { return p.key !== ''; });   /* the ones that have a key */
  var hasKey = providers.length > 0;
  var status = byId('bot-status');
  status.textContent = hasKey ? 'AI connected (' + providers.map(function (p) { return p.name; }).join(' + ') + ')' : 'Basic mode';
  if (hasKey) status.className = 'live-tag';

  /* Busy (503), full (429), error (500) or "model not found" (404) = we may try the next model.
     A wrong key (401, 403) or no internet is a different problem, so we stop trying models of that service. */
  function canSkip(error) {
    return [404, 429, 500, 502, 503, 504].indexOf(error.status) !== -1 ||
      (error.status === 400 && /decommission|not found|does not exist|no longer supported/i.test(error.message));
  }

  /* try the models of one service one by one. The one that worked last time goes first. */
  function runModels(provider) {
    var from = provider.lastGood || 0;
    var order = provider.models.slice(from).concat(provider.models.slice(0, from));
    function tryNext(i, lastError) {
      if (i >= order.length) return Promise.reject(lastError);
      return provider.ask(order[i]).then(function (text) {
        provider.lastGood = provider.models.indexOf(order[i]);
        return text;
      }, function (error) {
        if (!canSkip(error)) throw error;
        console.warn('BridgeBot: ' + provider.name + ' ' + order[i] + ' failed (' + error.status + '), trying the next model.');
        return tryNext(i + 1, error);
      });
    }
    return tryNext(0);
  }

  /* one service: its models, and if every name was "not found", ask it which models exist */
  function runProvider(provider) {
    return runModels(provider).catch(function (error) {
      error.provider = provider.name;
      var missingModel = error.status === 404 || (error.status === 400 && /decommission|not found|does not exist|no longer supported/i.test(error.message));
      if (!missingModel || provider.searched) throw error;
      provider.searched = true;
      return provider.list().then(function (names) {
        if (!names.length) throw error;
        provider.models = names.slice(0, 3);
        provider.lastGood = 0;
        return runModels(provider);
      }, function () { throw error; });
    });
  }

  /* turn the AI's text into {reply, specialty, emergency}. Small models sometimes add extra words around the JSON. */
  function readAnswer(text) {
    text = String(text).replace(/<think>[\s\S]*?<\/think>/g, '').replace(/```json|```/g, '').trim();
    var answer;
    try { answer = JSON.parse(text); }
    catch (e) {
      try { answer = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }
      catch (e2) { answer = { reply: text }; }
    }
    if (!answer.reply) throw new Error('The AI sent an empty answer');
    return { reply: String(answer.reply), specialty: String(answer.specialty || ''), emergency: answer.emergency === true };
  }

  /* ask the services in order. If Groq fails completely, Gemini (if it has a key) gets a turn. */
  function askAI() {
    var firstError = null;
    function tryProvider(i) {
      if (i >= providers.length) return Promise.reject(firstError);
      return runProvider(providers[i]).then(readAnswer).catch(function (error) {
        firstError = firstError || error;
        console.warn('BridgeBot: ' + providers[i].name + ' did not answer.', error);
        return tryProvider(i + 1);
      });
    }
    return tryProvider(0);
  }

  /* what went wrong, in plain words (shown in the chat while we are testing) */
  function whyItFailed(error) {
    var s = error.status, who = error.provider || 'The AI service', hint;
    if (!s) hint = 'no internet, or the browser blocked the request. Turn off Brave Shields or ad blockers for this page';
    else if (s === 400) hint = who + ' did not accept the key or the request. Paste the key again in config.js';
    else if (s === 401 || s === 403) hint = who + ' refused the key. Check it, or create a new key';
    else if (s === 404) hint = 'no usable model was found on ' + who + '. Check the model list in config.js';
    else if (s === 429) hint = 'the free limit is used up on every ' + who + ' model for now. Wait a minute, or try again tomorrow';
    else if (s === 500 || s === 502 || s === 503 || s === 504) hint = who + ' is overloaded right now and every model was busy. Try again in a minute';
    else hint = 'error ' + s;
    return hint + (showErrors && s && error.message ? '. It says: ' + String(error.message).slice(0, 160) : '');
  }

  /* 8d. Basic mode: no AI, just match the words against the symptoms list from part 2 */
  function basicAnswer(text, prefix) {
    var said = text.toLowerCase();
    if (/chest pain|breathing trouble|can.?t breathe|cannot breathe|unconscious|faint|heavy bleeding|stroke|suicid|hurt myself/.test(said)) {
      return { reply: 'This could be serious. Please call 112 now, or ask for an ambulance.', specialty: '', emergency: true };
    }
    var best = '', bestScore = 0;
    specialties.forEach(function (type) {
      var score = 0;
      (symptoms[type.toLowerCase()] || '').split(' ').forEach(function (word) {
        if (word && word !== 'pain' && new RegExp('\\b' + word + '\\b').test(said)) score++;   /* "pain" is too general to count */
      });
      if (score > bestScore) { best = type; bestScore = score; }
    });
    if (!best) {
      return { reply: prefix + 'I could not match that to a doctor on CareBridge. Please tell me a symptom, for example fever, skin rash or headache.', specialty: '', emergency: false };
    }
    return { reply: prefix + 'This sounds like something a ' + best + ' can help with.', specialty: best, emergency: false };
  }

  /* 8e. drawing things in the chat window */
  function scrollDown() { box.scrollTop = box.scrollHeight; }

  function addBubble(text, who) {
    var bubble = document.createElement('div');
    bubble.className = who === 'user' ? 'bubble bubble-user' : 'bubble';
    bubble.textContent = text;     /* textContent (not innerHTML) so typed text can never run as code */
    box.appendChild(bubble);
    scrollDown();
  }

  function showTyping() {
    var dots = document.createElement('div');
    dots.className = 'bubble typing';
    dots.innerHTML = '<i></i><i></i><i></i>';
    box.appendChild(dots);
    scrollDown();
    return dots;
  }

  function addDoctorCards(specialty) {
    var found = doctors.filter(function (d) { return d.specialty.toLowerCase() === specialty.toLowerCase(); });
    found.sort(function (a, b) { return b.rating - a.rating; });   /* best rated first */
    found.slice(0, 2).forEach(function (d, index) {
      var card = document.createElement('div');
      card.className = 'bot-doc';

      var avatar = document.createElement('div');
      avatar.className = d.avatarClass;
      avatar.textContent = d.initials;

      var info = document.createElement('div');
      var name = document.createElement('b');
      name.textContent = d.name;
      var line = document.createElement('p');
      line.className = 'muted';
      line.textContent = d.specialty + ' · ★ ' + d.rating + ' · ' + d.fee;
      info.appendChild(name);
      if (index === 0) {
        var tag = document.createElement('span');
        tag.className = 'pill pill-blue';
        tag.textContent = 'Top rated';
        info.appendChild(tag);
      }
      info.appendChild(line);

      var book = document.createElement('a');
      book.className = 'btn';
      book.href = '#booking';
      book.textContent = 'Book appointment';
      book.addEventListener('click', function () {   /* pre-select this doctor in the booking pop-up */
        var options = byId('b-doc').options;
        for (var i = 0; i < options.length; i++) if (options[i].text.indexOf(d.name) === 0) byId('b-doc').selectedIndex = i;
      });

      var view = document.createElement('a');
      view.className = 'btn btn-outline';
      view.href = '#doctors';
      view.textContent = 'View profile';
      view.addEventListener('click', function () {   /* show only this doctor on the Doctors page */
        if (byId('f-all')) byId('f-all').checked = true;
        byId('q-doctors').value = d.name;
        searchDoctors();
      });

      var buttons = document.createElement('div');
      buttons.className = 'bot-doc-buttons';
      buttons.appendChild(book);
      buttons.appendChild(view);

      card.appendChild(avatar);
      card.appendChild(info);
      card.appendChild(buttons);
      box.appendChild(card);
    });
    if (found.length) scrollDown();
  }

  function addEmergencyButtons() {
    var row = document.createElement('div');
    row.className = 'bot-actions';
    row.innerHTML = '<a class="btn btn-emergency" href="tel:112">Call 112</a><a class="btn btn-outline" href="#ambulance">Request ambulance</a>';
    box.appendChild(row);
    scrollDown();
  }

  /* 8f. one full turn: show the message, get an answer, show the answer */
  function send(text) {
    text = text.trim();
    if (!text || waiting) return;
    waiting = true;
    sendButton.disabled = true;
    addBubble(text, 'user');
    input.value = '';
    history.push({ role: 'user', parts: [{ text: text }] });
    var typing = showTyping();

    var work;
    if (hasKey) {
      work = askAI().catch(function (error) {   /* internet down, limit reached, wrong key... */
        console.warn('BridgeBot: the AI did not answer, using Basic mode.', error);
        return basicAnswer(text, 'I could not reach the AI (' + whyItFailed(error) + '). Here is a simple answer instead. ');
      });
    } else {
      work = new Promise(function (resolve) { setTimeout(function () { resolve(basicAnswer(text, '')); }, 600); });
    }

    work.then(function (answer) {
      typing.remove();
      history.push({ role: 'model', parts: [{ text: JSON.stringify(answer) }] });
      addBubble(answer.reply, 'bot');
      if (answer.emergency) addEmergencyButtons();
      else if (answer.specialty) addDoctorCards(answer.specialty);
    }).catch(function (err) {
      typing.remove();
      console.error('BridgeBot error:', err);
      addBubble('Something went wrong. Please try again.', 'bot');
    }).finally(function () {
      waiting = false;
      sendButton.disabled = false;
      input.focus();
    });
  }

  form.addEventListener('submit', function (event) { event.preventDefault(); send(input.value); });
  byId('bot-chips').addEventListener('click', function (event) {
    var chip = event.target.closest('button');
    if (chip) send(chip.getAttribute('data-say'));
  });
})();


/* BridgeBot page: size the chat to fill the screen under the sticky header */
(function () {
  function setHeaderHeight() {
    var header = document.querySelector('header');
    if (!header) return;
    var h = header.offsetHeight;
    var announce = document.getElementById('announce');
    if (announce && announce.offsetParent !== null) h += announce.offsetHeight;
    document.documentElement.style.setProperty('--hdr-h', h + 'px');
  }
  setHeaderHeight();
  window.addEventListener('resize', setHeaderHeight);
  window.addEventListener('hashchange', setHeaderHeight);
  window.addEventListener('load', function () {
    setHeaderHeight();
    if (location.hash === '#bridgebot') window.scrollTo({ top: 0, behavior: 'instant' });
  });
})();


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
