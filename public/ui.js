/* ==========================================================
   MOBILE NAVIGATION
   Opens and closes the menu on small screens.
   ========================================================== */
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open navigation');
  nav.classList.remove('open');
}

menu.addEventListener('click', () => {
  if (nav.classList.contains('open')) {
    closeMenu();
  } else {
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close navigation');
    nav.classList.add('open');
  }
});

nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});
document.addEventListener('click', e => {
  if (!e.target.closest('header')) closeMenu();
});

/* ==========================================================
   SKILLS DATA — edit this object to add or remove technologies.
   Each entry is [short icon text, skill name].
   The selected category is rendered into #skill-grid.
   ========================================================== */
const skillData = {
  frontend: [
    ['R', 'React'],
    ['JS', 'JavaScript'],
    ['TS', 'TypeScript'],
    ['5', 'HTML'],
    ['CSS', 'CSS'],
    ['TW', 'Tailwind CSS']
  ],
  backend: [
    ['N', 'Node.js'],
    ['Ex', 'Express'],
    ['API', 'REST APIs'],
    ['S', 'Supabase'],
    ['PG', 'PostgreSQL']
  ],
  languages: [
    ['C++', 'C++'],
    ['C', 'C'],
    ['Py', 'Python'],
    ['J', 'Java'],
    ['DSA', 'Data structures & algorithms']
  ],
  tools: [
    ['G', 'Git'],
    ['GH', 'GitHub'],
    ['V', 'Vite'],
    ['▲', 'Vercel'],
    ['R', 'Render'],
    ['AI', 'Gemini API']
  ]
};

const skillGrid = document.querySelector('#skill-grid');
const tabs = [...document.querySelectorAll('.skill-tab')];

function showSkill(id) {
  tabs.forEach(tab => {
    const selected = tab.dataset.skill === id;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  // Create cards with staggered entrances every time the category changes.
  skillGrid.replaceChildren(...skillData[id].map(([icon, label], i) => {
    const card = document.createElement('div');
    card.className = 'skill-card';
    card.style.animationDelay = (i * .045) + 's';
    const mark = document.createElement('span');
    mark.className = 'skill-icon';
    mark.textContent = icon;
    mark.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.textContent = label;
    card.append(mark, name);
    return card;
  }));
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => showSkill(tab.dataset.skill));
  // Keyboard users can navigate between the category tabs.
  tab.addEventListener('keydown', e => {
    let next;
    if (['ArrowDown', 'ArrowRight'].includes(e.key)) next = (i + 1) % tabs.length;
    else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) next = (i + tabs.length - 1) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    showSkill(tabs[next].dataset.skill);
    tabs[next].focus();
  });
});
showSkill('frontend');

/* ==========================================================
   EXTERNAL LINKS
   All actual URLs are in links.js. Empty values stay disabled.
   Only ordinary HTTP/HTTPS and mailto URLs are accepted.
   ========================================================== */
function validLink(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value);
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function connectLink(element, value) {
  const url = validLink(value);
  const desiredTag = url ? 'a' : 'button';
  if (element.tagName.toLowerCase() !== desiredTag) {
    const replacement = document.createElement(desiredTag);
    replacement.className = element.className;
    replacement.textContent = element.textContent;
    for (const [key, val] of Object.entries(element.dataset)) {
      replacement.dataset[key] = val;
    }
    element.replaceWith(replacement);
    element = replacement;
  }
  if (url) {
    element.href = url;
    element.title = '';
    if (url.startsWith('http')) {
      element.target = '_blank';
      element.rel = 'noopener noreferrer';
    } else {
      element.removeAttribute('target');
      element.removeAttribute('rel');
    }
  } else {
    element.disabled = true;
    element.title = 'Link to be added';
  }
  return Boolean(url);
}

const contactLinks = [...document.querySelectorAll('[data-link]')];
const contactReady = contactLinks.map(element =>
  connectLink(element, window.PORTFOLIO_LINKS?.[element.dataset.link])
);
document.querySelector('#contact-link-note').hidden = contactReady.every(Boolean);

/* ==========================================================
   PROJECT DETAILS — edit the project descriptions here.
   Card headlines and graphic mockups are in index.html.
   ========================================================== */
const projects = {
  cognify: {
    title: 'CogniFy',
    category: 'AI-powered education platform',
    description: 'Built for outcome-based education, CogniFy helps university faculty design and validate assessments with AI-assisted question generation and course-outcome mapping. Our team reached the TEJAS 2026 Grand Finale among the top 30 teams.',
    features: [
      'AI-assisted question bank and exam paper generation',
      'Course-outcome mapping and faculty / dean review workflow',
      'React, TypeScript, Node.js, Express, Supabase and Gemini'
    ]
  },
  airaware: {
    title: 'AirAware AI',
    category: 'AI-powered environmental awareness',
    description: 'Created for Hack2Skill Prompt Wars, AirAware AI uses web technology and AI to make air quality information easier to understand.',
    features: [
      'Air quality information in a user-friendly experience',
      'AI-powered insights for environmental awareness',
      'Built as a web application for the Hack2Skill challenge'
    ]
  }
};

const dialog = document.querySelector('#project-dialog');
let previous = null;

document.querySelector('#project-track').addEventListener('click', event => {
    const button = event.target.closest('[data-project]');
    if (!button) return;
    const id = button.dataset.project;
    const project = projects[id];
    previous = document.querySelector('.project:not([data-loop-copy]) [data-project="' + id + '"]') || button;

    // Populate the shared dialog with data for the clicked project.
    document.querySelector('#dialog-title').textContent = project.title;
    document.querySelector('#dialog-category').textContent = project.category;
    document.querySelector('#dialog-description').textContent = project.description;
    document.querySelector('#dialog-features').replaceChildren(...project.features.map(feature => {
      const el = document.createElement('div');
      el.textContent = feature;
      return el;
    }));

    const projectLinks = window.PORTFOLIO_LINKS?.projects?.[id] || {};
    const ready = [...dialog.querySelectorAll('[data-project-link]')].map(el =>
      connectLink(el, projectLinks[el.dataset.projectLink])
    );
    document.querySelector('#project-link-note').hidden = ready.every(Boolean);

    dialog.showModal();
    dialog.querySelector('.close').focus();
});

// Close on the close button, backdrop click or the browser's Escape action.
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target === dialog) {
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) {
      dialog.close();
    }
  }
});
dialog.addEventListener('close', () => previous?.focus());

/* ==========================================================
   OPTIONAL SOUND — original ambient tone sequence.
   Off by default; playback starts only when the user clicks.
   Edit the notes array or the gain values to adjust the audio.
   ========================================================== */
const sound = document.querySelector('#sound');
let audio, master, loop, on = false;

function play() {
  if (!audio || !master) return;
  const notes = [48,55,64,67,72,0,69,67,45,52,60,64,67,0,64,0,41,48,57,60,64,0,67,69,43,50,59,62,67,0,62,0];
  notes.forEach((note, i) => {
    if (!note) return;
    const t = audio.currentTime + .1 + i * .53;
    [1,2,3].forEach((n, j) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = 440 * 2 ** ((note - 69) / 12) * n;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime([.05,.01,.003][j], t + .035);
      gain.gain.exponentialRampToValueAtTime(.00001, t + 3.6 / n);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 3.7 / n);
    });
  });
}

sound.addEventListener('click', async () => {
  on = !on;
  sound.setAttribute('aria-pressed', String(on));
  sound.querySelector('.sound-label').textContent = on ? 'Sound on' : 'Sound off';

  // Fade out instead of stopping abruptly.
  if (!on) {
    clearInterval(loop);
    const old = audio;
    if (old) {
      master.gain.setTargetAtTime(0, old.currentTime, .05);
      setTimeout(() => old.close().catch(() => {}), 350);
    }
    return;
  }

  try {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    master = audio.createGain();
    master.connect(audio.destination);
    await audio.resume();
    if (on) {
      play();
      loop = setInterval(play, 16960);
    }
  } catch {
    on = false;
    sound.setAttribute('aria-pressed', 'false');
    sound.querySelector('.sound-label').textContent = 'Sound off';
  }
});

/* ==========================================================
   ANONYMOUS FEEDBACK FORM
   The browser sends the message to the Vercel server via POST /api/feedback.
   No identity is collected by this form.
   ========================================================== */
const form = document.querySelector('form.feedback');
const result = document.querySelector('#result');
const submit = form.querySelector('button');

form.addEventListener('submit', async e => {
  e.preventDefault();
  const message = form.querySelector('textarea').value.trim();
  if (!message) {
    result.textContent = 'Please write a message first.';
    return;
  }
  submit.disabled = true;
  result.textContent = 'Sending…';
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    if (response.status === 503) {
      result.textContent = 'Feedback is not available yet. Please check back later.';
      return;
    }
    if (response.status !== 201 || !data.saved) throw Error();
    form.reset();
    result.textContent = 'Thank you! Your feedback was saved.';
  } catch {
    result.textContent = 'Couldn’t save your message. Please try again.';
  } finally {
    submit.disabled = false;
  }
});

/* INDIA LOCAL TIME — change the IANA time zone to display another location. */
function clock() {
  document.querySelector('time').textContent = new Date().toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit'
  });
}
clock();
setInterval(clock, 10000);
