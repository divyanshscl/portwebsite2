// Divyansh Bidsar — Portfolio v7
// Vanilla JS only. Nothing here sends data anywhere.
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Theme (light by default, like the reference) ----------
   Storage is wrapped so the page still works where browser storage
   is blocked (sandboxed previews, private mode): without this guard
   one blocked call would stop the whole script and hide every
   section below the hero. */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable — theme just won't be remembered */ } }
};
const themeOpts = $$('.theme-opt');
const themeIndicator = $('.theme-indicator');
const savedTheme = store.get('db-theme-v8');
if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);
function moveThemeIndicator() {
  const active = $('.theme-opt.active');
  if (!active || !themeIndicator) return;
  themeIndicator.style.width = active.offsetWidth + 'px';
  themeIndicator.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}
function syncThemeUI() {
  const name = document.documentElement.getAttribute('data-theme') || 'dark';
  themeOpts.forEach(b => {
    const on = b.dataset.themeChoice === name;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  requestAnimationFrame(moveThemeIndicator);
}
themeOpts.forEach(b => b.addEventListener('click', () => {
  const next = b.dataset.themeChoice;
  document.documentElement.setAttribute('data-theme', next);
  store.set('db-theme-v8', next);
  syncThemeUI();
}));
window.addEventListener('resize', moveThemeIndicator);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThemeIndicator);
syncThemeUI();

/* ---------- Nav sliding indicator (the professional nav animation) ----------
   One pill glides to whichever nav link is active, following the scrollspy
   as you scroll and jumping on click. Same pattern as the theme switch's
   sliding pill. The pill itself carries the gradient; the active link's
   own background is transparent so the pill shows through. */
const pillNav = $('.pill-nav');
const navIndicator = $('.nav-indicator');
function moveNavIndicator() {
  const active = $('.nav-link.active');
  if (!active || !navIndicator || !pillNav) return;
  if (pillNav.offsetWidth === 0) return; // nav hidden on small screens
  navIndicator.style.width = active.offsetWidth + 'px';
  navIndicator.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}
window.addEventListener('resize', moveNavIndicator);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveNavIndicator);
// The scrollspy changes .active as you scroll — follow it.
if (pillNav && 'MutationObserver' in window) {
  new MutationObserver(() => requestAnimationFrame(moveNavIndicator)).observe(pillNav, { attributes: true, subtree: true, attributeFilter: ['class'] });
}
$$('.nav-link').forEach(a => a.addEventListener('click', () => requestAnimationFrame(moveNavIndicator)));
moveNavIndicator();

/* The orbiting dot is SMIL animation, which CSS cannot stop — so for
   users who prefer reduced motion, remove the dot entirely. */
if (reducedMotion) {
  const orbitDot = $('.orbit-dot');
  if (orbitDot) orbitDot.remove();
}

/* ---------- Orbiting dot: travels around the hero loop forever ----------
   Done in JS (not SMIL animateMotion): the SMIL version never moved in
   a real browser check, while this one works everywhere. The dot's
   position is computed on the same ellipse the loop draws (cx 340,
   cy 160, rx 322, ry 142), one full round every 7 seconds. */
const orbitDot = $('#orbitDot');
if (orbitDot && !reducedMotion) {
  const ORBIT = { cx: 340, cy: 160, rx: 322, ry: 142, dur: 7000 };
  let orbitStart = null;
  function orbitTick(now) {
    if (orbitStart === null) orbitStart = now;
    const t = ((now - orbitStart) % ORBIT.dur) / ORBIT.dur * Math.PI * 2;
    orbitDot.setAttribute('cx', (ORBIT.cx + ORBIT.rx * Math.cos(t)).toFixed(1));
    orbitDot.setAttribute('cy', (ORBIT.cy + ORBIT.ry * Math.sin(t)).toFixed(1));
    requestAnimationFrame(orbitTick);
  }
  requestAnimationFrame(orbitTick);
}

/* ---------- Header shadow on scroll + back-to-top ---------- */
const header = $('#siteHeader');
const toTop = $('#toTop');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 30);
  toTop.classList.toggle('show', window.scrollY > 600);
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

/* ---------- Scroll progress bar + hero parallax (transform only) ---------- */
const scrollProgress = $('#scrollProgress');
const heroPhotoWrap = $('.hero-photo-wrap');
const heroLaptopWrap = $('.hero-laptop-wrap');
const heroEl = $('#home');
let scrollTicking = false;
function updateScrollFX() {
  scrollTicking = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  if (scrollProgress) scrollProgress.style.transform = 'scaleX(' + p + ')';
  if (heroPhotoWrap && heroEl && !reducedMotion) {
    const heroH = heroEl.offsetHeight;
    if (window.scrollY < heroH) {
      const drift = Math.min(window.scrollY * 0.12, 20);
      heroPhotoWrap.style.transform = 'translateY(' + drift + 'px)';
      if (heroLaptopWrap) heroLaptopWrap.style.transform = 'translateY(' + drift + 'px)';
    }
  }
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScrollFX); }
}, { passive: true });
updateScrollFX();

/* ---------- Mobile menu ---------- */
const menuBtn = $('#menuBtn');
const mobileMenu = $('#mobileMenu');
function closeMenu() {
  mobileMenu.classList.remove('open');
  header.classList.remove('menu-open');
  menuBtn.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}
menuBtn.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  header.classList.toggle('menu-open', open);
  menuBtn.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
});
$$('#mobileMenu a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* ---------- Toast (honest socials) ---------- */
const toast = $('#toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
}
$$('[data-social]').forEach(btn => {
  btn.addEventListener('click', () => {
    showToast(btn.dataset.social + ' — I haven\u2019t shared that one yet. GitHub is the place to find me.');
  });
});

/* ---------- Scroll reveal ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); revealObserver.unobserve(entry.target); }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- Scrollspy for the pill nav ---------- */
const spyLinks = $$('.nav-link');
const spyObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    spyLinks.forEach(l => l.classList.toggle('active', l.dataset.spy === entry.target.id));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
['home', 'about', 'journey', 'skills', 'projects', 'contact'].forEach(id => {
  const el = document.getElementById(id);
  if (el) spyObserver.observe(el);
});

/* ---------- Animated stat numbers (once, when visible) ---------- */
const statsBar = $('.stats-bar');
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    countObserver.disconnect();
    $$('[data-count]', statsBar).forEach(el => {
      const target = Number(el.dataset.count);
      if (reducedMotion) { el.textContent = target; return; }
      const start = performance.now(), dur = 1200;
      (function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  });
}, { threshold: 0.4 });
if (statsBar) countObserver.observe(statsBar);

/* ---------- Project carousel ---------- */
const projGrid = $('#projectGrid');
const projPrev = $('#projPrev');
const projNext = $('#projNext');
function projStep(dir) {
  if (!projGrid) return;
  const card = projGrid.querySelector('.project-card');
  const w = card ? card.getBoundingClientRect().width + 18 : 360;
  projGrid.scrollBy({ left: dir * w, behavior: reducedMotion ? 'auto' : 'smooth' });
}
if (projPrev) projPrev.addEventListener('click', () => projStep(-1));
if (projNext) projNext.addEventListener('click', () => projStep(1));

/* ---------- Skill snippet ---------- */
$$('.run-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const out = btn.parentElement.querySelector('.output');
    if (out) out.textContent = btn.dataset.output;
  });
});

/* ---------- Password checker — local only, nothing sent anywhere ---------- */
const pwInput = $('#pwInput');
const pwBar = $('#pwBar');
const pwVerdict = $('#pwVerdict');
const pwToggle = $('#pwToggle');
if (pwInput) pwInput.addEventListener('input', () => {
  const v = pwInput.value;
  const checks = [
    ['checkLen', v.length >= 8], ['checkUpper', /[A-Z]/.test(v)],
    ['checkLower', /[a-z]/.test(v)], ['checkDigit', /[0-9]/.test(v)],
    ['checkSymbol', /[^A-Za-z0-9]/.test(v)]
  ];
  let score = 0;
  checks.forEach(([id, ok]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('ok', ok);
    if (ok) score++;
  });
  pwBar.style.width = (score * 20) + '%';
  pwVerdict.textContent = !v ? 'Enter a password to check its strength.'
    : score <= 2 ? 'Weak — make it longer and add mixed characters.'
    : score <= 4 ? 'Good — add the missing type of character.'
    : 'Strong — long and mixed. Still use a unique one per site.';
});
if (pwToggle && pwInput) pwToggle.addEventListener('click', () => {
  const show = pwInput.type === 'password';
  pwInput.type = show ? 'text' : 'password';
  pwToggle.textContent = show ? 'Hide' : 'Show';
});

/* ---------- Subject filters ---------- */
$$('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    $$('.subject-card').forEach(card => {
      card.style.display = (f === 'all' || card.dataset.kind === f) ? '' : 'none';
    });
  });
});

/* ---------- Terminal ---------- */
const termInput = $('#termInput');
const termOutput = $('#termOutput');
function termPrint(html) {
  if (!termOutput) return;
  const p = document.createElement('p');
  p.innerHTML = html;
  termOutput.appendChild(p);
  termOutput.scrollTop = termOutput.scrollHeight;
}
if (termInput) termInput.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const raw = termInput.value;
  const cmd = raw.trim().toLowerCase();
  termPrint('<span class="t-green">➜</span> $ ' + raw.replace(/</g, '&lt;'));
  if (cmd === 'help') termPrint('Try: about, skills, subjects, journey, github, clear');
  else if (cmd === 'about') termPrint('Hi, I\u2019m Divyansh — first-year B.Tech at JECRC, Jaipur, and a Developer at NeNoX Forge. Still learning, still building.');
  else if (cmd === 'skills') termPrint('Python — my main language, still developing. HTML — learning, beginner.');
  else if (cmd === 'subjects') termPrint('Applied Physics, Applied Physics Lab, Communication Skills, Communication Skills Lab, Computer Programming & Logical Thinking, its Lab, Mathematics-I, Digital, Data & AI Literacy');
  else if (cmd === 'journey') termPrint('B.Tech 1st Year at JECRC Jaipur · Developer at NeNoX Forge');
  else if (cmd === 'github') { termPrint('GitHub: https://github.com/divyanshbidsar'); window.open('https://github.com/divyanshbidsar', '_blank'); }
  else if (cmd === 'clear') termOutput.innerHTML = '';
  else if (cmd) termPrint('Unknown command. Type help.');
  termInput.value = '';
});

/* ---------- Playground — sandboxed preview only ---------- */
const presets = {
  glitch: { html: '<button class="g">\n  ⚡ CLICK ME\n</button>', css: '.g {\n  padding: 14px 22px;\n  font-size: 18px;\n  background: #262524;\n  color: #e6dccb;\n  border: 2px solid #8a8175;\n  border-radius: 12px;\n  cursor: pointer;\n}', js: "document.querySelector('.g').onclick = function () {\n  this.textContent = '⚡ CLICKED!';\n  this.style.background = '#cbb89f';\n  this.style.color = '#262524';\n};" },
  card: { html: '<div class="c">\n  <h2>Simple Card</h2>\n  <p>Made by hand.</p>\n</div>', css: '.c {\n  background: #262524;\n  color: #ece9e4;\n  padding: 24px;\n  border-radius: 16px;\n  border: 1px solid #8a8175;\n  max-width: 320px;\n  font-family: sans-serif;\n}', js: '' },
  clock: { html: '<h2 id="t">--:--:--</h2>', css: 'h2 {\n  font-family: monospace;\n  font-size: 36px;\n}', js: "setInterval(function () {\n  document.getElementById('t').textContent = new Date().toLocaleTimeString();\n}, 1000);" },
  aurora: { html: '<div class="au">\n  <div class="orb o1"></div>\n  <div class="orb o2"></div>\n  <div class="orb o3"></div>\n  <div class="glass">\n    <h1>Future is built.</h1>\n    <p>By Divyansh — one line of code at a time.</p>\n    <button id="auBtn">✦ Change the light</button>\n  </div>\n</div>', css: 'body{margin:0;font-family:sans-serif;background:#0b0e14;color:#fff;overflow:hidden}\n.au{position:relative;min-height:100vh;display:grid;place-items:center;overflow:hidden}\n.orb{position:absolute;width:340px;height:340px;border-radius:50%;filter:blur(70px);opacity:.75;animation:drift 12s ease-in-out infinite alternate}\n.o1{background:#22d3ee;top:-60px;left:-40px}\n.o2{background:#a78bfa;bottom:-80px;right:-40px;animation-delay:-4s}\n.o3{background:#34d399;width:260px;height:260px;top:40%;left:55%;animation-delay:-8s}\n@keyframes drift{to{transform:translate(40px,-30px) scale(1.15)}}\n.glass{position:relative;z-index:1;max-width:420px;margin:16px;padding:34px 30px;border-radius:22px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(14px);text-align:center}\n.glass h1{margin:0 0 10px;font-size:30px;letter-spacing:-.5px}\n.glass p{margin:0 0 20px;color:#dbe4ee;line-height:1.6}\n.glass button{padding:12px 22px;border:0;border-radius:999px;background:#22d3ee;color:#082f3a;font-weight:800;font-size:15px;cursor:pointer}\n.glass button:hover{background:#a5f3fc}', js: "var hues=[0,120,200,280];var i=0;document.getElementById('auBtn').onclick=function(){\n  i=(i+1)%hues.length;\n  document.querySelector('.au').style.filter='hue-rotate('+hues[i]+'deg)';\n  this.textContent='✦ Light '+(i+1)+' of 4';\n};" },
  starfield: { html: '<canvas id="sky"></canvas>\n<div class="st">\n  <h1>DIVYANSH</h1>\n  <p>Think. Code. Secure.</p>\n</div>', css: 'body{margin:0;background:#05070d;color:#fff;font-family:sans-serif;overflow:hidden}\n#sky{position:fixed;inset:0;width:100%;height:100%}\n.st{position:relative;z-index:1;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}\n.st h1{margin:0;font-size:44px;letter-spacing:10px;text-shadow:0 0 24px rgba(103,232,249,.8)}\n.st p{margin:12px 0 0;color:#a5f3fc;letter-spacing:3px;font-size:15px}', js: "var c=document.getElementById('sky'),x=c.getContext('2d');var W,H,stars=[];\nfunction size(){W=c.width=innerWidth;H=c.height=innerHeight;}\nsize();addEventListener('resize',size);\nfor(var i=0;i<90;i++){stars.push({x:Math.random()*2000,y:Math.random()*1200,r:Math.random()*1.8+.4,s:Math.random()*.6+.15,o:Math.random()});}\n(function draw(){x.clearRect(0,0,W,H);for(var i=0;i<stars.length;i++){var s=stars[i];s.y+=s.s;if(s.y>H){s.y=0;s.x=Math.random()*W;}s.o+=.01;var a=.35+Math.abs(Math.sin(s.o))*.65;x.beginPath();x.arc(s.x%W,s.y,s.r,0,7);x.fillStyle='rgba(165,243,252,'+a+')';x.fill();}requestAnimationFrame(draw);})();" },
  blank: { html: '', css: '', js: '' }
};
const pgHtml = $('#pgHtml');
const pgCss = $('#pgCss');
const pgJs = $('#pgJs');
const pgPreview = $('#pgPreview');
const pgStatus = $('#pgStatus');
const pgCursor = $('#pgCursor');
const pgLines = $('#pgLines');
const pgConsoleBody = $('#pgConsoleBody');
const pgConsoleCount = $('#pgConsoleCount');
let pgConsoleMsgs = 0;
const pgConsoleEmpty = '<p class="pg-console-empty">Nothing logged yet — try <code>console.log("hello")</code> in the JavaScript tab.</p>';
function loadPreset(name) {
  const p = presets[name] || presets.blank;
  pgHtml.value = p.html; pgCss.value = p.css; pgJs.value = p.js;
  [pgHtml, pgCss, pgJs].forEach(pgUpdateGutter);
  const active = document.querySelector('.pg-editor:not(.hidden) textarea') || pgHtml;
  pgUpdateCursor(active);
  runPlayground();
}
function runPlayground() {
  if (!pgPreview) return;
  if (pgConsoleBody) { pgConsoleBody.innerHTML = pgConsoleEmpty; pgConsoleMsgs = 0; if (pgConsoleCount) pgConsoleCount.textContent = '0 messages'; }
  const bridge = '<script>(function(){var send=function(t,a){try{parent.postMessage({pgConsole:t,args:Array.prototype.slice.call(a).map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}})},"*")}catch(e){}};["log","info","warn","error"].forEach(function(m){var o=console[m];console[m]=function(){send(m,arguments);if(o)o.apply(console,arguments)}});window.addEventListener("error",function(e){send("error",[e.message])});})();<\/script>';
  const doc = '<!DOCTYPE html><html><head><style>' + pgCss.value + '</style></head><body>' + pgHtml.value + bridge + '<script>' + pgJs.value.replace(/<\/script>/g, '') + '<\/script></body></html>';
  pgPreview.srcdoc = doc;
  if (pgStatus) pgStatus.textContent = 'Preview updated.';
}
/* Console: messages posted from the preview iframe land here. */
window.addEventListener('message', e => {
  const d = e.data;
  if (!d || !d.pgConsole || !pgConsoleBody) return;
  pgConsoleMsgs++;
  const empty = pgConsoleBody.querySelector('.pg-console-empty');
  if (empty) empty.remove();
  const row = document.createElement('div');
  row.className = 'pg-console-row ' + d.pgConsole;
  row.textContent = '[' + d.pgConsole.toUpperCase() + '] ' + (d.args || []).join(' ');
  pgConsoleBody.appendChild(row);
  while (pgConsoleBody.children.length > 30) pgConsoleBody.removeChild(pgConsoleBody.firstChild);
  pgConsoleBody.scrollTop = pgConsoleBody.scrollHeight;
  if (pgConsoleCount) pgConsoleCount.textContent = pgConsoleMsgs + (pgConsoleMsgs === 1 ? ' message' : ' messages');
});
/* Line numbers + cursor position for the visible editor. */
function pgUpdateGutter(ta) {
  if (!ta) return;
  const pane = ta.closest('.pg-editor');
  const gutter = pane && pane.querySelector('.pg-gutter');
  if (!gutter) return;
  const n = ta.value.split('\n').length;
  let nums = '';
  for (let i = 1; i <= n; i++) nums += i + '\n';
  gutter.textContent = nums;
  gutter.scrollTop = ta.scrollTop;
}
function pgUpdateCursor(ta, cEl, lEl) {
  if (!ta) return;
  cEl = cEl || pgCursor;
  lEl = lEl || pgLines;
  if (!cEl) return;
  const pos = ta.selectionStart || 0;
  const before = ta.value.slice(0, pos);
  const ln = before.split('\n').length;
  const col = pos - before.lastIndexOf('\n');
  cEl.textContent = 'Ln ' + ln + ', Col ' + col;
  const total = ta.value.split('\n').length;
  if (lEl) lEl.textContent = total + (total === 1 ? ' line' : ' lines');
}
[pgHtml, pgCss, pgJs].forEach(el => {
  if (!el) return;
  el.addEventListener('input', () => { clearTimeout(pgTimer); pgTimer = setTimeout(runPlayground, 400); pgUpdateGutter(el); pgUpdateCursor(el); });
  el.addEventListener('keyup', () => pgUpdateCursor(el));
  el.addEventListener('click', () => pgUpdateCursor(el));
  el.addEventListener('scroll', () => pgUpdateGutter(el));
});
let pgTimer;
/* File tabs: one editor visible at a time, like a real code editor. */
$$('.pg-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.pg-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    $$('.pg-editor').forEach(p => p.classList.toggle('hidden', p.dataset.pane !== tab.dataset.tab));
    const ta = document.querySelector('.pg-editor[data-pane="' + tab.dataset.tab + '"] textarea');
    if (ta) { pgUpdateGutter(ta); pgUpdateCursor(ta); ta.focus(); }
  });
});
$$('.pg-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.pg-preset').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadPreset(btn.dataset.preset);
  });
});
const pgRun = $('#pgRun');
if (pgRun) pgRun.addEventListener('click', () => { if (pgMode === 'code') runCode(); else runPlayground(); });
const pgRefresh = $('#pgRefresh');
if (pgRefresh) pgRefresh.addEventListener('click', runPlayground);
const pgReset = $('#pgReset');
if (pgReset) pgReset.addEventListener('click', () => {
  if (pgMode === 'code') {
    if (pgCode) pgCode.value = pgCodeSample(pgLang);
    codeDrafts[pgLang] = pgCode.value;
    pgUpdateGutter(pgCode);
    pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines);
    if (pgCodeStatus) pgCodeStatus.textContent = 'Reset to the sample.';
  } else loadPreset('glitch');
});
const pgCopy = $('#pgCopy');
if (pgCopy) pgCopy.addEventListener('click', async () => {
  if (pgMode === 'code') {
    try {
      await navigator.clipboard.writeText(pgCode.value);
      if (pgCodeStatus) pgCodeStatus.textContent = 'Copied.';
    } catch { if (pgCodeStatus) pgCodeStatus.textContent = 'Copy failed — select the code manually.'; }
    return;
  }
  try {
    await navigator.clipboard.writeText(pgHtml.value + '\n<style>\n' + pgCss.value + '\n</style>\n<script>\n' + pgJs.value + '\n<\/script>');
    if (pgStatus) pgStatus.textContent = 'Copied.';
  } catch { if (pgStatus) pgStatus.textContent = 'Copy failed — select the code manually.'; }
});
const pgDownload = $('#pgDownload');
if (pgDownload) pgDownload.addEventListener('click', () => {
  if (pgMode === 'code') {
    try {
      const blob = new Blob([pgCode.value], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = CODE_LANGS[pgLang].file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      if (pgCodeStatus) pgCodeStatus.textContent = 'Downloaded ' + CODE_LANGS[pgLang].file + '.';
    } catch { if (pgCodeStatus) pgCodeStatus.textContent = 'Download failed in this browser.'; }
    return;
  }
  const doc = '<!DOCTYPE html>\n<html>\n<head>\n<meta charset="UTF-8">\n<title>My Playground Page</title>\n<style>\n' + pgCss.value + '\n</style>\n</head>\n<body>\n' + pgHtml.value + '\n<script>\n' + pgJs.value + '\n<\/script>\n</body>\n</html>';
  try {
    const blob = new Blob([doc], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'divyansh-playground.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    if (pgStatus) pgStatus.textContent = 'Downloaded — open the file in any browser.';
  } catch { if (pgStatus) pgStatus.textContent = 'Download failed in this browser.'; }
});
const pgConsoleToggle = $('#pgConsoleToggle');
if (pgConsoleToggle) pgConsoleToggle.addEventListener('click', () => {
  const isHidden = pgConsoleBody.classList.toggle('hidden');
  pgConsoleToggle.setAttribute('aria-expanded', String(!isHidden));
  pgConsoleToggle.childNodes[0].textContent = isHidden ? '▸ Console ' : '▾ Console ';
});
if (pgHtml) loadPreset('glitch');

/* ---------- Playground — Code mode: Python, C, C++, Java, JS, Go ----------
   Runs for real on Judge0 CE, a free public code runner (no key).
   If it cannot be reached, Run says so honestly instead of
   pretending the code ran. */
const CODE_LANGS = {
  python: { label: 'Python', file: 'main.py', ext: 'py', judge0: 71, code: `# Hi, I'm Divyansh — this is Python, my main language.
# A little star, drawn with code.

name = "Divyansh"
print("Hello, I'm", name)
print()

size = 5
for row in range(size):
    print(" " * (size - row - 1) + "*" * (2 * row + 1))
for row in range(size - 2, -1, -1):
    print(" " * (size - row - 1) + "*" * (2 * row + 1))

print()
print("Think. Code. Secure.")` },
  c: { label: 'C', file: 'main.c', ext: 'c', judge0: 50, code: `#include <stdio.h>

int main() {
    printf("Hello, I'm Divyansh\\n");
    printf("2 + 3 = %d\\n", 2 + 3);
    return 0;
}` },
  cpp: { label: 'C++', file: 'main.cpp', ext: 'cpp', judge0: 54, code: `#include <iostream>

int main() {
    std::cout << "Hello, I'm Divyansh\\n";
    std::cout << "2 + 3 = " << 2 + 3 << "\\n";
    return 0;
}` },
  java: { label: 'Java', file: 'Main.java', ext: 'java', judge0: 62, code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, I'm Divyansh");
        System.out.println("2 + 3 = " + (2 + 3));
    }
}` },
  javascript: { label: 'JavaScript', file: 'main.js', ext: 'js', judge0: 63, code: `// Hi, I'm Divyansh — JavaScript runs for real here.
console.log("Hello, I'm Divyansh");
console.log("2 + 3 =", 2 + 3);` },
  go: { label: 'Go', file: 'main.go', ext: 'go', judge0: 60, code: `package main

import "fmt"

func main() {
    fmt.Println("Hello, I'm Divyansh")
    fmt.Println("2 + 3 =", 2+3)
}` }
};
let pgMode = 'web';
let pgLang = 'python';
const codeDrafts = {};
const pgCode = $('#pgCode');
const pgStdin = $('#pgStdin');
const pgCodeFile = $('#pgCodeFile');
const pgCodeCursor = $('#pgCodeCursor');
const pgCodeLines = $('#pgCodeLines');
const pgCodeStatus = $('#pgCodeStatus');
const pgOutputBody = $('#pgOutputBody');
const pgOutputMeta = $('#pgOutputMeta');
const pgWebView = $('#pgWebView');
const pgCodeView = $('#pgCodeView');
const pgPresetsRow = $('#pgPresetsRow');
function pgCodeSample(lang) { return CODE_LANGS[lang].code; }
function setPgLang(lang) {
  if (pgCode) codeDrafts[pgLang] = pgCode.value;
  pgLang = lang;
  $$('.pg-lang').forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
  if (pgCode) pgCode.value = codeDrafts[lang] || pgCodeSample(lang);
  if (pgCodeFile) pgCodeFile.textContent = CODE_LANGS[lang].file;
  if (pgDownload) pgDownload.textContent = '↓ Download .' + CODE_LANGS[lang].ext;
  pgUpdateGutter(pgCode);
  pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines);
  if (pgCodeStatus) pgCodeStatus.textContent = 'Ready — press Run to execute.';
}
function setPgMode(mode) {
  pgMode = mode;
  $$('.pg-mode-btn').forEach(b => { const on = b.dataset.mode === mode; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  if (pgWebView) pgWebView.classList.toggle('hidden', mode !== 'web');
  if (pgCodeView) pgCodeView.classList.toggle('hidden', mode !== 'code');
  if (pgPresetsRow) pgPresetsRow.classList.toggle('hidden', mode !== 'web');
  if (pgDownload) pgDownload.textContent = mode === 'code' ? '↓ Download .' + CODE_LANGS[pgLang].ext : '↓ Download .html';
  if (mode === 'code' && pgCode) { pgUpdateGutter(pgCode); pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines); }
}
$$('.pg-mode-btn').forEach(b => b.addEventListener('click', () => setPgMode(b.dataset.mode)));
$$('.pg-lang').forEach(b => b.addEventListener('click', () => setPgLang(b.dataset.lang)));
if (pgCode) {
  pgCode.addEventListener('input', () => { pgUpdateGutter(pgCode); pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines); });
  pgCode.addEventListener('keyup', () => pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines));
  pgCode.addEventListener('click', () => pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines));
  pgCode.addEventListener('scroll', () => pgUpdateGutter(pgCode));
  pgCode.value = pgCodeSample('python');
  pgUpdateGutter(pgCode);
  pgUpdateCursor(pgCode, pgCodeCursor, pgCodeLines);
}
let pgRunController;
async function runCode() {
  const lang = CODE_LANGS[pgLang];
  if (pgOutputBody) pgOutputBody.innerHTML = '<p class="pg-output-empty">Running…</p>';
  if (pgOutputMeta) pgOutputMeta.textContent = 'Running…';
  if (pgCodeStatus) pgCodeStatus.textContent = 'Running your ' + lang.label + ' code…';
  if (pgRunController) pgRunController.abort();
  pgRunController = new AbortController();
  const timer = setTimeout(() => pgRunController.abort(), 30000);
  try {
    const res = await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_code: pgCode.value, language_id: lang.judge0, stdin: pgStdin ? pgStdin.value : '' }),
      signal: pgRunController.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('Runner replied ' + res.status);
    const data = await res.json();
    if (pgOutputBody) {
      pgOutputBody.innerHTML = '';
      const add = (text, cls) => {
        if (!text) return;
        const div = document.createElement('div');
        if (cls) div.className = cls;
        div.textContent = text;
        pgOutputBody.appendChild(div);
      };
      add(data.stdout || '');
      add(data.stderr || '', 'pg-output-err');
      add(data.compile_output || '', 'pg-output-err');
      if (!pgOutputBody.children.length) {
        const p = document.createElement('p');
        p.className = 'pg-output-empty';
        p.textContent = '(No output — the program ran but printed nothing.)';
        pgOutputBody.appendChild(p);
      }
    }
    const desc = data.status ? data.status.description : 'Done';
    if (pgOutputMeta) pgOutputMeta.textContent = desc + (data.time != null ? ' · ' + data.time + 's' : '');
    if (pgCodeStatus) pgCodeStatus.textContent = 'Finished — ' + desc + '.';
  } catch (err) {
    clearTimeout(timer);
    if (pgOutputBody) pgOutputBody.innerHTML = '<p class="pg-output-error">Couldn’t reach the code runner. Check your internet and try again — or copy the code and run it in any online compiler.</p>';
    if (pgOutputMeta) pgOutputMeta.textContent = 'Runner unreachable';
    if (pgCodeStatus) pgCodeStatus.textContent = 'Run failed — no internet, or the runner is busy.';
  }
}
const pgOutputClear = $('#pgOutputClear');
if (pgOutputClear) pgOutputClear.addEventListener('click', () => {
  if (pgOutputBody) pgOutputBody.innerHTML = '<p class="pg-output-empty">Press Run to execute your code. Output will appear here.</p>';
  if (pgOutputMeta) pgOutputMeta.textContent = 'Not run yet';
});

/* ---------- Tilt on the profile card — desktop only, transform only ---------- */
if (window.matchMedia('(pointer:fine)').matches && !reducedMotion) {
  $$('.tilt').forEach(card => {
    let raf = null;
    card.addEventListener('mousemove', e => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(800px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
      });
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ---------- Footer year ---------- */
$('#year').textContent = new Date().getFullYear();
