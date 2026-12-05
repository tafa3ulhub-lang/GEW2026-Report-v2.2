/* GEW 2026 Basra — Experience & Impact Report · interactions and charts */
{
const R = window.REPORT || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => (n == null ? null : Number(n).toLocaleString('en-US'));
const pct = (a, b) => (b ? Math.ceil(a / b * 100 - 1e-9) : null);
const LOGO = 'assets/img/logos/';
const html = (sel, v) => { const el = $(sel); if (el) el.innerHTML = v; return el; };
const PENDING = '<span class="pending">Awaiting data</span>';

/* ---------- Navigation: three sections (rail) + section drawer with subsections ---------- */
const GROUPS = [['gew', '01', 'GEW 2026', 'opening'], ['simulation', '02', 'The Simulation Game', 'simulation'], ['fic', '03', 'From Idea to Connection', 'fic']];
const chapters = $$('section.ch[data-group]');
$('#railList').innerHTML = GROUPS.map(([g, n, t, href]) => `<li><a href="#${href}" data-g="${g}"><span>${n}</span>${esc(t)}</a></li>`).join('');
const subsOf = g => {
  if (g === 'gew') return chapters.filter(c => c.dataset.group === 'gew' && c.id !== 'opening').map(c => [c.id, c.dataset.title]);
  const sec = document.getElementById(g); return sec ? $$('.sub-h[id]', sec).map(d => [d.id, ($('.eyebrow', d) || {}).textContent || '']).filter(x => x[1]) : [];
};
$('#menuList').innerHTML = GROUPS.map(([g, n, t, href]) => `<li class="mg"><a href="#${href}"><b>${n}</b>${esc(t)}</a><ol>${subsOf(g).map(([id, tt]) => `<li><a href="#${id}">${esc(tt.split(' · ')[0])}</a></li>`).join('')}</ol></li>`).join('');
const menu = $('#menu');
$('#menuBtn').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-close]') || e.target.closest('a')) menu.close(); });

// Active section in the rail (rail is never scrolled into view, so smooth scrolling is never interrupted).
const railLinks = $$('.rail a');
let activeG = '';
const setActive = g => { if (!g || g === activeG) return; activeG = g; railLinks.forEach(a => { const on = a.dataset.g === g; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) setActive(en.target.dataset.group); });
}, { rootMargin: '-45% 0px -50% 0px' });
chapters.forEach(s => io.observe(s));
setActive('gew');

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

/* ---------- Awards ---------- */
const A = R.awards || {};
const aw = $('#awards');
const AICON = {
  1: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  2: '<path d="M4 20h16M7 16v-4M12 16V8M17 16V5"/>',
  3: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M4.7 4.7l1.8 1.8M17.5 17.5l1.8 1.8M2.8 12h2.6M18.6 12h2.6M4.7 19.3l1.8-1.8M17.5 6.5l1.8-1.8"/>',
  4: '<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1.3"/>',
  5: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.6-3 2.6-5 5-5s4.4 2 5 5M11 19c.6-3 2.6-5 5-5s4.4 2 5 5"/>',
  6: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  7: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
};
const AID = { 'ذكرى': 'thikra.jpg', 'AqarClick': 'iqarclick.jpg', 'مكانك': 'makanak.jpg' };
const emblem = (n, big) => `<div class="trophy${big ? '' : ' sm'}" aria-hidden="true"><svg width="${big ? 34 : 22}" height="${big ? 34 : 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${AICON[n] || AICON[1]}</svg></div>`;
const ident = p => AID[p.winner] ? `<img class="aw-id zoomable" loading="lazy" decoding="async" src="assets/img/identity/${AID[p.winner]}" alt="${esc((p.latin || p.winner) + ' project identity, as shared by the team')}">` : '';
if (aw && A.prizes) {
  const name = p => esc(p.winner) + (p.latin && p.latin !== p.winner ? ` <span style="font-size:.6em;color:var(--sim-ink-2)">${esc(p.latin)}</span>` : '');
  aw.innerHTML = A.prizes.map(p => p.n === 1 ? `
    <article class="award first">${emblem(1, true)}
      <div><span class="an">Award ${p.n} · <span lang="ar">${esc(p.ar)}</span></span><h4>${esc(p.title)}</h4><div class="win" lang="ar">${name(p)}</div><p>${esc(p.def)}</p></div>
      <div class="aw-side"><span class="an">${esc(p.metric)}</span><div class="val" style="font-size:clamp(26px,3vw,40px)">${esc(p.value)}</div>${ident(p)}</div></article>` : `
    <article class="award"><div class="aw-top">${emblem(p.n)}${ident(p)}</div><span class="an">Award ${p.n} · <span lang="ar">${esc(p.ar)}</span></span><h4>${esc(p.title)}</h4><div class="win">${name(p)}</div><div><span class="an">${esc(p.metric)}: </span><span class="val">${esc(p.value)}</span></div><p>${esc(p.def)}</p></article>`).join('');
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

const SK = 'assets/img/sketches/';
const products = [
  { id: 'a', team: 'Team A', ch: 'Challenge 01 · Who Gave Grandpa His Medicine?', name: 'Al-Itimad Disc', ar: 'قرص الاعتماد', img: 'team-a-itimad-disc', file: '3d/team-a-al-itimad-disc.html',
    challenge: 'Grandpa is 74 and four family members help with his medicine. How might we make the status of every dose clear to everyone at home, at a glance, without an app?',
    sketch: { kind: 'Digital design by the participants', src: 'team-a-diagram', w: 1000, h: 1068, alt: 'Team A\'s own digital design of the Al-Itimad Disc: seven day sectors with three compartments each, and a side view of a sprung drawer.', cap: 'Created by Team A\'s participants: seven day sectors, three compartments each, and a sprung drawer seen from the side.' },
    transform: 'The participants\' own digital design set out seven day sectors, each with a three-compartment drawer pushed out by a rear spring. The 3D model turns that layout into a wall-mounted organizer you can operate: open the cover, choose a day and press its drawer, or switch to the mechanism view.',
    spec: [['User', 'Older adults and people with chronic illness'], ['Size', '≈ 26 × 26 × 15 cm'], ['Layout', '7 day sectors × 3 compartments (21)']] },
  { id: 'b', team: 'Team B', ch: 'Challenge 03 · Lost in a Class of 45', name: 'Borady', ar: 'بوردي', img: 'team-b-borady-revised', file: '3d/team-b-borady.html', alt: '3d/team-b-borady-earlier.html',
    challenge: 'Zainab is 9, in a class of 45. How might we let every pupil show where they are in an activity, and let the teacher see who needs help, without embarrassing anyone?',
    sketch: { kind: 'Hand sketch by the participants', src: 'team-b-sketch', w: 1000, h: 854, alt: 'Team B\'s hand sketch of a desk board: a teacher-facing side that turns red when help is requested, and a whiteboard side for the pupil.', cap: 'A desk board with a teacher side that shows red on request, and a whiteboard for the pupil.' },
    transform: 'The hand sketch imagined a two-sided desk board: a whiteboard for the pupil and a teacher-facing side that turns red when help is needed. The 3D model develops it into a clear acrylic pocket that holds a red paper, which you can view from the teacher\'s side, the pupil\'s side or in a classroom setting.',
    spec: [['User', 'Primary pupils aged 8–11 and their teacher'], ['Size', '≈ 21 × 15 × 4 cm'], ['Cost as submitted', '3,000 IQD per unit']] },
  { id: 'c', team: 'Team C', ch: 'Challenge 02 · A Third Hand on the Rooftop', name: 'Hookat Al-Amir · "Third Hand"', ar: 'هوكات الامير', img: 'team-c-hookat', file: '3d/team-c-hookat-al-amir.html',
    challenge: 'Hassan, 28, installs air conditioners from a ladder. How might we free his hands at the critical moments without adding any new risk?',
    sketch: { kind: 'Hand sketch by the participants', src: 'team-c-sketch-ladder', w: 900, h: 1196, alt: 'Team C\'s pencil sketch: front and side views of a clamp with a hook, and the hooks fixed to a ladder.', cap: 'Front and side views of the clamp, and the hooks fixed to a ladder.', extra: { src: 'team-c-sketch-box', alt: 'Team C\'s second sketch: a box to carry the hooks and a bag.', cap: 'A second sketch: the box that carries the parts.' } },
    transform: 'The sketches showed hooks clamped to a ladder\'s side rails, seen from the front and the side, plus a box to carry the parts. The 3D model concentrates on the clamp itself, with butterfly screws, rubber pads and an upward hook, shown close up, on the ladder and with an air-conditioner cover in place.',
    spec: [['User', 'AC technicians and installers working from ladders'], ['Size', 'Each clamp ≈ 15 × 8 × 10 cm'], ['Materials', 'Metal clamps and hooks, butterfly screws, rubber pads']] },
  { id: 'd', team: 'Team D', ch: 'Challenge 05 · The Cup That Never Comes Back', name: 'Cup Return & Wash Machine', ar: 'مكينة إرجاع وغسل الأكواب', img: 'team-d-cup-machine', file: '3d/team-d-cup-return-wash-machine.html',
    challenge: 'Students at the college tea kiosk throw cups away. How might we make reuse easier than throwing away, for the student and the kiosk owner alike?',
    sketch: { kind: 'From the evening', src: null, photo: 'assets/img/new/fic-pitch-cup', w: 1400, h: 1750, alt: 'A Team D member presents the Cup Return & Wash Machine to the room, with its visual on screen.', cap: 'Team D presents the concept to the room.' },
    transform: 'The team\'s concept became a machine beside the kiosk counter that takes back used cups, refunds the deposit and washes the cups for reuse. In the 3D model you can look from the student\'s return point, from the kiosk side and at the reusable cup itself.',
    spec: [['User', 'University of Basra students'], ['Cup', 'Reusable acrylic, 180 ml'], ['Cost as submitted', '4,000 IQD per unit']] },
  { id: 'e', team: 'Team E', ch: 'Challenge 04 · Waiting in 50°C Heat', name: 'FUSHA · Single-mast shade seat', ar: 'فُسحة', img: 'team-e-fusha', file: '3d/team-e-fusha-shade-seat.html',
    challenge: 'Um Haider, 63, waits for the minibus at a stop with no shade. How might we give her a safe place to rest at a stop never designed to be one?',
    sketch: { kind: 'Digital design by the participants', src: 'team-e-sheet', w: 1600, h: 512, alt: 'Team E\'s own design sheet for the FUSHA single-mast shade seat, with isometric view, elevations, plan and exploded assembly.', cap: 'Created by Team E\'s participants: isometric view, elevations, plan and exploded assembly.' },
    transform: 'The participants\' own design sheet set out a single-mast shade seat in elevations, a plan and an exploded assembly. The 3D model places it on a Basra pavement between shopfronts, with views from the street, the side and above, and the concrete pier shown below ground.',
    spec: [['User', 'Older people, pregnant women and people with limited mobility'], ['Size', 'Roof 2.4 × 1.67 m · bench 1.26 m'], ['Materials', 'Steel mast, galvanised roof, timber slats, concrete pier']] },
  { id: 'f', team: 'Team F', ch: 'Challenge 06 · Noon Tomatoes', name: 'Zeer Cooling Boxes', ar: 'صناديق الزير المبرّدة', img: 'team-f-zeer-boxes', file: '3d/team-f-zeer-cooling-boxes.html',
    challenge: 'Abu Mustafa\'s vegetables wilt on his stall by noon. How might we keep them fresh until evening, without electricity and without hiding them from customers?',
    sketch: { kind: 'Digital design by the participants', src: 'team-f-sheets', w: 1100, h: 1571, alt: 'Team F\'s own design sheets for the Zeer Cooling Boxes: isometric view, exploded assembly, and details of the water path, gel basin, display tray and pole clamp.', cap: 'Created by Team F\'s participants: the assembly, the water path and the cooling details.' },
    transform: 'The participants\' own design sheets worked out how water drips from a clay jar onto gel bags and cools the air over tilted display trays. The 3D model assembles the whole kit on a vendor\'s cart, with labelled parts and the option to show or hide the existing cart.',
    spec: [['User', 'Street vegetable vendors'], ['Power', 'No electricity'], ['Set-up', 'One person'], ['Cost as submitted', '≈ 75,000 IQD']] }
];
const pt = $('#prodTabs'), pp = $('#prodPanels');
const has3d = !!(R.meta && R.meta.interactive3d);
const skImg = (base, w, h, alt, sizes) => `<img class="zoomable" loading="lazy" decoding="async" src="${base}.jpg" srcset="${base}-sm.jpg 720w, ${base}.jpg ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}">`;
if (pt) {
  pt.innerHTML = products.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" aria-controls="panel-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(p.team)}<span> · ${esc(p.name.split(' · ')[0])}</span></button>`).join('');
  pp.innerHTML = products.map((p, i) => {
    const k = p.sketch;
    const base = k.src ? SK + k.src : k.photo;
    return `
    <article class="pshow prod-panel" role="tabpanel" id="panel-${p.id}" aria-labelledby="tab-${p.id}" ${i ? 'hidden' : ''}>
      <header class="ps-head">
        <div><span class="ps-k">${esc(p.team)} · ${esc(p.ch)}</span><h3>${esc(p.name)} <span class="ar-name" lang="ar" dir="rtl">${esc(p.ar)}</span></h3></div>
        <p class="ps-chal"><b>The challenge.</b> ${esc(p.challenge)}</p>
      </header>
      <div class="ps-flow">
        <figure class="ps-sketch"><span class="ps-lab">${esc(k.kind)}</span><div class="ps-frame${k.src ? '' : ' photo'}">${skImg(base, k.w, k.h, k.alt, '(max-width: 860px) 92vw, 420px')}</div><figcaption>${esc(k.cap)}</figcaption>
          ${k.extra ? `<div class="ps-extra">${skImg(SK + k.extra.src, 900, 1196, k.extra.alt, '120px')}<span>${esc(k.extra.cap)}</span></div>` : ''}</figure>
        <span class="ps-arrow" aria-hidden="true">→</span>
        <figure class="ps-3d"><span class="ps-lab">Interactive AI-assisted 3D model</span>
          <div class="v3d" data-src="${has3d ? p.file : ''}" data-title="${esc(p.name)} interactive 3D model">
            <img class="v3d-poster" loading="lazy" decoding="async" src="assets/img/renders/${p.img}.jpg" srcset="assets/img/renders/${p.img}-sm.jpg 720w, assets/img/renders/${p.img}.jpg 1200w" sizes="(max-width: 860px) 92vw, 640px" alt="AI-assisted 3D concept model of ${esc(p.name)} by ${esc(p.team)}.">
            ${has3d ? `<button type="button" class="v3d-go no-print"><span class="v3d-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5"/></svg></span>Explore in 3D</button><button type="button" class="v3d-x no-print" hidden aria-label="Close the 3D viewer">Close 3D</button>` : ''}
          </div>
          <figcaption>${has3d ? 'Drag to rotate, scroll or pinch to zoom, and use the model\'s own buttons.' : 'Still image of the 3D model.'}${has3d ? ` <a class="no-print" href="${p.file}" target="_blank" rel="noopener">Open full screen ↗</a>` : ''}</figcaption>
        </figure>
      </div>
      <div class="ps-foot">
        <p><b>From sketch to 3D.</b> ${esc(p.transform)}</p>
        <dl>${p.spec.map(([kk, v]) => `<dt>${esc(kk)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${p.alt && has3d ? `<p class="small muted">An <a href="${p.alt}" target="_blank" rel="noopener">earlier version</a> of this concept was revised at the team's request.</p>` : ''}
      </div>
    </article>`;
  }).join('');

  /* 3D viewers: click to load, one at a time, paused when off-screen, unloaded when hidden */
  let live = null;
  const unload = v => { if (!v) return; const f = $('iframe', v); if (f) f.remove(); v.classList.remove('on'); $('.v3d-go', v).hidden = false; $('.v3d-x', v).hidden = true; if (live === v) live = null; };
  const vio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const f = $('iframe', e.target); if (f && f.contentWindow) f.contentWindow.postMessage({ gew3d: e.isIntersecting ? 'resume' : 'pause' }, '*');
  }), { threshold: 0.05 }) : null;
  const load = v => {
    if (live && live !== v) unload(live);
    if ($('iframe', v)) return;
    const f = document.createElement('iframe');
    f.src = v.dataset.src + '?embed=1'; f.title = v.dataset.title; f.setAttribute('allow', 'fullscreen'); f.setAttribute('allowfullscreen', '');
    v.appendChild(f); v.classList.add('on'); $('.v3d-go', v).hidden = true; $('.v3d-x', v).hidden = false; live = v;
    vio && vio.observe(v);
  };
  pp.addEventListener('click', e => {
    const go = e.target.closest('.v3d-go'); if (go) { load(go.closest('.v3d')); return; }
    const x = e.target.closest('.v3d-x'); if (x) unload(x.closest('.v3d'));
  });
  document.addEventListener('visibilitychange', () => { const f = live && $('iframe', live); if (f && f.contentWindow) f.contentWindow.postMessage({ gew3d: document.hidden ? 'pause' : 'resume' }, '*'); });

  const select = id => {
    $$('button', pt).forEach(b => { const on = b.id === 'tab-' + id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    $$('.prod-panel', pp).forEach(p => { p.hidden = p.id !== 'panel-' + id; if (p.hidden) unload($('.v3d', p)); });
  };
  pt.addEventListener('click', e => { const b = e.target.closest('button'); b && select(b.id.slice(4)); });
  pt.addEventListener('keydown', e => {
    const bs = $$('button', pt), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const nx = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]; nx.focus(); select(nx.id.slice(4)); }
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
  const SIM_DROP = ['Organization of the event', 'Fairness and transparency of winner selection'];
  $('#simLikert').innerHTML = FB.sim.likert.filter(r => !SIM_DROP.includes(r[0])).map(([l, c, m]) => `<div class="lk-row"><span>${esc(l)}</span><div class="lk-seg" role="img" aria-label="${esc(l)}: ${c.map((v, i) => `${v} rated ${i + 1}`).join(', ')}">${c.map((v, i) => v ? `<i class="c${i + 1}" style="width:${v / n * 100}%" data-tip="${v} of ${n} rated ${i + 1}"></i>` : '').join('')}</div><span class="lk-mean">${m.toFixed(2)}</span></div>`).join('');
  countBars($('#simExpect'), FB.sim.expectations, n);
  countBars($('#simBalance'), FB.sim.facilitatorBalance, n);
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
/* ---------- Participant feedback: From Idea to Connection ---------- */
if (FB.fic) {
  const F = FB.fic, n = F.n;
  const dots = k => `<span class="dot6" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'f' : ''}"></i>`).join('')}</span>`;
  const rec9 = F.recommend010.filter(x => x >= 9).length;
  const help3d = (F.model3d.find(r => /helped/.test(r[0])) || [, 0])[1];
  const exch = (F.types.find(r => /Exchange/.test(r[0])) || [, 0])[1];
  const met = F.met.filter(r => /^Yes/.test(r[0])).reduce((a, r) => a + r[1], 0);
  const stats = [
    ['AI-assisted 3D visualization', help3d, 'Said seeing the 3D model of their concept helped them picture the product'],
    ['Professional exchange', exch, 'Gained an exchange of experience and knowledge'],
    ['New connections', met, 'Met at least one person they could work with'],
    ['Recommendation', rec9, 'Scored 9 or 10 out of 10 for how likely they are to recommend it']
  ];
  const FOCUS = ['Overall experience', 'Case was clear and stimulating', 'Understanding problem-to-product stages', 'Networking method helped me meet new people', 'Helped me present my skills and needs', 'Wish to join similar experiences'];
  const rows = FOCUS.map(l => F.likert.find(r => r[0] === l)).filter(Boolean);
  const scoreDots = c => { const out = []; c.forEach((v, i) => { for (let k = 0; k < v; k++) out.push(i + 1); }); return out.sort((a, b) => b - a).map(s => `<i class="c${s}" data-tip="Rated ${s}"></i>`).join(''); };
  html('#ficFb', `
    <div class="fs-grid">${stats.map(([k, v, l]) => `<div class="fs"><span class="fs-k">${esc(k)}</span><b>${v}<small>of ${n}</small></b>${dots(v)}<span class="fs-l">${esc(l)}</span></div>`).join('')}</div>
    <div class="fic-fb-2">
      <div class="card">
        <h4>How the six respondents rated the evening</h4>
        <p class="small muted">Each dot is one respondent's rating on a 1–5 scale.</p>
        <div class="dr">${rows.map(([l, c]) => `<div class="dr-row"><span class="dr-l">${esc(l)}</span><span class="dr-d" role="img" aria-label="${esc(l)}: ${c.map((v, i) => `${v} rated ${i + 1}`).join(', ')}">${scoreDots(c)}</span><span class="dr-s">${c[3] + c[4]} rated 4–5</span></div>`).join('')}</div>
        <div class="lk-legend" style="margin-top:14px"><span><i class="c1"></i>1</span><span><i class="c2"></i>2</span><span><i class="c3"></i>3</span><span><i class="c4"></i>4</span><span><i class="c5"></i>5</span></div>
      </div>
      <div class="fq">${qHTML(quotesFic, 'From Idea to Connection participant').replace(/<blockquote class="quote" style="margin:0">/g, '<blockquote class="quote">')}</div>
    </div>`);
}



/* ---------- Media: platform-neutral headline figures ---------- */
const M = R.media || {};
const P = (M.platforms || []);
const sum = arr => arr.reduce((a, v) => a + (v || 0), 0);
if ($('#mediaStatus')) $('#mediaStatus').innerHTML = P.length ? `<b>Source:</b> GEW Statistics summary compiled by Tafa3ul Hub. All figures are platform-reported totals for GEW 2026 content.` : '';
if (P.length && $('#mediaKpis')) {
  const views = sum(P.map(p => p.views)), pieces = sum(P.map(p => p.pieces)), inter = sum(P.map(p => sum([p.likes, p.comments, p.shares, p.saves]))), shares = sum(P.map(p => p.shares)), saves = sum(P.map(p => p.saves));
  $('#mediaKpis').innerHTML = [
    ['Social media views', (views / 1e6).toFixed(2).replace(/0$/, '') + 'M', 'Views of GEW 2026 content across Tafa3ul Hub\'s channels'],
    ['Content pieces published', fmt(pieces), 'Posts and videos'],
    ['Content interactions', fmt(inter), 'Likes, comments, shares and saves'],
    ['Content shares', fmt(shares), 'Times content was sent on'],
    ['Content saves', fmt(saves), 'Times content was bookmarked']
  ].map(([l, v, nt]) => `<div class="mkpi has"><span class="lab">${esc(l)}</span><span class="num">${esc(v)}</span><span class="nt">${esc(nt)}</span></div>`).join('');
}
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

/* ---------- Videos: link cards, no player is loaded ---------- */
const V = R.videos || [];
const vCard = v => `<a class="vcard v-${esc(v.program)}" href="${esc(v.url)}" target="_blank" rel="noopener">
  <span class="vc-cover"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}><span class="vc-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span></span>
  <span class="vc-body"><span class="vc-k">${esc(v.kicker)}</span><b>${esc(v.title)}</b><span class="vc-l">Watch on Instagram ↗</span></span></a>`;
const vBlock = (sel, list, heading) => { const el = $(sel); if (el && list.length) el.innerHTML = `<div class="videos"><h4>${esc(heading)}</h4><div class="vgrid">${list.map(vCard).join('')}</div></div>`; };
vBlock('#simVideos', V.filter(v => v.program === 'sim'), 'Watch the Simulation Game');
vBlock('#ficVideos', V.filter(v => v.program === 'fic'), 'Watch From Idea to Connection');
vBlock('#mediaVideos', V.filter(v => v.program === 'gew'), 'More from the week');

/* ---------- Partners ---------- */
const tile = (src, name, sub) => src
  ? `<div class="logo"><img loading="lazy" src="${LOGO + src}" alt="${esc(name)} logo">${sub ? `<span>${esc(sub)}</span>` : ''}</div>`
  : `<div class="logo text"><b>${esc(name)}</b><span>${esc(sub || '')}</span></div>`;
const tiers = [
  ['Organizer', 'Both programs', [['tafa3ul-hub.png', 'Tafa3ul Hub', 'Designed and delivered both programs'], ['tafa3ul-group.png', 'Tafa3ul Group', 'Powers Tafa3ul Hub · Simulation Game design partner']]],
  ['Official partners', '', [['irada.png', 'Irada', 'إرادة'], ['cmc.png', 'Communications and Media Commission', 'هيئة الإعلام والاتصالات']]],
  ['Tech partner', 'Simulation platform', [['dudes-studio.png', 'DUDES Studio', 'Dashboard and city map']]],
  ['Sponsors', '', [['digital-zone.png', 'Digital Zone', ''], ['asiacell.png', 'Asiacell', 'Through Asas Platform'], ['asas.png', 'Asas Platform', 'منصة أساس']]],
  ['Silver sponsor', 'Simulation Game', [['flag.png', 'Flag', 'فلاگـ · Training and development']]],
  ['Silver sponsor', 'From Idea to Connection', [['wheat-mark.png', 'Al Tazaj Bakery', 'الطازج بيكري · Also the venue']]]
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
if ($('#evidence')) $('#evidence tbody').innerHTML = evid.map(r => `<tr>${r.map((c, i) => `<td${i > 1 && i < 5 ? ' class="c"' : ''}>${i < 2 ? esc(c) : c}</td>`).join('')}</tr>`).join('');

const INV=(R.people&&R.people.investors)||[];const INVT=(R.people&&R.people.investorsTotal)||INV.length;
if(INV.length){const ul=$('#investorNames');ul.innerHTML=INV.map(n=>`<li>${esc(n)}</li>`).join('')+(INVT>INV.length?`<li class="small" dir="ltr" style="text-align:left;font-family:var(--font)">Plus ${INVT-INV.length===1?'one further member':(INVT-INV.length)+' further members'}</li>`:'');ul.hidden=false;$('#creditInvestors').innerHTML=`<h4>Investment committee</h4><ul class="muted ar" lang="ar" style="padding-inline-start:0;list-style:none">${INV.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`;}
$('#ver').textContent = (R.meta && R.meta.version) || '';

/* ---------- Reveal on scroll ---------- */
const rvTargets = $$('.card, .kpi, figure, .award, .case, .level, .quote, .ladder>div');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !matchMedia('(max-width: 760px)').matches && 'IntersectionObserver' in window) {
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  rvTargets.forEach(t => { t.classList.add('rv'); ro.observe(t); });
}
}
