/* GEW 2026 Basra — Executive Experience & Impact Report · interactions and charts */
{
const R = window.REPORT || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => (n == null ? '' : Number(n).toLocaleString('en-US'));
const LOGO = 'assets/img/logos/';
const html = (sel, s) => { const el = $(sel); if (el) el.innerHTML = s; return el; };

/* ---------- Section navigation (three items) ---------- */
const secs = $$('section.sec');
const navLinks = $$('.secnav a');
let activeSec = '';
const setActive = id => {
  if (id === activeSec) return; activeSec = id;
  navLinks.forEach(a => { const on = a.dataset.sec === id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
};
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => io.observe(s));
}
setActive('gew');

/* ---------- Progress + back to top (rAF-batched, transform only) ---------- */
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
if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
measure(); paint();
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

/* ---------- Print ---------- */
$('#printBtn').addEventListener('click', () => {
  try { window.print(); } catch (e) {}
});

/* ---------- Lightbox ---------- */
const lb = $('#lb');
document.addEventListener('click', e => {
  const img = e.target.closest('img.zoomable');
  if (img && lb.showModal) { $('img', lb).src = img.currentSrc || img.src; $('img', lb).alt = img.alt; $('p', lb).textContent = img.alt; lb.showModal(); }
});
document.addEventListener('keydown', e => {
  const img = e.target.closest && e.target.closest('img.zoomable');
  if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); img.click(); }
});
lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });

/* ---------- Tooltip (move listener only while visible) ---------- */
const tip = $('#tip');
const tipMove = e => { tip.style.transform = `translate3d(${Math.min(innerWidth - 270, e.clientX + 12)}px,${e.clientY + 14}px,0)`; };
document.addEventListener('pointerover', e => { const t = e.target.closest('[data-tip]'); if (!t) return; tip.textContent = t.dataset.tip; tip.classList.add('on'); tipMove(e); document.addEventListener('pointermove', tipMove, { passive: true }); });
document.addEventListener('pointerout', e => { if (e.target.closest('[data-tip]')) { tip.classList.remove('on'); document.removeEventListener('pointermove', tipMove); } });

/* ---------- Journey ---------- */
const journey = [
  ['Acceptance and welcome', 'A message with the persona, instructions, a help channel and the limits of what may be shared.'],
  ['Choose a path', '"Develop an idea" or "explore and join".'],
  ['Prepare', 'Problem and idea cards, or the fictional persona\'s CV written in English.'],
  ['Share the persona', 'Persona cards posted on participants\' own accounts the night before Day 1.'],
  ['Day 1 arrival', 'Registration, participant badge and the opening screens.'],
  ['Teams form', 'Idea owners and joiners talk, agree roles and salaries, and register their company.'],
  ['Build the business', 'Business model, location and costs, plus a structure-building activity with no scoring.'],
  ['Pitch to investors', 'Every team pitches to the five-member investment committee against a countdown timer.'],
  ['Run the year', 'Twelve simulated months of Tafa3ul News, strategy and role decisions on the dashboard.'],
  ['Results and awards', 'Final business reports and seven season awards, revealed one by one.']
];
html('#journeyTrack', journey.map(([t, d], i) => `<article class="step"><div class="k"><span>Step ${i + 1}</span></div><b>${esc(t)}</b><p>${esc(d)}</p></article>`).join(''));

/* ---------- Scrollers ---------- */
const wireScrollers = root => $$('.scroller', root).forEach(sc => {
  if (sc.dataset.wired) return; sc.dataset.wired = '1';
  const tr = $('.track', sc);
  $$('.sc-ctl button', sc).forEach(b => b.addEventListener('click', () => tr.scrollBy({ left: Number(b.dataset.dir) * Math.max(260, tr.clientWidth * 0.8), behavior: 'smooth' })));
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') tr.scrollBy({ left: 300 }); if (e.key === 'ArrowLeft') tr.scrollBy({ left: -300 }); });
});

/* ---------- News calendar ---------- */
const news = [
  ['Jan', 'Things start moving', 'Businesses and residents announce interest in new products and services. Opportunities can be explored, but none are guaranteed orders.'],
  ['Feb', 'The event opens its doors', 'A fictional event near the Shatt al-Arab brings visitors and organizers looking for services.'],
  ['Mar', 'Service delays', 'External services that businesses depend on run late, and projects have to revisit what they can promise.'],
  ['Apr', 'Alternatives from within the city', 'Local alternative services appear. Using them, or partnering, is optional.'],
  ['May', 'Requests from local bodies', 'Local organizations invite offers. An invitation doesn\'t mean any project wins a contract.'],
  ['Jun', 'Teaming up against the slowdown', 'With cautious customers, projects look for integrated offers or stay independent.'],
  ['Jul', 'Summer heat', 'The heat forces projects to review service hours and the deadlines they can commit to.'],
  ['Aug', 'Pressure on power and services', 'Strain on electricity and services forces projects to prioritize delivery.'],
  ['Sep', 'Schedule slippage', 'Available slots tighten while new opportunities appear. Each project reviews its promises.'],
  ['Oct', 'Basra Projects Fair', 'A fictional fair brings chances to present, meet and work together.'],
  ['Nov', 'Reaching customers costs more', 'Customer-acquisition services become more expensive, so projects rethink their channels.'],
  ['Dec', 'Year-end requests', 'Organizations want work finished before year end. Projects balance last-minute opportunities against realistic deadlines.']
];
const mEl = $('#months'), mDet = $('#monthDetail');
if (mEl) {
  mEl.innerHTML = news.map((n, i) => `<button type="button" aria-pressed="${i === 0}" data-i="${i}"><b>${n[0]}</b><span>${esc(n[1])}</span></button>`).join('');
  const show = i => {
    const n = news[i];
    $$('button', mEl).forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i)));
    mDet.innerHTML = `<div style="display:flex;gap:12px;align-items:baseline;flex-wrap:wrap"><b style="color:var(--sim-gold);font-weight:500">Month ${i + 1}</b><h4 style="margin:0">${esc(n[1])}</h4></div><p style="margin:8px 0 0;color:var(--sim-ink-2)">${esc(n[2])}</p>`;
  };
  mEl.addEventListener('click', e => { const b = e.target.closest('button'); b && show(Number(b.dataset.i)); });
  show(0);
}

/* ---------- City pins ---------- */
$$('#cityAnnot .pin').forEach(pin => {
  const on = () => { $$('#cityAnnot .pin').forEach(x => x.classList.toggle('on', x === pin)); $$('#cityAnnot .annot-key li').forEach(li => li.classList.toggle('on', li.id === 'an' + pin.dataset.n)); };
  pin.addEventListener('click', on); pin.addEventListener('focus', on); pin.addEventListener('mouseenter', on);
});

/* ---------- People ---------- */
const P = R.people || {};
const INV = P.investors || [], INVT = P.investorsTotal || INV.length;
const invHTML = INV.map(n => `<li>${esc(n)}</li>`).join('') + (INVT > INV.length ? `<li class="more" dir="ltr">Plus ${INVT - INV.length === 1 ? "one further member" : (INVT - INV.length) + " further members"}</li>` : '');
html('#investorNames', invHTML); html('#investorNames2', invHTML);
html('#facilitatorNames', (P.facilitators || []).map(n => `<li>${esc(n)}</li>`).join(''));

/* ---------- Awards showcase ---------- */
const ICON = {
  1: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  2: '<path d="M4 20h16M7 16v-4M12 16V8M17 16V5"/>',
  3: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M4.7 4.7l1.8 1.8M17.5 17.5l1.8 1.8M2.8 12h2.6M18.6 12h2.6M4.7 19.3l1.8-1.8M17.5 6.5l1.8-1.8"/>',
  4: '<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1.3"/>',
  5: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.6-3 2.6-5 5-5s4.4 2 5 5M11 19c.6-3 2.6-5 5-5s4.4 2 5 5"/>',
  6: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  7: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
};
const IDENT = { 'ذكرى': 'thikra.jpg', 'AqarClick': 'iqarclick.jpg', 'مكانك': 'makanak.jpg' };
const A = R.awards || {};
if (A.prizes) {
  html('#awards', A.prizes.map(p => {
    const id = IDENT[p.winner];
    const ar = /[؀-ۿ]/.test(p.winner);
    return `<article class="aw${p.n === 1 ? ' aw-top' : ''}">
      <div class="aw-medal" aria-hidden="true"><svg viewBox="0 0 24 24" width="${p.n === 1 ? 34 : 26}" height="${p.n === 1 ? 34 : 26}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[p.n] || ICON[1]}</svg><span>${String(p.n).padStart(2, '0')}</span></div>
      <div class="aw-body">
        <span class="aw-cat">${esc(p.title)} · <span lang="ar">${esc(p.ar)}</span></span>
        <h4 class="aw-win"><span${ar ? ' lang="ar"' : ''}>${esc(p.winner)}</span>${p.latin && p.latin !== p.winner ? ` <small>${esc(p.latin)}</small>` : ''}</h4>
        <p>${esc(p.def)}</p>
        <div class="aw-metric"><span>${esc(p.metric)}</span><b>${esc(p.value)}</b></div>
      </div>
      ${id ? `<figure class="aw-id"><img class="zoomable" loading="lazy" decoding="async" src="assets/img/identity/${id}" alt="${esc((p.latin || p.winner) + ' project identity, as shared by the team on social media')}"><figcaption>As shared by the team</figcaption></figure>` : ''}
    </article>`;
  }).join(''));
}

/* ---------- Participant feedback: Simulation Game ---------- */
const FB = R.feedback || {};
const SIM_FOCUS = ['Overall experience', 'Helped develop my idea or project', 'Usefulness of facilitator guidance', 'Access to facilitators', 'Investment committee: expertise and neutrality'];
const SIM_LABEL = { 'Investment committee: expertise and neutrality': 'Investment committee expertise' };
if (FB.sim) {
  const n = FB.sim.n;
  const rows = SIM_FOCUS.map(l => FB.sim.likert.find(r => r[0] === l)).filter(Boolean);
  html('#simLikert', rows.map(([l, c, m]) => `<div class="lk-row"><span>${esc(SIM_LABEL[l] || l)}</span><div class="lk-seg" role="img" aria-label="${esc(l)}: ${c.map((v, i) => `${v} rated ${i + 1}`).join(', ')}">${c.map((v, i) => v ? `<i class="c${i + 1}" style="width:${v / n * 100}%" data-tip="${v} of ${n} rated ${i + 1}"></i>` : '').join('')}</div><span class="lk-mean">${m.toFixed(1)}</span></div>`).join(''));
}

/* ---------- Quotes ---------- */
const quotesSim = [
  ['On the first day there was a barrier that kept you from feeling comfortable. Then everything broke down, and we sat together as if we were all one team, one family.', 'وشلون انو اول يوم جان اكو حاجز ما يخليك مرتاح بس بعدين كلشي انكسر وكعدنه وكانما كلنه فريق وعائلة وحدة'],
  ['The best part was that there were no lectures from speakers, just a ready CV and ready projects. And every month of the year brought new, unfamiliar challenges.', 'والاحلى چان الامر بدون محاضرات من سبيركز، فقط cv جاهز ومشاريع جاهزة، والاحلى اشهر السنة بيها تحديات جديدة وغريبة علينا'],
  ['Inside the game I worked in a field that isn\'t my specialty. I learned something I didn\'t know, and that you don\'t have to work exactly in your own field.', 'واشتغلت على تخصص غير تخصصي داخل الگيم … وتعلمت شي ماجنت اعرفه ومو شرط لازم اشتغل بتخصصي بالضبط']
];
const quotesFic = [
  ['It brought me back to thinking about the importance of physical products, which we\'ve forgotten in the age of digitization, when every solution is a website or an app.', 'رجعتني بالتفكير باهمية المنتجات المادية الي نسيناها في زمن الرقمنة وكل الحلول بالمواقع والتطبيقات'],
  ['Choosing real issues that touch our reality, and setting constraints for each problem, made it easier to map the model we wanted to build.', 'واختيار القضاية الحقيقية والتي تمس واقعنا ووضع محددات لهذه المشكلة مما سهل رسم مسارات النموذج المراد تطبيقة'],
  ['The people there are rare to find anywhere else. You only meet them at events like this.', 'الأشخاص الي هناك نادر تحصلهم بغير أماكن ، يعني تلگاهم بس بهيج احداث']
];
const qHTML = (q, src) => q.map(([en, ar]) => `<blockquote class="quote"><p class="q-en">“${esc(en)}”</p><p class="q-ar" lang="ar" dir="rtl">${esc(ar)}</p><span class="who">${src} · translated from Iraqi Arabic</span></blockquote>`).join('');
html('#quotesSim', qHTML(quotesSim, 'Simulation Game participant'));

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
        <h4 style="margin-top:22px">After the event</h4>
        <div class="bars">${F.contact.map(([l, v]) => `<div class="bar"><span class="small">${esc(l)}</span><span class="t"><i style="width:${v / n * 100}%;background:var(--fic-coral)"></i></span><span class="v">${v} of ${n}</span></div>`).join('')}</div>
      </div>
      <div class="fq">${qHTML(quotesFic, 'From Idea to Connection participant')}</div>
    </div>`);
}

/* ---------- Event 2: evening, cases, products ---------- */
const evening = [['Welcome and challenge reveal', 25, '4:00', '#3b4f8f'], ['Ideas: understand, ideate, sketch', 90, '4:25', '#ff6b4d'], ['Submit, visualize, prepare', 70, '5:55', '#c75440'], ['Six team presentations', 35, '7:05', '#f3a712']];
const evEl = $('#evening');
if (evEl) {
  evEl.innerHTML = evening.map(([t, m, s, c]) => `<div style="flex:${m};background:${c}" data-tip="${s} PM · ${t} · ${m} min"><b>${m} min</b><span>${s}</span></div>`).join('');
  $('#evLegend').style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))';
  $('#evLegend').innerHTML = evening.map(([t, m, s]) => `<div><b>${s} PM</b>${esc(t)}</div>`).join('');
}
const cases = [
  ['01', 'Health and elderly care', 'Who Gave Grandpa His Medicine?', 'من أعطى جدّي الدواء؟', 'Grandpa, 74, and four family members', 'Make the status of every dose clear to everyone at home, at any moment, at a glance.', '30,000 IQD per unit', 'Team A'],
  ['02', 'Engineering and workplace safety', 'A Third Hand on the Rooftop', 'يدٌ ثالثة فوق السطح', 'Hassan, 28, a mobile air-conditioning technician', 'Free the technician\'s hands at the critical moments without adding any new risk.', '40,000 IQD per unit', 'Team C'],
  ['03', 'Inclusive education', 'Lost in a Class of 45', 'تائهة بين 45 تلميذًا', 'Zainab, 9, and her class teacher', 'Let every pupil know where they are in an activity, and let the teacher see who needs help, without embarrassing anyone.', '5,000 IQD per pupil', 'Team B'],
  ['04', 'Urban life and accessibility', 'Waiting in 50°C Heat', 'انتظارٌ تحت شمس الخمسين', 'Um Haider, 63, waiting for the minibus', 'Give someone waiting a few minutes a safe place to rest, at a stop never designed to be one.', '500,000 IQD per unit', 'Team E'],
  ['05', 'Sustainability and circular design', 'The Cup That Never Comes Back', 'الكوب الذي لا يعود', 'University students and the college tea kiosk', 'Make reuse easier than throwing away, for the student and the kiosk owner alike.', '4,000 IQD per cup or equivalent', 'Team D'],
  ['06', 'Food and agriculture', 'Noon Tomatoes', 'طماطم الظهيرة', 'Abu Mustafa, a vegetable stall owner', 'Keep vegetables fresh until evening, without electricity and without hiding them from customers.', '75,000 IQD per unit', 'Team F']
];
html('#cases', cases.map(c => `<article class="case"><span class="dom">Challenge ${c[0]} · ${esc(c[1])}</span><h4>${esc(c[2])}</h4><div class="ar-t" lang="ar">${esc(c[3])}</div><div class="user"><b style="font-weight:500;color:#fff">User:</b> ${esc(c[4])}</div><div class="hmw">How might we ${esc(c[5].charAt(0).toLowerCase() + c[5].slice(1))}</div><div class="cap">Cost cap (estimate): <b>${esc(c[6])}</b><br>Solved by: <b>${esc(c[7])}</b></div></article>`).join(''));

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

/* ---------- Digital visibility ---------- */
const M = R.media || {};
const PL = (M.platforms || []);
const sum = arr => arr.reduce((a, v) => a + (v || 0), 0);
if (PL.length) {
  const views = sum(PL.map(p => p.views));
  const pieces = sum(PL.map(p => p.pieces));
  const inter = sum(PL.map(p => sum([p.likes, p.comments, p.shares, p.saves])));
  const shares = sum(PL.map(p => p.shares));
  const short = v => v >= 1e6 ? (v / 1e6).toFixed(2).replace(/0$/, '') + 'M' : fmt(v);
  html('#mediaKpis', [
    ['Social media views', short(views), 'Platform-reported views of GEW 2026 content'],
    ['Content pieces published', fmt(pieces), 'Posts and videos across Tafa3ul Hub\'s channels'],
    ['Content interactions', fmt(inter), 'Likes, comments, shares and saves'],
    ['Content shares', fmt(shares), 'Times the content was sent on']
  ].map(([l, v, nt]) => `<div class="mkpi has"><span class="lab">${esc(l)}</span><span class="num">${esc(v)}</span><span class="nt">${esc(nt)}</span></div>`).join(''));
  html('#mediaNote', 'Totals are platform-reported figures for GEW 2026 content on Tafa3ul Hub\'s social media channels. Views count plays and displays, not unique people. Interactions include only likes, comments, shares and saves that channels reported separately.');
}

/* ---------- UGC gallery ---------- */
const U = R.ugc || [];
const phases = [['before', 'Before · anticipation'], ['during', 'During · participation'], ['after', 'After · advocacy']];
html('#ugcGallery', phases.map(([k, label]) => {
  const items = U.filter(u => u.phase === k);
  if (!items.length) return '';
  return `<div class="ugc-phase"><h4>${label}</h4><div class="scroller"><div class="sc-ctl no-print"><button type="button" data-dir="-1" aria-label="Previous post">←</button><button type="button" data-dir="1" aria-label="Next post">→</button></div><div class="track" tabindex="0" aria-label="${esc(label)} posts">${items.map(u => `<figure class="ugc-item${/-post-/.test(u.img) ? ' post' : ''}"><div class="ph">${u.webp ? `<picture><source type="image/webp" srcset="${esc(u.webp)}-360.webp 360w, ${esc(u.webp)}.webp ${u.w}w" sizes="(max-width: 357px) 70vw, 250px">` : ''}<img class="zoomable" loading="lazy" decoding="async" src="${esc(u.img)}"${u.w ? ` width="${u.w}" height="${u.h}"` : ''} alt="${esc(u.caption)}">${u.webp ? '</picture>' : ''}</div><figcaption><b>${esc(u.date || '')}</b><br>${esc(u.caption)}</figcaption></figure>`).join('')}</div></div></div>`;
}).join(''));

/* ---------- Video cards (link out; no player is loaded) ---------- */
const V = R.videos || [];
const vCard = v => `<a class="vcard v-${esc(v.program)}" href="${esc(v.url)}" target="_blank" rel="noopener">
  <span class="vc-cover"${v.cover ? ` style="background-image:url('${esc(v.cover)}')"` : ''}><span class="vc-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span></span>
  <span class="vc-body"><span class="vc-k">${esc(v.kicker)}</span><b>${esc(v.title)}</b><span class="vc-l">Watch on Instagram ↗</span></span></a>`;
const vBlock = (sel, list, heading) => { if (list.length) html(sel, `<div class="videos"><h4>${esc(heading)}</h4><div class="vgrid">${list.map(vCard).join('')}</div></div>`); };
vBlock('#simVideos', V.filter(v => v.program === 'sim'), 'Watch the Simulation Game');
vBlock('#ficVideos', V.filter(v => v.program === 'fic'), 'Watch From Idea to Connection');
vBlock('#moreVideos', V.filter(v => v.program === 'gew'), 'More from the week');

/* ---------- Partners ---------- */
const tile = (src, name, sub) => `<div class="logo"><img loading="lazy" decoding="async" src="${LOGO + src}" alt="${esc(name)} logo">${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
const tiers = [
  ['Organizer', 'Both programs', [['tafa3ul-hub.png', 'Tafa3ul Hub', 'Designed and delivered both programs'], ['tafa3ul-group.png', 'Tafa3ul Group', 'Powers Tafa3ul Hub · Simulation Game design partner']]],
  ['Official partners', '', [['irada.png', 'Irada', 'إرادة'], ['cmc.png', 'Communications and Media Commission', 'هيئة الإعلام والاتصالات']]],
  ['Technology partner', 'Simulation platform', [['dudes-studio.png', 'DUDES Studio', 'Dashboard and city map']]],
  ['Sponsors', '', [['digital-zone.png', 'Digital Zone', ''], ['asiacell.png', 'Asiacell', 'Through Asas Platform'], ['asas.png', 'Asas Platform', 'منصة أساس']]],
  ['Silver sponsor', 'The Simulation Game', [['flag.png', 'Flag', 'Training and development']]],
  ['Silver sponsor', 'From Idea to Connection', [['wheat-mark.png', 'Al Tazaj Bakery', 'Also the venue']]]
];
html('#tiers', tiers.map(([t, s, ls]) => `<div class="tier"><div><h4>${esc(t)}</h4>${s ? `<span class="sm">${esc(s)}</span>` : ''}</div><div class="logos">${ls.map(l => tile(...l)).join('')}</div></div>`).join(''));
const foot = [['gew.png', 'Global Entrepreneurship Week'], ['irada.png', 'Irada'], ['cmc.png', 'Communications and Media Commission'], ['dudes-studio.png', 'DUDES Studio'], ['digital-zone.png', 'Digital Zone'], ['asiacell.png', 'Asiacell'], ['asas.png', 'Asas Platform'], ['flag.png', 'Flag'], ['wheat-mark.png', 'Al Tazaj Bakery']];
html('#footLogos', foot.map(([s, n]) => `<div class="logo sm"><img loading="lazy" decoding="async" src="${LOGO + s}" alt="${esc(n)} logo"></div>`).join(''));
const verEl = $('#ver'); if (verEl) verEl.textContent = (R.meta && R.meta.version) || '';

wireScrollers(document);
$$('.seq figure').forEach(f => { const i = $('img', f); const w = +i.getAttribute('width'), h = +i.getAttribute('height'); if (w && h) f.style.flex = `${(w / h).toFixed(3)} 1 0`; });
$$('img.zoomable').forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); });

/* ---------- Reveal on scroll ---------- */
// Reveal motion only on larger screens: on phones content appears immediately, which keeps scrolling smooth.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !matchMedia('(max-width: 760px)').matches && 'IntersectionObserver' in window) {
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.card, .kpi, figure, .aw, .case, .level, .quote, .themes>li, .pillars>li, .fs, .vcard').forEach(t => { t.classList.add('rv'); ro.observe(t); });
}
}
