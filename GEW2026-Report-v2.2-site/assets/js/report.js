/* GEW 2026 Basra — Experience & Impact Report · interactions and charts */
{
const R = window.REPORT || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => (n == null ? null : Number(n).toLocaleString('en-US'));
const pct = (a, b) => (b ? (a / b * 100).toFixed(1) : null);
const LOGO = 'assets/img/logos/';
const PENDING = '<span class="pending">Awaiting data</span>';

/* ---------- Chapters: rail + menu ---------- */
const chapters = $$('section.ch[data-title]');
['behind','impact','credits'].forEach(id => { const s = document.getElementById(id); s && s.classList.add('deep'); });
const railHTML = chapters.map((s, i) => `<li${s.classList.contains('deep') ? ' class="deep"' : ''}><a href="#${s.id}" data-ch="${s.id}"><span>${i + 1}</span>${esc(s.dataset.title)}</a></li>`).join('');
$('#railList').innerHTML = railHTML;
$('#menuList').innerHTML = chapters.map((s, i) => `<li${s.classList.contains('deep') ? ' class="deep"' : ''}><a href="#${s.id}"><b>${i + 1}</b>${esc(s.dataset.title)}</a></li>`).join('');
const menu = $('#menu');
$('#menuBtn').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-close]') || e.target.closest('a')) menu.close(); });

// Active chapter in the rail. Scrolls only the rail itself (never the page), so it can't interrupt smooth scrolling.
const railOl = $('#railList'), railLinks = $$('.rail a');
let activeCh = '';
const setActive = id => {
  if (id === activeCh) return; activeCh = id;
  railLinks.forEach(a => a.classList.toggle('on', a.dataset.ch === id));
  const on = railLinks.find(a => a.dataset.ch === id);
  if (on && railOl.offsetParent !== null) {
    const li = on.parentElement, target = li.offsetLeft - (railOl.clientWidth - li.offsetWidth) / 2;
    railOl.scrollTo({ left: Math.max(0, target), behavior: 'auto' });
  }
};
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id); });
}, { rootMargin: '-45% 0px -50% 0px' });
chapters.forEach(s => io.observe(s));

/* ---------- Progress + back to top ---------- */
// Scroll progress: one rAF-batched update per frame, cached page height, transform-only (no layout).
const prog = $('#progress'), toTop = $('#toTop');
let maxScroll = 1, ticking = false, topShown = false;
const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
const paint = () => {
  ticking = false;
  const y = scrollY;
  prog.style.transform = `scaleX(${Math.min(1, y / maxScroll).toFixed(4)})`;
  const show = y > 900;
  if (show !== topShown) { topShown = show; toTop.classList.toggle('on', show); }
};
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });
if ('ResizeObserver' in window) { const pageRO = new ResizeObserver(() => { measure(); onScroll(); }); pageRO.observe(document.body); }
measure(); paint();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

/* ---------- Reading mode ---------- */
const setMode = m => {
  document.body.classList.toggle('exec', m === 'exec');
  $$('.mode button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  try { localStorage.setItem('gew-mode', m); } catch (e) {}
};
$$('.mode button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
let saved = 'full'; try { saved = localStorage.getItem('gew-mode') || 'full'; } catch (e) {}
setMode(saved);

/* ---------- Print ---------- */
const prepPrint = () => { $$('details').forEach(d => { d.dataset.wasOpen = d.open ? '1' : ''; d.open = true; }); };
const unprepPrint = () => { $$('details').forEach(d => { d.open = d.dataset.wasOpen === '1'; }); };
addEventListener('beforeprint', prepPrint); addEventListener('afterprint', unprepPrint);
$('#printBtn').addEventListener('click', () => {
  try { window.print(); } catch (e) {}
  toast('If the print dialog does not open here, open the report in a full browser tab and press Ctrl + P (Cmd + P on Mac), then choose "Save as PDF".');
});
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:var(--ink);color:var(--paper);padding:12px 16px;border-radius:12px;font-size:14px;max-width:min(560px,92vw);z-index:90;box-shadow:0 10px 30px rgba(0,0,0,.25)'; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 7000);
}

/* ---------- Lightbox ---------- */
const lb = $('#lb');
document.addEventListener('click', e => {
  const img = e.target.closest('img.zoomable');
  if (img) { $('img', lb).src = img.currentSrc || img.src; $('img', lb).alt = img.alt; $('p', lb).textContent = img.alt; lb.showModal(); }
});
document.addEventListener('keydown', e => {
  const img = e.target.closest && e.target.closest('img.zoomable');
  if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); img.click(); }
});
$$('img.zoomable').forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); });
lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });

/* ---------- Scrollers ---------- */
$$('.scroller').forEach(sc => {
  const tr = $('.track', sc);
  $$('.sc-ctl button', sc).forEach(b => b.addEventListener('click', () => tr.scrollBy({ left: Number(b.dataset.dir) * Math.max(260, tr.clientWidth * 0.8), behavior: 'smooth' })));
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') tr.scrollBy({ left: 300 }); if (e.key === 'ArrowLeft') tr.scrollBy({ left: -300 }); });
});

/* ---------- Tooltip ---------- */
const tip = $('#tip');
// Tooltip: the move listener exists only while a tooltip is showing; position via transform.
const tipMove = e => { tip.style.transform = `translate3d(${Math.min(innerWidth - 270, e.clientX + 12)}px,${e.clientY + 14}px,0)`; };
document.addEventListener('pointerover', e => { const t = e.target.closest('[data-tip]'); if (!t) return; tip.textContent = t.dataset.tip; tip.classList.add('on'); tipMove(e); document.addEventListener('pointermove', tipMove, { passive: true }); });
document.addEventListener('pointerout', e => { if (e.target.closest('[data-tip]')) { tip.classList.remove('on'); document.removeEventListener('pointermove', tipMove); } });

/* ---------- Participation ---------- */
const ev = (R.participation && R.participation.events) || [];
const funnel = (el, e, colors) => {
  if (!el || !e) return;
  const max = e.registered;
  const rows = [['Registered', e.registered, colors[0]], ['Offered a place', e.accepted, colors[1]], ['Attended', e.attended, colors[2]]];
  el.innerHTML = rows.map(([l, v, c], i) => `
    <div class="fn-row"><span class="lbl">${l}</span><div><div class="fn-bar" style="width:${Math.max(28, v / max * 100)}%;background:${c}">${fmt(v)}</div></div></div>
    ${i === 1 ? `<div class="fn-rate">${pct(e.accepted, e.registered)}% acceptance rate</div>` : ''}
    ${i === 2 ? `<div class="fn-rate">${pct(e.attended, e.accepted)}% of those offered a place attended</div>` : ''}`).join('');
};
funnel($('#simFunnel'), ev.find(e => e.id === 'sim'), ['#3b6f66', '#b98a2e', '#e3b04b']);
funnel($('#ficFunnel'), ev.find(e => e.id === 'fic'), ['#34477f', '#c75440', '#ff6b4d']);

const cmp = $('#compare');
if (cmp && ev.length) {
  const max = Math.max(...ev.map(e => e.registered));
  cmp.innerHTML = ev.map(e => `
    <div style="margin:4px 0 8px"><b style="font-weight:500">${esc(e.name)}</b></div>
    <div class="bars" style="margin-bottom:22px">
      <div class="bar"><span class="small">Registered</span><span class="t"><i style="width:${e.registered / max * 100}%;background:var(--neu)"></i></span><span class="v">${e.registered}</span></div>
      <div class="bar"><span class="small">Offered a place</span><span class="t"><i style="width:${e.accepted / max * 100}%;background:var(--indigo)"></i></span><span class="v">${e.accepted}</span></div>
      <div class="bar"><span class="small">Attended</span><span class="t"><i style="width:${e.attended / max * 100}%;background:var(--saffron)"></i></span><span class="v">${e.attended}</span></div>
    </div>`).join('');
  const T = ev.reduce((a, e) => ({ r: a.r + e.registered, a: a.a + e.accepted, t: a.t + e.attended }), { r: 0, a: 0, t: 0 });
  const [s, f] = [ev.find(e => e.id === 'sim'), ev.find(e => e.id === 'fic')];
  const rows = [
    ['Registration records', s.registered, f.registered, T.r],
    ['Places offered', s.accepted, f.accepted, T.a],
    ['Acceptance rate', pct(s.accepted, s.registered) + '%', pct(f.accepted, f.registered) + '%', pct(T.a, T.r) + '%'],
    ['Attended', s.attended, f.attended, T.t],
    ['Attendance rate (of offered)', pct(s.attended, s.accepted) + '%', pct(f.attended, f.accepted) + '%', pct(T.t, T.a) + '%'],
    ['Feedback responses', R.feedback.sim.n, R.feedback.fic.n, R.feedback.sim.n + R.feedback.fic.n]
  ];
  $('#numTable').innerHTML = rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td style="text-align:right;font-variant-numeric:tabular-nums">${esc(v)}</td>`).join('')}</tr>`).join('');
}

/* ---------- Journey ---------- */
const journey = [
  ['Acceptance and welcome', 'A message with the persona, instructions, a help channel and the limits of what may be shared.', 'plan'],
  ['Choose a path', '"Develop an idea" or "explore and join". The coordinator can help switch paths.', 'plan'],
  ['Prepare', 'Problem and idea cards, or the fictional persona\'s CV written in English.', 'plan'],
  ['Share the persona', 'Persona cards posted on participants\' own accounts the night before Day 1, and reshared by Tafa3ul Hub.', 'seen'],
  ['Day 1 arrival', 'Registration, participant badge and opening screens: "you are entering the world."', 'seen'],
  ['Teams form', 'Idea owners and joiners talk, agree roles and salaries, and register their company.', 'seen'],
  ['Build the business', 'Business model, location and costs, plus a structure-building activity with no scoring.', 'seen'],
  ['Pitch to investors', 'Day 2: every team pitches to the five-member investment committee against a countdown timer.', 'seen'],
  ['Run the year', 'Twelve simulated months of Tafa3ul News, strategy and role decisions on the dashboard.', 'seen'],
  ['Results and awards', 'Final business reports and seven season awards, revealed one by one.', 'seen'],
  ['Evaluation', 'A post-event feedback form, answered by 21 participants.', 'seen']
];
const jt = $('#journeyTrack');
if (jt) jt.innerHTML = journey.map(([t, d, s], i) => `<article class="step"><div class="k"><span>Step ${i + 1}</span><span class="ev ${s}">${s === 'seen' ? 'Seen on the day' : 'As designed'}</span></div><b>${esc(t)}</b><p>${esc(d)}</p></article>`).join('');

/* ---------- Months / news ---------- */
const news = [
  ['Jan', 'N01', 'Things start moving', 'Businesses and residents announce interest in new products and services. Opportunities can be explored, but none are guaranteed orders.'],
  ['Feb', 'N02', 'The event opens its doors', 'A fictional event near the Shatt al-Arab brings visitors and organizers looking for services.'],
  ['Mar', 'N04', 'Service delays', 'External services that businesses depend on run late, and projects have to revisit what they can promise.'],
  ['Apr', 'N06', 'Alternatives from within the city', 'Local alternative services appear. Using them, or partnering, is optional.'],
  ['May', 'N09', 'Requests from local bodies', 'Local organizations invite offers. An invitation doesn\'t mean any project wins a contract.'],
  ['Jun', 'N20', 'Teaming up against the slowdown', 'With cautious customers, projects look for integrated offers or stay independent.'],
  ['Jul', 'N12', 'Summer heat', 'The heat forces projects to review service hours and the deadlines they can commit to.'],
  ['Aug', 'N13', 'Pressure on power and services', 'Strain on electricity and services forces projects to prioritize delivery.'],
  ['Sep', 'N15', 'Schedule slippage', 'Available slots tighten while new opportunities appear. Each project reviews its promises.'],
  ['Oct', 'N16', 'Basra Projects Fair', 'A fictional fair brings chances to present, meet and work together.'],
  ['Nov', 'N17', 'Reaching customers costs more', 'Customer-acquisition services become more expensive, so projects rethink their channels.'],
  ['Dec', 'N24', 'Year-end requests', 'Organizations want work finished before year end. Projects balance last-minute opportunities against realistic deadlines.']
];
const mEl = $('#months'), mDet = $('#monthDetail');
if (mEl) {
  mEl.innerHTML = news.map((n, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}"><b>${n[0]}</b><span>${esc(n[2])}</span></button>`).join('');
  const show = i => {
    const n = news[i];
    $$('button', mEl).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i)));
    mDet.innerHTML = `<div style="display:flex;gap:12px;align-items:baseline;flex-wrap:wrap"><b style="color:var(--sim-gold);font-weight:500">Month ${i + 1} · ${n[1]}</b><h4 style="margin:0">${esc(n[2])}</h4></div><p style="margin:8px 0 0;color:var(--sim-ink-2)">${esc(n[3])}</p><p class="small" style="margin:8px 0 0;color:#86a79c">Every role (CEO, Operations, Marketing, Finance, Sales) answered this news by choosing one of four options.</p>`;
  };
  mEl.addEventListener('click', e => { const b = e.target.closest('button'); b && show(Number(b.dataset.i)); });
  show(0);
}

/* ---------- Awards + ranking ---------- */
const A = R.awards || {};
const aw = $('#awards');
if (aw && A.prizes) {
  const name = p => esc(p.winner) + (p.latin && p.latin !== p.winner ? ` <span style="font-size:.6em;color:var(--sim-ink-2)">${esc(p.latin)}</span>` : '');
  aw.innerHTML = A.prizes.map(p => p.n === 1 ? `
    <article class="award first"><div class="trophy" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg></div>
      <div><span class="an">Award ${p.n} · <span lang="ar">${esc(p.ar)}</span></span><h4>${esc(p.title)}</h4><div class="win" lang="ar">${name(p)}</div><p>${esc(p.def)}</p></div>
      <div style="text-align:end"><span class="an">${esc(p.metric)}</span><div class="val" style="font-size:clamp(26px,3vw,40px)">${esc(p.value)}</div></div></article>` : `
    <article class="award"><span class="an">Award ${p.n} · <span lang="ar">${esc(p.ar)}</span></span><h4>${esc(p.title)}</h4><div class="win">${name(p)}</div><div><span class="an">${esc(p.metric)}: </span><span class="val">${esc(p.value)}</span></div><p>${esc(p.def)}</p></article>`).join('');
}
const rk = $('#ranking');
if (rk && A.ranking) {
  rk.innerHTML = A.ranking.map((r, i) => `<div class="bar${i === 0 ? ' top' : ''}"><span>${i + 1}. <span lang="${/[؀-ۿ]/.test(r.project) ? 'ar' : 'en'}">${esc(r.project)}</span>${r.latin !== r.project ? ` <span class="small" style="color:var(--sim-ink-2)">${esc(r.latin)}</span>` : ''}</span><span class="t"><i style="width:${r.score}%"></i></span><span class="v">${r.score.toFixed(2)}</span></div>`).join('');
}

const ck = $('#cashRank');
if (ck && R.cashRanking) {
  const cm = Math.max(...R.cashRanking.map(r => r.cash));
  ck.innerHTML = R.cashRanking.map((r, i) => `<div class="bar${i === 0 ? ' top' : ''}"><span>${i + 1}. <span lang="${/[\u0600-\u06FF]/.test(r.project) ? 'ar' : 'en'}">${esc(r.project)}</span>${r.latin ? ` <span class="small" style="color:var(--sim-ink-2)">${esc(r.latin)}</span>` : ''}</span><span class="t"><i style="width:${r.cash / cm * 100}%"></i></span><span class="v">${(r.cash / 1e6).toFixed(1)}M</span></div>`).join('');
}
$$('#cityAnnot .pin').forEach(pin => {
  const on = () => { $$('#cityAnnot .pin').forEach(x => x.classList.toggle('on', x === pin)); $$('#cityAnnot .annot-key li').forEach(li => li.classList.toggle('on', li.id === 'an' + pin.dataset.n)); };
  pin.addEventListener('click', on); pin.addEventListener('focus', on); pin.addEventListener('mouseenter', on);
});
$$('#cityAnnot .annot-key li').forEach(li => li.addEventListener('mouseenter', () => { const n = li.id.slice(2); $$('#cityAnnot .pin').forEach(x => x.classList.toggle('on', x.dataset.n === n)); $$('#cityAnnot .annot-key li').forEach(x => x.classList.toggle('on', x === li)); }));

/* ---------- Event 2: evening, cases, products, rubric ---------- */
const evening = [['Welcome and challenge reveal', 25, '4:00', '#3b4f8f'], ['Ideas: understand, ideate, sketch', 90, '4:25', '#ff6b4d'], ['Submit, visualize, prepare the presentation', 70, '5:55', '#c75440'], ['Six team presentations', 35, '7:05', '#f3a712']];
const evEl = $('#evening');
if (evEl) {
  evEl.innerHTML = evening.map(([t, m, s, c]) => `<div style="flex:${m};background:${c}" data-tip="${s} PM · ${t} · ${m} min"><b>${m} min</b><span>${s}</span></div>`).join('');
  $('#evLegend').style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))';
  $('#evLegend').innerHTML = evening.map(([t, m, s]) => `<div><b>${s} PM</b>${esc(t)}</div>`).join('');
}
const cases = [
  ['01', 'Health and elderly care', 'Who Gave Grandpa His Medicine?', 'من أعطى جدّي الدواء؟', 'Grandpa, 74, and four family members', 'Make the status of every dose clear to everyone at home, at any moment, at a glance.', ['No app or smartphone', 'Does not diagnose or change doses', 'Works during power cuts', 'Suits weak eyesight and fingers', 'Safe around small children'], '30,000 IQD per unit', 'A full-day usage scenario', 'Team A'],
  ['02', 'Engineering and workplace safety', 'A Third Hand on the Rooftop', 'يدٌ ثالثة فوق السطح', 'Hassan, 28, a mobile air-conditioning technician', 'Free the technician\'s hands at the critical moments without adding any new risk.', ['Portable: fits the tool bag', 'No motors or automation', 'Adds no fall or cut risk', 'Durable in heat, dust and daily use', 'Made and repaired locally'], '40,000 IQD per unit', 'A sequence drawing of the moment on the ladder', 'Team C'],
  ['03', 'Inclusive education', 'Lost in a Class of 45', 'تائهة بين 45 تلميذًا', 'Zainab, 9, and her class teacher', 'Let every pupil know where they are in an activity, and let the teacher see who needs help, without embarrassing anyone.', ['No screen, app or battery', 'Does not single out a pupil', 'Works for a shared three-step task', 'Reusable with any activity', 'Set up in one minute or less'], '5,000 IQD per pupil', 'A lesson scenario from the pupil\'s and teacher\'s view', 'Team B'],
  ['04', 'Urban life and accessibility', 'Waiting in 50°C Heat', 'انتظارٌ تحت شمس الخمسين', 'Um Haider, 63, waiting for the minibus', 'Give someone waiting a few minutes a safe place to rest, at a stop never designed to be one.', ['No electricity', 'Leaves a path for a wheelchair', 'Usable at midday', 'Withstands sun, dust and misuse', 'Built locally in one day', 'Cannot be taken over by one shop'], '500,000 IQD per unit', 'A top-down plan of pavement, shops and street', 'Team E'],
  ['05', 'Sustainability and circular design', 'The Cup That Never Comes Back', 'الكوب الذي لا يعود', 'University students and the college tea kiosk', 'Make reuse easier than throwing away, for the student and the kiosk owner alike.', ['No disposable alternative', 'Hygienic, cleaned with little water', 'Hand-over in under a minute', 'Few materials for hundreds of uses', 'Fits how students really behave', 'A return point without an app'], '4,000 IQD per cup or equivalent', 'The product life cycle and cups saved per week', 'Team D'],
  ['06', 'Food and agriculture', 'Noon Tomatoes', 'طماطم الظهيرة', 'Abu Mustafa, a vegetable stall owner', 'Keep vegetables fresh until evening, without electricity and without hiding them from customers.', ['No electricity or compressor', 'Low-cost local materials', 'Safe for contact with food', 'Uses little water', 'Set up by one person', 'Goods stay visible'], '75,000 IQD per unit', 'One spoilage mechanism and how to slow it', 'Team F']
];
const cEl = $('#cases');
if (cEl) cEl.innerHTML = cases.map(c => `<article class="case"><span class="dom">Challenge ${c[0]} · ${esc(c[1])}</span><h4>${esc(c[2])}</h4><div class="ar-t" lang="ar">${esc(c[3])}</div><div class="user"><b style="font-weight:500;color:#fff">User:</b> ${esc(c[4])}</div><div class="hmw">How might we ${esc(c[5].charAt(0).toLowerCase() + c[5].slice(1))}</div><ul>${c[6].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="cap">Cost cap (estimate): <b>${esc(c[7])}</b><br>Extra output: ${esc(c[8])}<br>Solved by: <b>${esc(c[9])}</b></div></article>`).join('');

const products = [
  { id: 'a', team: 'Team A', ch: 'Challenge 01 · Who Gave Grandpa His Medicine?', name: 'Al-Itimad Disc', ar: 'قرص الاعتماد', img: 'team-a-itimad-disc.jpg', file: '3d/team-a-al-itimad-disc.html',
    what: 'A wall-mounted weekly medicine organizer. It is filled from the top, and each day has a one-piece side drawer that combines the morning, noon and night compartments, so it is harder to mix up a day\'s doses or forget which one was taken.',
    how: 'Open the top cover, fill all seven days and close it. Pressing a drawer lets a rear spring push it out one step, and locking fingers hold it at each stop. A pull limiter stops the drawer from coming out completely.',
    spec: [['User', 'Older adults and people with chronic illness'], ['Size', '≈ 26 × 26 × 15 cm'], ['Materials', 'Plastic housing and drawers, metal springs, rail with pull limiter, wall bracket'], ['Layout', '7 day sectors × 3 compartments (21)']] },
  { id: 'c', team: 'Team C', ch: 'Challenge 02 · A Third Hand on the Rooftop', name: 'Hookat Al-Amir · "Third Hand"', ar: 'هوكات الامير', img: 'team-c-hookat.jpg', file: '3d/team-c-hookat-al-amir.html',
    what: 'A removable, ladder-mounted support with two upward-facing hooks. It temporarily holds an outdoor air-conditioner cover, so a technician on an aluminium ladder doesn\'t need an extra pair of hands.',
    how: 'Clamp it to the ladder\'s side rails at the right height, tighten the butterfly screws and engage the secondary lock. Then rest the AC cover on the hooks. Rubber pads grip the rails and protect them.',
    spec: [['User', 'AC technicians and installers working from ladders'], ['Size', 'Each clamp ≈ 15 × 8 × 10 cm'], ['Materials', 'Metal clamps and hooks, threaded butterfly screws, rubber pads']] },
  { id: 'b', team: 'Team B', ch: 'Challenge 03 · Lost in a Class of 45', name: 'Borady', ar: 'بوردي', img: 'team-b-borady-revised.jpg', file: '3d/team-b-borady.html', alt: '3d/team-b-borady-earlier.html',
    what: 'A two-faced acrylic board on each pupil\'s desk. The pupil\'s side is a whiteboard for following the activity. The teacher\'s side is a clear pocket: sliding a red paper into it is a silent request for help.',
    how: 'When a pupil needs help, they slide the red paper into the clear pocket. The teacher sees it from anywhere in the room, comes over and removes it. No one has to raise a hand in front of 45 classmates.',
    spec: [['User', 'Primary pupils aged 8–11 and their teacher'], ['Size', '≈ 21 × 15 × 4 cm'], ['Materials', 'Clear acrylic, whiteboard sheet, red paper'], ['Cost as submitted', '3,000 IQD per unit']] },
  { id: 'e', team: 'Team E', ch: 'Challenge 04 · Waiting in 50°C Heat', name: 'FUSHA · Single-mast shade seat', ar: 'فُسحة', img: 'team-e-fusha.jpg', file: '3d/team-e-fusha-shade-seat.html',
    what: 'A two-seat timber bench under a small tilted galvanised roof, carried by one steel mast set in a concrete pier behind the seat. It needs no shop wall, can\'t be carried away, and fits pavements 2.7 m wide or more.',
    how: 'It sits at the kerb on the party wall between two shops. Open sides keep air moving and the bus visible, and armrests help users push up to board. A marked wheelchair space and a shaded standing spot sit at the ends.',
    spec: [['User', 'Older people, pregnant women and people with limited mobility'], ['Size', 'Roof 2.4 × 1.67 m at 10° · bench 1.26 m'], ['Materials', 'Steel mast, galvanised roof sheet, oiled pine slats, concrete pier']] },
  { id: 'd', team: 'Team D', ch: 'Challenge 05 · The Cup That Never Comes Back', name: 'Cup Return & Wash Machine', ar: 'مكينة إرجاع وغسل الأكواب', img: 'team-d-cup-machine.jpg', file: '3d/team-d-cup-return-wash-machine.html',
    what: 'A machine beside the college kiosk that takes back used cups from students, refunds the cup deposit and washes the cups, ready for the kiosk to use again.',
    how: 'The student buys a drink at the kiosk and returns the empty cup to the machine. The machine counts it, refunds the deposit and sends washed cups back to the kiosk.',
    spec: [['User', 'University of Basra students'], ['Cup', 'Reusable acrylic, 180 ml, ≈ Ø6 × 8 cm'], ['Cost as submitted', '4,000 IQD per unit']] },
  { id: 'f', team: 'Team F', ch: 'Challenge 06 · Noon Tomatoes', name: 'Zeer Cooling Boxes', ar: 'صناديق الزير المبرّدة', img: 'team-f-zeer-boxes.jpg', file: '3d/team-f-zeer-cooling-boxes.html',
    what: 'A kit for a vendor\'s cart that keeps vegetables fresh using evaporative cooling and no electricity. A reflective canopy blocks the sun, and the produce stays dry and on display.',
    how: 'A clay jar filled in the morning drips water onto sealed gel bags behind the boxes. As the water evaporates it cools the air, which sinks over the tilted display trays. Excess water drains into a bottle and goes back into the jar.',
    spec: [['User', 'Street vegetable vendors'], ['Power', '0 W, no electricity'], ['Size', 'Canopy 1.4 × 0.9 m · jar ≈ 12 L'], ['Set-up', 'One person'], ['Cost as submitted', '≈ 75,000 IQD']] }
];
const pt = $('#prodTabs'), pp = $('#prodPanels');
const has3d = !!(R.meta && R.meta.interactive3d);
if (pt) {
  pt.innerHTML = products.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="panel-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(p.team)}</button>`).join('');
  pp.innerHTML = products.map((p, i) => `
    <div class="prod prod-panel" role="tabpanel" id="panel-${p.id}" aria-labelledby="tab-${p.id}" ${i ? 'hidden' : ''}>
      <figure><div class="ph wide"><img class="zoomable" loading="lazy" src="assets/img/renders/${p.img}" alt="3D concept render of ${esc(p.name)} by ${esc(p.team)}."></div>
        <figcaption>3D concept visualization made by the organizing team from ${esc(p.team)}'s approved sketch.</figcaption></figure>
      <div>
        <span class="small" style="color:var(--fic-coral);font-weight:500">${esc(p.team)} · ${esc(p.ch)}</span>
        <h3 style="margin:8px 0 2px">${esc(p.name)}</h3>
        <div class="ar-name" lang="ar" dir="rtl">${esc(p.ar)}</div>
        <p style="margin-top:14px">${esc(p.what)}</p>
        <p class="muted small">${esc(p.how)}</p>
        <dl>${p.spec.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${has3d ? `<a class="btn no-print" href="${p.file}" target="_blank" rel="noopener">Open the interactive 3D model ↗</a>` : `<p class="small muted">The interactive 3D model (rotate, zoom, mechanism views) is included in the hosted site package.</p>`}
        ${p.alt ? `<p class="small muted" style="margin-top:10px">An ${has3d ? `<a href="${p.alt}" target="_blank" rel="noopener">earlier version</a>` : 'earlier version'} of this concept, with a red card and a storage pocket, was revised at the team's request.</p>` : ''}
      </div>
    </div>`).join('');
  const select = id => {
    $$('button', pt).forEach(b => { const on = b.id === 'tab-' + id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $$('.prod-panel', pp).forEach(p => (p.hidden = p.id !== 'panel-' + id));
  };
  pt.addEventListener('click', e => { const b = e.target.closest('button'); b && select(b.id.slice(4)); });
  pt.addEventListener('keydown', e => {
    const bs = $$('button', pt), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]; n.focus(); select(n.id.slice(4)); }
  });
}
const rub = [['Solution fit', 25], ['Creativity and originality', 20], ['Problem and user understanding', 15], ['User-centred design', 15], ['Feasibility, safety and cost', 15], ['Communication and clarity', 10]];
const rEl = null;
if (rEl) rEl.innerHTML = rub.map(([l, v]) => `<div class="bar"><span>${l}</span><span class="t"><i style="width:${v * 4}%"></i></span><span class="v">${v}%</span></div>`).join('') + `<div class="bar"><span>Render beauty</span><span class="t"><i style="width:0"></i></span><span class="v">0%</span></div>`;

const countBars = (el, rows, n, color) => { if (el) el.innerHTML = rows.map(([l, v]) => `<div class="bar"><span>${esc(l)}</span><span class="t"><i style="width:${v / n * 100}%;${color ? 'background:' + color : ''}"></i></span><span class="v">${v} of ${n}</span></div>`).join(''); };
const FB = R.feedback || {};
if (FB.fic) {
  countBars($('#ficMet'), FB.fic.met, FB.fic.n, 'var(--fic-coral)');
  countBars($('#ficContact'), FB.fic.contact, FB.fic.n, '#9fe2d1');
}

/* ---------- Feedback charts ---------- */
if (FB.sim) {
  const n = FB.sim.n;
  $('#simLikert').innerHTML = FB.sim.likert.map(([l, c, m]) => `<div class="lk-row"><span>${esc(l)}</span><div class="lk-seg" role="img" aria-label="${esc(l)}: ${c.map((v, i) => `${v} rated ${i + 1}`).join(', ')}">${c.map((v, i) => v ? `<i class="c${i + 1}" style="width:${v / n * 100}%" data-tip="${v} of ${n} rated ${i + 1}"></i>` : '').join('')}</div><span class="lk-mean">${m.toFixed(2)}</span></div>`).join('');
  countBars($('#simExpect'), FB.sim.expectations, n);
  countBars($('#simBalance'), FB.sim.facilitatorBalance, n);
}
if (FB.fic) {
  $('#ficLikert').innerHTML = FB.fic.likert.map(([l, c]) => `<div class="lk-row" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><span class="small">${esc(l)}</span><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px" role="img" aria-label="${esc(l)}: ${c.map((v, i) => `${v} rated ${i + 1}`).join(', ')}">${c.map((v, i) => `<div style="background:var(--paper);border:1px solid var(--line);border-radius:6px;min-height:26px;display:flex;flex-wrap:wrap;gap:2px;align-content:center;justify-content:center;padding:3px" data-tip="${v} rated ${i + 1}">${'<i style="width:8px;height:8px;border-radius:50%;display:block" class="c' + (i + 1) + '"></i>'.repeat(v)}</div>`).join('')}</div></div>`).join('') + `<div class="lk-row small muted" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><span></span><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));text-align:center"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div></div>`;
  $('#ficGrid').innerHTML = FB.fic.grid.map(([l, ex, or]) => `<div class="bar"><span class="small">${esc(l)}</span><span class="t" style="display:flex"><i style="width:${ex / 6 * 100}%;background:var(--pos);border-radius:0"></i><i style="width:${or / 6 * 100}%;background:var(--neu);border-radius:0"></i></span><span class="v small">${ex} excellent</span></div>`).join('');
  $('#ficRec').innerHTML = Array.from({ length: 11 }, (_, k) => { const c = FB.fic.recommend010.filter(x => x === k).length; return `<span style="display:inline-flex;flex-direction:column;align-items:center;gap:3px;font-size:11.5px;color:var(--ink-3)">${'<i class="f"></i>'.repeat(c) || '<i></i>'}${k}</span>`; }).join('');
}

const quotesSim = [
  ['On the first day there was a barrier that kept you from feeling comfortable. Then everything broke down, and we sat together as if we were all one team, one family.', 'وشلون انو اول يوم جان اكو حاجز ما يخليك مرتاح بس بعدين كلشي انكسر وكعدنه وكانما كلنه فريق وعائلة وحدة'],
  ['The best part was that there were no lectures from speakers, just a ready CV and ready projects. And every month of the year brought new, unfamiliar challenges.', 'والاحلى چان الامر بدون محاضرات من سبيركز، فقط cv جاهز ومشاريع جاهزة، والاحلى اشهر السنة بيها تحديات جديدة وغريبة علينا'],
  ['A friendly environment that encourages you to be yourself and develop, without feeling you\'re dealing with people more experienced or older than you.', 'بيئة المكان لطيفة تشجعك تكون على طبيعتك وتتطور بدون ما تحس انو انتَ كاعد تتعامل ويه اشخاص اكثر خبرة او اكبر منك'],
  ['Inside the game I worked in a field that isn\'t my specialty. I learned something I didn\'t know, and that you don\'t have to work exactly in your own field.', 'واشتغلت على تخصص غير تخصصي داخل الگيم … وتعلمت شي ماجنت اعرفه ومو شرط لازم اشتغل بتخصصي بالضبط'],
  ['Living the role as if you were really preparing a project.', 'وعيش الدور كأنك فعلاً تحضر لمشروع'],
  ['Fifteen minutes wasn\'t enough to think, review the reports with the team, or focus on our previous decisions and chosen strategies.', 'مدة 15 دقيقة غير كافية للتفكير ومراجعة التقارير مع الفريق او التركيز على القرارات السابقة والاستراتيجيات المُختارة']
];
const quotesFic = [
  ['It brought me back to thinking about the importance of physical products, which we\'ve forgotten in the age of digitization, when every solution is a website or an app.', 'رجعتني بالتفكير باهمية المنتجات المادية الي نسيناها في زمن الرقمنة وكل الحلول بالمواقع والتطبيقات'],
  ['Choosing real issues that touch our reality, and setting constraints for each problem, made it easier to map the model we wanted to build.', 'واختيار القضاية الحقيقية والتي تمس واقعنا ووضع محددات لهذه المشكلة مما سهل رسم مسارات النموذج المراد تطبيقة'],
  ['The people there are rare to find anywhere else. You only meet them at events like this.', 'الأشخاص الي هناك نادر تحصلهم بغير أماكن ، يعني تلگاهم بس بهيج احداث']
];
const qHTML = (q, src) => q.map(([en, ar]) => `<blockquote class="quote" style="margin:0"><p class="q-en">“${esc(en)}”</p><p class="q-ar" lang="ar" dir="rtl">${esc(ar)}</p><span class="who">${src} · translated from Iraqi Arabic</span></blockquote>`).join('');
$('#quotesSim') && ($('#quotesSim').innerHTML = qHTML(quotesSim, 'Simulation Game participant'));
$('#quotesFic') && ($('#quotesFic').innerHTML = qHTML(quotesFic, 'From Idea to Connection participant'));

/* ---------- Media (renders whatever is supplied; nothing is shown for missing metrics) ---------- */
const M = R.media || {};
const P = (M.platforms || []).filter(p => p.views != null || p.pieces != null);
const n0 = v => (v == null ? null : Number(v));
$('#mediaStatus').innerHTML = P.length
  ? `<b>Source:</b> ${esc(M.source || '')}. <b>Period:</b> ${esc(M.period || '')}. All figures are platform-reported totals.`
  : `<b>Media figures will appear here once supplied.</b>`;
const ig = P.find(p => p.name === 'Instagram') || {};
const sum = (arr) => arr.reduce((a, v) => a + (v || 0), 0);
const kp = [];
if (ig.views != null) kp.push(['Instagram views', ig.views, 'Platform-reported plays and displays']);
if (P.length) kp.push(['Content pieces published', sum(P.map(p => p.pieces)), P.map(p => `${p.pieces} ${p.name}`).join(' · ')]);
if (ig.likes != null) kp.push(['Instagram interactions', sum([ig.likes, ig.comments, ig.shares, ig.saves]), 'Likes + comments + shares + saves']);
if (ig.shares != null) kp.push(['Instagram shares', ig.shares, 'Times content was sent on']);
if (ig.saves != null) kp.push(['Instagram saves', ig.saves, 'Times content was bookmarked']);
if (ig.followers != null) kp.push(['Instagram followers gained', ig.followers, 'As reported in the summary']);
$('#mediaKpis').innerHTML = kp.map(([l, v, nt]) => `<div class="mkpi has"><span class="lab">${esc(l)}</span><span class="num">${esc(fmt(v))}</span><span class="nt">${esc(nt)}</span></div>`).join('');
const vmax = Math.max(1, ...P.map(p => p.views || 0));
$('#mediaViews').innerHTML = P.filter(p => p.views != null).map(p => `<div class="bar"><span>${esc(p.name)}</span><span class="t"><i style="width:${Math.max(0.6, p.views / vmax * 100)}%"></i></span><span class="v">${esc(fmt(p.views))}</span></div>`).join('') + `<p class="small muted" style="margin-top:8px">Bars share one scale, so Facebook and TikTok appear as slivers next to Instagram.</p>`;
const mixCols = [['likes', 'Likes', 'var(--indigo-solid)'], ['comments', 'Comments', 'var(--saffron)'], ['shares', 'Shares', 'var(--teal)'], ['saves', 'Saves', '#c97f00']];
const mixRows = P.filter(p => mixCols.some(([k]) => p[k] != null));
$('#mediaMix').innerHTML = mixRows.map(p => { const tot = sum(mixCols.map(([k]) => p[k])); return `<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;font-size:14.5px;margin-bottom:6px"><b style="font-weight:500">${esc(p.name)}</b><span class="muted">${esc(fmt(tot))} interactions</span></div><div class="lk-seg" style="height:26px" role="img" aria-label="${esc(p.name)}: ${mixCols.filter(([k]) => p[k] != null).map(([k, l]) => `${p[k]} ${l.toLowerCase()}`).join(', ')}">${mixCols.filter(([k]) => p[k]).map(([k, l, c]) => `<i style="width:${p[k] / tot * 100}%;background:${c}" data-tip="${esc(fmt(p[k]))} ${l.toLowerCase()}"></i>`).join('')}</div></div>`; }).join('')
  + `<div class="lk-legend">${mixCols.map(([k, l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`
  + P.filter(p => p.engagement != null).map(p => `<p class="small muted">${esc(p.name)}: ${esc(fmt(p.engagement))} engagements (single total, as reported).</p>`).join('');
const cell = v => (v == null ? '<span class="muted">—</span>' : esc(fmt(v)));
$('#platformTable').innerHTML = P.map(p => `<tr><td>${esc(p.name)}</td><td style="text-align:right">${esc(p.pieces)} ${esc(p.piecesLabel || '')}</td><td style="text-align:right">${cell(p.views)}</td><td style="text-align:right">${cell(p.likes)}</td><td style="text-align:right">${cell(p.comments)}</td><td style="text-align:right">${cell(p.shares)}</td><td style="text-align:right">${cell(p.saves)}</td><td style="text-align:right">${p.followers != null ? esc(fmt(p.followers)) + ' followers' : p.engagement != null ? esc(fmt(p.engagement)) + ' engagements' : '<span class="muted">—</span>'}</td></tr>`).join('');
const PH = (M.phases || []).filter(x => x && Object.values(x).some(v => typeof v === 'number'));
$('#mediaPhases').innerHTML = PH.length ? `<div class="sub-h"><h3>By phase</h3><div class="g3">${PH.map(x => `<div class="card"><h4>${esc(x.label)}</h4><p class="small muted">${esc(x.desc || '')}</p>${['views', 'engagements', 'pieces'].filter(k => x[k] != null).map(k => `<div class="kpi" style="border:0;padding:6px 0"><b style="font-size:28px">${esc(fmt(x[k]))}</b><span>${k}</span></div>`).join('')}</div>`).join('')}</div></div>` : '';
$('#topContent').innerHTML = (M.topContent && M.topContent.length)
  ? `<div class="sub-h"><h3>Top-performing content</h3><div class="g3">${M.topContent.map(c => `<figure class="card">${c.img ? `<div class="ph wide"><img loading="lazy" src="${esc(c.img)}" alt="${esc(c.title)}"></div>` : ''}<h4 style="margin-top:12px">${esc(c.title)}</h4><p class="small muted">${esc(c.platform)} · ${esc(c.format)} · ${esc(fmt(c.views))} views</p></figure>`).join('')}</div></div>` : '';

/* ---------- UGC ---------- */
const U = R.ugc || [];
const phases = [['before', 'Before · anticipation'], ['during', 'During · participation'], ['after', 'After · advocacy']];
$('#ugcSlots').outerHTML = `<div id="ugcGallery">${phases.map(([k, label]) => {
  const items = U.filter(u => u.phase === k);
  return `<div class="ugc-phase"><h4>${label}</h4>${items.length
    ? `<div class="scroller"><div class="sc-ctl no-print"><button type="button" data-dir="-1" aria-label="Previous post">←</button><button type="button" data-dir="1" aria-label="Next post">→</button></div><div class="track" tabindex="0" aria-label="${esc(label)} posts">${items.map(u => `<figure class="ugc-item${/-post-/.test(u.img) ? ' post' : ''}"><div class="ph">${u.webp ? `<picture><source type="image/webp" srcset="${esc(u.webp)}-360.webp 360w, ${esc(u.webp)}.webp ${u.w}w" sizes="(max-width: 357px) 70vw, 250px">` : ''}<img class="zoomable" loading="lazy" decoding="async" src="${esc(u.img)}"${u.w ? ` width="${u.w}" height="${u.h}"` : ''} alt="${esc(u.caption)}">${u.webp ? '</picture>' : ''}</div><figcaption><b style="font-weight:500;color:var(--ink)">${esc(u.date || '')}</b> · ${esc(u.platform)}<br>${esc(u.caption)}</figcaption></figure>`).join('')}</div></div>`
    : `<div class="slots soon"><div class="slot"><span>Coming soon</span></div><div class="slot"><span>Coming soon</span></div><div class="slot"><span>Coming soon</span></div></div>`}</div>`;
}).join('')}</div>`;
$$('#ugcGallery .scroller').forEach(sc => { const tr = $('.track', sc); $$('.sc-ctl button', sc).forEach(b => b.addEventListener('click', () => tr.scrollBy({ left: Number(b.dataset.dir) * Math.max(260, tr.clientWidth * 0.8), behavior: 'smooth' }))); });
$$('#ugcGallery img.zoomable').forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); });

/* ---------- Partners ---------- */
const tile = (src, name, sub) => src
  ? `<div class="logo"><img loading="lazy" src="${LOGO + src}" alt="${esc(name)} logo">${sub ? `<span>${esc(sub)}</span>` : ''}</div>`
  : `<div class="logo text"><b>${esc(name)}</b><span>${esc(sub || '')}</span></div>`;
const tiers = [
  ['Organizer', '', [['tafa3ul-hub.png', 'Tafa3ul Hub', '']]],
  ['Official partners', '', [['irada.png', 'Irada', 'إرادة'], ['cmc.png', 'Communications and Media Commission', 'هيئة الإعلام والاتصالات']]],
  ['Tech partner', 'Simulation platform', [['dudes-studio.png', 'DUDES Studio', 'Dashboard and city map']]],
  ['Sponsors', '', [['digital-zone.png', 'Digital Zone', ''], ['asiacell.png', 'Asiacell', 'through Asas Platform'], ['asas.png', 'Asas Platform', 'منصة أساس']]],
  ['Silver sponsor', 'Simulation Game', [['flag.png', 'Flag', 'فلاگـ · training and development']]],
  ['Silver sponsor', 'From Idea to Connection', [['wheat-mark.png', 'Al Tazaj Bakery', 'الطازج بيكري · also the venue']]]
];
$('#tiers').innerHTML = tiers.map(([t, s, ls]) => `<div class="tier"><div><h4>${esc(t)}</h4>${s ? `<span class="sm">${esc(s)}</span>` : ''}</div><div class="logos">${ls.map(l => tile(...l)).join('')}</div></div>`).join('');
const glance = [['tafa3ul-hub.png', 'Tafa3ul Hub'], ['irada.png', 'Irada'], ['cmc.png', 'Communications and Media Commission'], ['dudes-studio.png', 'DUDES Studio'], ['digital-zone.png', 'Digital Zone'], ['asiacell.png', 'Asiacell'], ['asas.png', 'Asas Platform'], ['flag.png', 'Flag'], ['wheat-mark.png', 'Al Tazaj Bakery']];
const small = glance.map(([s, n]) => `<div class="logo" style="height:72px;min-width:120px;padding:10px 14px"><img loading="lazy" src="${LOGO + s}" alt="${esc(n)} logo" style="max-height:40px;max-width:130px"></div>`).join('');
$('#glanceLogos').innerHTML = small;
$('#footLogos').innerHTML = `<div class="logo" style="height:72px;min-width:120px;padding:10px 14px"><img loading="lazy" src="${LOGO}gew.png" alt="Global Entrepreneurship Week logo" style="max-height:40px;max-width:130px"></div>` + small;
const Y = '<span class="yes">✓</span>';
const evid = [
  ['Tafa3ul Hub', 'Organizer', Y, '', Y, 'Organizer of both events'],
  ['Irada', 'Partner', Y, '', Y, ''],
  ['Communications and Media Commission', 'Partner', Y, '', Y, ''],
  ['DUDES Studio', 'Tech partner', Y, '', Y, 'Game dashboard and city map'],
  ['Digital Zone', 'Sponsor', Y, Y + ' roll-up', Y, ''],
  ['Asiacell', 'Sponsor', Y, Y + ' table flags', Y, ''],
  ['Asas Platform', 'Sponsor (with Asiacell)', Y, '', '', ''],
  ['Flag', 'Silver · Simulation', Y, Y + ' roll-up', '', ''],
  ['Al Tazaj Bakery', 'Silver · Idea to Connection', Y, '', Y, 'Venue for Event 2']
];
$('#evidence tbody').innerHTML = evid.map(r => `<tr>${r.map((c, i) => `<td${i > 1 && i < 5 ? ' class="c"' : ''}>${i < 2 ? esc(c) : c}</td>`).join('')}</tr>`).join('');

const INV=(R.people&&R.people.investors)||[];const INVT=(R.people&&R.people.investorsTotal)||INV.length;
if(INV.length){const ul=$('#investorNames');ul.innerHTML=INV.map(n=>`<li>${esc(n)}</li>`).join('')+(INVT>INV.length?`<li class="small" dir="ltr" style="text-align:left;font-family:var(--font)">and ${INVT-INV.length} further committee member</li>`:'');ul.hidden=false;$('#creditInvestors').innerHTML=`<h4>Investment committee</h4><ul class="muted ar" lang="ar" style="padding-inline-start:0;list-style:none">${INV.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`;}
$('#ver').textContent = (R.meta && R.meta.version) || '';

/* ---------- Reveal on scroll ---------- */
const rvTargets = $$('.card, .kpi, figure, .award, .case, .level, .quote, .ladder>div');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  rvTargets.forEach(t => { t.classList.add('rv'); ro.observe(t); });
}
}
