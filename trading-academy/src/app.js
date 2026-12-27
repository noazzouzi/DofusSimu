/* Coquille, tableau de bord, plan, cours, quiz, cartes, exercices, examen. */
(function () {
  const CC = window.CC, M = CC.maths, C = CC.chart, V = CC.views, A = CC.actions, esc = CC.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const main = () => $('#main');
  const save = CC.store.save;
  CC.save = save;

  const ICON = {
    home: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10', plan: 'M4 6h16M4 12h10M4 18h7M17 15l2 2 3-4', cours: 'M4 5.5A2.5 2.5 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500zM4 20.500A2.500 2.500 0 0 0 6.500 21H20', cartes: 'M7 7h13v12H7zM4 16V4h13',
    exo: 'M4 20V10M10 20V4M16 20v-7M22 20H2', sim: 'M7 4v16M7 8H4.500v7H9.500V8zM17 3v18M14.500 7h5v9h-5z', journal: 'M6 3h12v18H6zM9.500 8h5M9.500 12h5M9.500 16h3', outils: 'M5 3h14v18H5zM8 7h8v3H8zM8.500 14h.01M12 14h.01M15.500 14h.01M8.500 17.500h.01M12 17.500h.01M15.500 17.500h.01',
    firms: 'M4 21V8l8-5 8 5v13M9 21v-6h6v6', pret: 'M12 3a9 9 0 1 0 9 9M8 12l3 3L21 5', res: 'M12 4v12m0 0 4-4m-4 4-4-4M4 20h16', reglages: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', plus: 'M5 12h.01M12 12h.01M19 12h.01',
  };
  const ico = (k) => '<svg class="ico i-' + k + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>';
  const NAV = [
    ['#/', 'home', 'Aujourd’hui'], ['#/plan', 'plan', 'Mon plan'], ['#/cours', 'cours', 'Cours'], ['#/cartes', 'cartes', 'Révisions'],
    ['#/exercices', 'exo', 'Exercices'], ['#/simulateur', 'sim', 'Simulateur'], ['#/journal', 'journal', 'Journal'], ['#/outils', 'outils', 'Calculatrices'],
    ['#/firms', 'firms', 'Prop firms'], ['#/pret', 'pret', 'Suis-je prêt ?'], ['#/ressources', 'res', 'Ressources'], ['#/reglages', 'reglages', 'Réglages'],
  ];
  const MOB = ['#/', '#/cours', '#/exercices', '#/simulateur'];

  function shell() {
    const due = CC.dueCards().length, cur = '#/' + (location.hash.split('/')[1] || '');
    const link = (x) => '<a href="' + x[0] + '"' + (cur === x[0] ? ' aria-current="page"' : '') + '>' + ico(x[1]) + '<span>' + x[2] + '</span>' + (x[0] === '#/cartes' && due ? '<b class="count">' + due + '</b>' : '') + '</a>';
    $('#nav').innerHTML = NAV.map(link).join('');
    $('#tabs').innerHTML = NAV.filter((x) => MOB.includes(x[0])).map(link).join('') + '<button data-act="menu" aria-expanded="false">' + ico('plus') + '<span>Plus</span></button>';
    $('#warn').hidden = CC.store.ok;
  }

  CC.render = function () {
    if (CC.stopAuto) CC.stopAuto();
    const [, name = '', ...args] = (location.hash || '#/').split('/');
    document.body.classList.remove('menu-open');
    const v = V[name] || V[''];
    main().innerHTML = '<div class="view view-' + (name || 'home') + '">' + v(...args) + '</div>';
    shell();
    C.mount(main());
    if (v.after) v.after(...args);
    window.scrollTo(0, 0);
    const h = $('h1', main());
    document.title = (h ? h.textContent + ' · ' : '') + 'Cap Challenge';
  };
  CC.refresh = function () { const y = window.scrollY; CC.render(); window.scrollTo(0, y); };
  CC.theme = function () { const t = CC.state.settings.theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t; };

  A.menu = (el) => { const on = document.body.classList.toggle('menu-open'); el.setAttribute('aria-expanded', on); };

  /* ---------- briques ---------- */
  const bar = (CC.bar = (p, lab) => '<div class="bar" role="progressbar" aria-valuenow="' + Math.round(p * 100) + '" aria-valuemin="0" aria-valuemax="100"' + (lab ? ' aria-label="' + esc(lab) + '"' : '') + '><i style="width:' + (Math.max(0, Math.min(1, p)) * 100).toFixed(1) + '%"></i></div>');
  const darija = (CC.darija = (h, title) => !h || !CC.state.settings.darija ? '' : '<aside class="darija" dir="rtl" lang="ary">' + (title === '' ? '' : '<b class="dtitle">' + (title || 'بالدارجة') + '</b>') + '<div>' + h + '</div></aside>');
  const tick = (on) => '<span class="tick' + (on ? ' on' : '') + '" aria-hidden="true">' + (on ? '<svg viewBox="0 0 16 16"><path d="M3 8.500 6.500 12 13 4.500"/></svg>' : '') + '</span>';
  CC.tick = tick;
  const mins = (m) => (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '') : m + ' min');

  /* ---------- Aujourd'hui ---------- */
  const DAYS = [[1, 'Lun'], [2, 'Mar'], [3, 'Mer'], [4, 'Jeu'], [5, 'Ven'], [6, 'Sam'], [0, 'Dim']];
  const paceForm = (CC.paceForm = function () {
    const s = CC.state.settings;
    return '<fieldset class="pick"><legend>Temps par jour</legend>' + [1, 1.5, 2, 3, 4].map((h) => '<button type="button" data-act="hours" data-v="' + h + '" aria-pressed="' + (s.hours === h) + '">' + CC.num(h, h % 1 ? 1 : 0) + ' h</button>').join('') + '</fieldset>' +
      '<fieldset class="pick"><legend>Jours d’étude</legend>' + DAYS.map(([k, l]) => '<button type="button" data-act="day" data-v="' + k + '" aria-pressed="' + s.days.includes(k) + '">' + l + '</button>').join('') + '</fieldset>';
  });
  A.hours = (el) => { CC.state.settings.hours = Number(el.dataset.v); save(); CC.refresh(); };
  A.day = (el) => {
    const d = CC.state.settings.days, k = Number(el.dataset.v);
    if (d.includes(k)) { if (d.length === 1) return CC.toast('Garde au moins un jour d’étude.'); d.splice(d.indexOf(k), 1); } else d.push(k);
    save(); CC.refresh();
  };
  A.onboard = () => { CC.state.settings.onboarded = true; CC.state.created = CC.today(); save(); CC.render(); };

  const taskRow = function (t, done) {
    const go = CC.taskGo(t), lab = CC.taskLabel(t);
    const kind = t.lesson ? 'Leçon' : t.kind;
    return '<li class="task' + (done ? ' done' : '') + '">' + (t.manual && !t.lesson ? '<button class="tickbtn" data-act="manual" data-id="' + t.id + '" aria-pressed="' + !!done + '" aria-label="' + (done ? 'Marquer comme à faire : ' : 'Marquer comme fait : ') + esc(lab) + '">' + tick(done) + '</button>' : tick(done)) +
      '<div class="tbody"><span class="tkind">' + esc(kind) + ' · ' + mins(CC.taskMin(t)) + '</span>' + (go ? '<a href="' + go + '"' + (go[0] === '#' ? '' : ' target="_blank" rel="noreferrer"') + '>' + esc(lab) + '</a>' : '<span class="tlab">' + esc(lab) + '</span>') + (t.how ? '<p class="thow">' + t.how + '</p>' : '') + '</div></li>';
  };
  A.manual = (el) => {
    const id = el.dataset.id, st = CC.state;
    if (st.manual[id]) { delete st.manual[id]; delete st.doneOn[id]; } else { st.manual[id] = true; const t = CC.plan.phases.flatMap((p) => p.tasks).find((x) => x.id === id); CC.markDone(id, t ? t.min : 0); }
    save(); CC.refresh();
  };
  const allTasks = () => CC.plan.phases.flatMap((p) => p.tasks);
  const tid = (t) => t.lesson || t.id;

  V[''] = function () {
    const st = CC.state, today = CC.today();
    if (!st.settings.onboarded) {
      const sc = CC.schedule();
      return '<header class="hero"><p class="over">Ton école de trading, sur ton ordinateur</p><h1>De zéro à ton premier challenge</h1>' +
        '<p class="lead">Des leçons courtes, des exercices corrigés tout de suite, un simulateur de challenge et un plan qui te dit quoi faire chaque jour.</p>' +
        darija('هادي المدرسة ديالك، خدامة غير فـ البيسي ديالك. اختار شحال من ساعة عندك فـ النهار والبلان غادي يتقاد بوحدو. ما كاينش <b>« تأخرتي »</b>: إلا فاتك نهار، البلان كيتعاود يتحسب.', 'مرحبا') + '</header>' +
        '<section class="card start">' + paceForm() + '<p class="eta">Au plus tôt, tu peux être prêt le <b>' + CC.fdate(sc.end, { day: 'numeric', month: 'long', year: 'numeric' }) + '</b>, si tout passe du premier coup. Compte plutôt une fois et demie à deux fois plus : beaucoup doivent tester un deuxième setup ou refaire un challenge blanc.</p>' +
        '<button class="btn big" data-act="onboard">Commencer</button></section>';
    }
    const doneToday = allTasks().filter((t) => st.doneOn[tid(t)] === today && CC.taskDone(t));
    const used = doneToday.reduce((a, t) => a + CC.taskMin(t), 0);
    const sc = CC.schedule({ used });
    const isToday = sc.days.length && sc.days[0].date === today && used < st.settings.hours * 60;
    const list = isToday ? sc.days[0].tasks : [], ahead = !isToday && sc.days.length ? sc.days[0].tasks : [], rest = !doneToday.length && !st.settings.days.includes(M.parse(today).getDay());
    const next = list[0] || (sc.days[0] && sc.days[0].tasks[0]);
    const due = CC.dueCards().length, R = CC.readiness();
    const ph = next ? CC.plan.phases.find((p) => p.tasks.includes(next)) : CC.plan.phases[CC.plan.phases.length - 1];
    const go = next && CC.taskGo(next);
    return '<header class="day"><p class="over">' + CC.fdate(today) + '</p><h1>' + (list.length ? 'Ce que tu fais aujourd’hui' : next ? (rest ? 'Jour de repos' : 'C’est bon pour aujourd’hui') : 'Programme terminé') + '</h1>' +
      '<p class="lead">Phase ' + ph.n + ' : ' + esc(ph.title) + '. ' + (list.length ? '' : next ? 'Le prochain bloc t’attend le ' + CC.fdate(sc.days[0].date) + '. Le repos fait partie du plan.' : 'Passe à la page « Suis-je prêt ? ».') + '</p></header>' +
      '<div class="cols"><section class="card todo"><ol class="tasks">' +
      (due ? '<li class="task">' + tick(false) + '<div class="tbody"><span class="tkind">Révision · ' + Math.max(3, Math.round(due * 0.3)) + ' min</span><a href="#/cartes">' + due + ' carte' + (due > 1 ? 's' : '') + ' à revoir</a><p class="thow">Toujours en premier : c’est ce qui fixe la mémoire.</p></div></li>' : '') +
      doneToday.map((t) => taskRow(t, true)).join('') + list.map((t) => taskRow(t, false)).join('') + '</ol>' + (ahead.length ? '<h2>Au prochain bloc</h2><ol class="tasks">' + ahead.map((t) => taskRow(t, false)).join('') + '</ol>' : '') +
      (go && list.length ? '<a class="btn big" href="' + go + '"' + (go[0] === '#' ? '' : ' target="_blank" rel="noreferrer"') + '>' + (next.lesson ? 'Ouvrir la leçon' : 'Commencer') + '</a>' : !list.length && go ? '<a class="btn ghost" href="' + go + '">Prendre de l’avance</a>' : '') + '</section>' +
      '<section class="card ready"><h2>Ta préparation</h2><div class="bigline"><b>' + CC.num(R.score) + '</b><span>sur 100</span></div>' + readyChart() +
      '<p class="note">La ligne du haut, c’est le feu vert pour payer un challenge. Au plus tôt : ' + CC.fdate(sc.end, { day: 'numeric', month: 'long', year: 'numeric' }) + '.</p><a class="more" href="#/pret">Voir les critères</a></section></div>' +
      '<section class="phases"><h2>Le chemin complet</h2><ol>' + CC.plan.phases.map((p) => { const d = p.tasks.filter(CC.taskDone).length; return '<li class="' + (p === ph ? 'now' : d === p.tasks.length ? 'past' : '') + '"><a href="#/plan/' + p.id + '"><span class="pn">' + p.n + '</span><b>' + esc(p.title) + '</b>' + bar(d / p.tasks.length, p.title) + '<small>' + d + ' / ' + p.tasks.length + '</small></a></li>'; }).join('') + '</ol></section>';
  };
  function readyChart() {
    const st = CC.state, sc = CC.schedule({ all: true, from: st.created }), total = Math.max(7, M.diffDays(st.created, sc.end)), elapsed = Math.max(0, M.diffDays(st.created, CC.today()));
    const N = Math.max(total, elapsed) + 1, plan = new Array(N).fill(null), real = new Array(N).fill(null);
    const totalMin = sc.days.reduce((a, d) => a + d.tasks.reduce((x, t) => x + CC.taskMin(t), 0), 0) || 1;
    let acc = 0, k = 0;
    for (let i = 0; i < N; i++) { const d = M.addDays(st.created, i); while (k < sc.days.length && sc.days[k].date <= d) { acc += sc.days[k].tasks.reduce((x, t) => x + CC.taskMin(t), 0); k++; } plan[i] = Math.round((acc / totalMin) * 100); }
    plan[0] = 0;
    let last = 0;
    for (let i = 0; i <= elapsed; i++) { const d = M.addDays(st.created, i); if (st.ready[d] != null) last = st.ready[d]; real[i] = last; }
    real[elapsed] = Math.round(CC.readiness().score);
    if (elapsed === 0) real[0] = Math.round(CC.readiness().score);
    return C.html({ series: [{ name: 'Prévu', v: plan, cls: 's0' }, { name: 'Toi', v: real, cls: 's1', dot: true }], refs: [{ p: 100, label: 'Feu vert : 100', left: true }], min: 0, max: 108, h: 210, yf: (v) => CC.num(v), xl: (i) => CC.fdate(M.addDays(st.created, i), { day: 'numeric', month: 'short' }) }, 'Courbe de préparation : prévu et réel') +
      '<ul class="legend"><li><i class="s1"></i>Toi</li><li><i class="s0"></i>Prévu</li></ul>';
  }

  /* ---------- Plan ---------- */
  V.plan = function (openId) {
    const sc = CC.schedule(), cur = sc.days[0] && sc.days[0].phase, target = openId || cur;
    return '<header><h1>Mon plan</h1><p class="lead">Sept phases. On passe à la suivante quand les critères de sortie sont remplis, pas quand la date arrive.</p>' + darija(CC.plan.darija) + '</header>' +
      '<section class="card pace">' + paceForm() + '<p class="eta">Au plus tôt : <b>' + CC.fdate(sc.end, { day: 'numeric', month: 'long', year: 'numeric' }) + '</b>, si tout passe du premier coup. Un deuxième setup à tester ou un challenge blanc à refaire ajoute deux à huit semaines.</p></section>' +
      CC.plan.phases.map(function (p) {
        const sp = sc.span[p.id], d = p.tasks.filter(CC.taskDone).length, days = sc.days.filter((x) => x.phase === p.id);
        const ex = p.exit.map((e) => { const ok = e.test ? e.test() : !!CC.state.manual[e.id]; return '<li>' + (e.test ? tick(ok) : '<button class="tickbtn" data-act="manual" data-id="' + e.id + '" aria-pressed="' + ok + '" aria-label="' + esc(e.label) + '">' + tick(ok) + '</button>') + '<span>' + e.label + '</span></li>'; }).join('');
        return '<details class="phase card" id="ph-' + p.id + '"' + (p.id === target ? ' open' : '') + '><summary><span class="pn">' + p.n + '</span><span class="pt"><b>' + esc(p.title) + '</b><small>' + (sp ? CC.fdate(sp.from, { day: 'numeric', month: 'short' }) + ' au ' + CC.fdate(sp.to, { day: 'numeric', month: 'short' }) + ' · ' + sp.days + ' jour' + (sp.days > 1 ? 's' : '') + ' d’étude' : 'Terminée') + '</small></span><span class="pp">' + d + ' / ' + p.tasks.length + '</span></summary>' +
          '<div class="pbody"><p><b>But :</b> ' + p.goal + '</p>' + darija(p.darija) + (p.advice ? '<div class="advice">' + p.advice + '</div>' : '') +
          '<h3>Critères de sortie</h3><ul class="exit">' + ex + '</ul>' +
          (days.length ? '<h3>Jour par jour</h3>' + days.map((x, i) => '<div class="dayrow"><h4>' + (x.date === CC.today() ? 'Aujourd’hui' : CC.fdate(x.date, { weekday: 'short', day: 'numeric', month: 'short' })) + '</h4><ol class="tasks small">' + x.tasks.map((t) => taskRow(t, false)).join('') + '</ol></div>').join('') : '') +
          (d ? '<details class="donelist"><summary>Déjà fait (' + d + ')</summary><ol class="tasks small">' + p.tasks.filter(CC.taskDone).map((t) => taskRow(t, true)).join('') + '</ol></details>' : '') + '</div></details>';
      }).join('') + '<section class="card"><h2>Ta journée type</h2><table class="plain"><tbody>' + CC.plan.routine.map((r) => '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>').join('') + '</tbody></table></section>';
  };
  V.plan.after = (id) => { if (id) { const e = $('#ph-' + id); if (e) e.scrollIntoView({ block: 'start' }); } };

  /* ---------- Cours ---------- */
  V.cours = function (id) {
    if (id && CC.lessons[id]) return lessonView(CC.lessons[id]);
    const next = CC.nextLesson();
    return '<header><h1>Cours</h1><p class="lead">' + CC.order().length + ' leçons courtes. Une leçon est validée avec 80 % au quiz, et 100 % pour le risque et les règles. Tu peux ouvrir n’importe laquelle, mais l’ordre est fait pour aller vite.</p></header>' +
      CC.modules.map((m) => { const d = m.lessons.filter(CC.passed).length; return '<section class="module"><div class="mhead"><h2>' + esc(m.title) + '</h2><span>' + d + ' / ' + m.lessons.length + '</span></div><p class="note">' + m.sub + '</p><ol class="llist">' + m.lessons.map((x) => { const l = CC.lessons[x], s = CC.state.lessons[x]; return '<li' + (x === next ? ' class="next"' : '') + '><a href="#/cours/' + x + '">' + tick(CC.passed(x)) + '<span class="lt">' + esc(l.title) + (l.optional ? ' <em>(facultatif)</em>' : '') + '</span><span class="lm">' + (s && s.best ? Math.round(s.best * 100) + ' %' : l.min + ' min') + '</span></a></li>'; }).join('') + '</ol></section>'; }).join('');
  };
  function lessonView(l) {
    const m = CC.modules.find((x) => x.id === l.module), ord = CC.order(), i = ord.indexOf(l.id);
    CC._ask = [];
    const body = l.blocks.map((b) => (typeof b === 'function' ? b() : b)).join('');
    return '<article class="lesson"><p class="crumb"><a href="#/cours">Cours</a> / ' + esc(m.title) + '</p><h1>' + esc(l.title) + '</h1><p class="lead">' + l.intro + '</p>' +
      '<p class="meta">' + l.min + ' min de lecture, puis ' + l.quiz.length + ' questions' + (CC.passed(l.id) ? ' · <b>validée</b>' : '') + '</p>' + body + darija(l.darija, 'الخلاصة بالدارجة') +
      (l.sources && l.sources.length ? '<details class="src"><summary>Sources</summary><ul>' + l.sources.map((s) => '<li><a href="' + s[1] + '"' + (s[1][0] === '#' ? '' : ' target="_blank" rel="noreferrer"') + '>' + esc(s[0]) + '</a></li>').join('') + '</ul></details>' : '') +
      '<section class="quizbox" id="quiz"><h2>Quiz</h2><p>Sans remonter dans la leçon : chercher dans ta mémoire, c’est ce qui fait apprendre.</p><button class="btn big" data-act="quiz" data-id="' + l.id + '">' + (CC.passed(l.id) ? 'Refaire le quiz' : 'Commencer le quiz') + '</button></section>' +
      '<nav class="pn-nav">' + (i > 0 ? '<a href="#/cours/' + ord[i - 1] + '">← ' + esc(CC.lessons[ord[i - 1]].title) + '</a>' : '<span></span>') + (i < ord.length - 1 ? '<a href="#/cours/' + ord[i + 1] + '">' + esc(CC.lessons[ord[i + 1]].title) + ' →</a>' : '') + '</nav></article>';
  }
  V.cours.after = (id) => { if (CC.widgetsMount) CC.widgetsMount(main()); };

  /* Question rapide au milieu d'une leçon. */
  A.ask = (el) => {
    const box = el.closest('.ask'); if (box.dataset.done) return;
    const q = CC._ask[Number(box.dataset.k)], k = Number(el.dataset.v);
    box.dataset.done = '1';
    box.querySelectorAll('button').forEach((b) => { const v = Number(b.dataset.v); b.disabled = true; if (v === q.a) b.classList.add('good'); else if (v === k) b.classList.add('bad'); });
    box.insertAdjacentHTML('beforeend', '<p class="why"><b>' + (k === q.a ? 'Exact. ' : 'Pas encore. ') + '</b>' + q.why + '</p>');
  };

  /* ---------- Quiz (leçon, examen) ---------- */
  let Q = null;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  CC.shuffle = shuffle;
  A.quiz = (el) => {
    const l = CC.lessons[el.dataset.id];
    Q = { lesson: l.id, items: shuffle(l.quiz.map((q, i) => ({ q, i }))), k: 0, ok: 0 };
    qPaint();
    $('#quiz').scrollIntoView({ block: 'start' });
  };
  function qPaint() {
    const it = Q.items[Q.k], q = it.q;
    it.ord = it.ord || (q.fixed ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i)));
    $('#quiz').innerHTML = '<div class="qhead"><span>Question ' + (Q.k + 1) + ' sur ' + Q.items.length + '</span>' + bar(Q.k / Q.items.length) + '</div><p class="qtext">' + q.q + '</p>' + (q.chart ? C.html(q.chart) : '') +
      '<div class="opts">' + it.ord.map((v) => '<button data-act="qans" data-v="' + v + '">' + q.o[v] + '</button>').join('') + '</div><div class="after" aria-live="polite"></div>';
    C.mount($('#quiz'));
  }
  A.qans = (el) => {
    const it = Q.items[Q.k], k = Number(el.dataset.v), good = k === it.q.a, box = $('#quiz'), key = Q.lesson + '?' + it.i;
    if (it.done) return; it.done = true;
    if (good) Q.ok++; else { CC.state.missed[key] = true; CC.state.cards[key] = Object.assign({ ease: 2.3, int: 0, reps: 0, lapses: 1 }, CC.state.cards[key], { due: CC.today() }); }
    box.querySelectorAll('.opts button').forEach((b) => { const v = Number(b.dataset.v); b.disabled = true; if (v === it.q.a) b.classList.add('good'); else if (v === k) b.classList.add('bad'); });
    $('.after', box).innerHTML = '<p class="why"><b>' + (good ? 'Exact. ' : 'Non. ') + '</b>' + it.q.why + (good ? '' : ' <i>Cette question reviendra dans tes révisions.</i>') + '</p><button class="btn" data-act="qnext">' + (Q.k < Q.items.length - 1 ? 'Question suivante' : 'Voir le résultat') + '</button>';
    save();
    $('.after .btn', box).focus({ preventScroll: true });
    $('.after', box).scrollIntoView({ block: 'nearest' });
  };
  A.qnext = () => {
    if (++Q.k < Q.items.length) return qPaint();
    const s = Q.ok / Q.items.length, id = Q.lesson, L = CC.state.lessons[id] || (CC.state.lessons[id] = { best: 0, tries: 0 });
    const was = CC.passed(id);
    L.tries++; L.best = Math.max(L.best, s); L.at = CC.today();
    const need = CC.passMark(id), good = s >= need - 1e-9;
    if (good && !was) { L.done = true; CC.markDone(id, CC.lessons[id].min + 8); const t = M.addDays(CC.today(), 1); CC.lessons[id].cards.forEach((c, i) => { const k = id + '#' + i; if (!CC.state.cards[k]) CC.state.cards[k] = { ease: 2.5, int: 0, reps: 0, lapses: 0, due: t }; }); } else CC.touch(5);
    save();
    const nx = CC.nextLesson();
    $('#quiz').innerHTML = '<h2>' + Q.ok + ' sur ' + Q.items.length + '</h2>' + (good ? '<p>Leçon validée. Ses cartes arrivent demain dans tes révisions : attendre un jour aide à retenir.</p>' : '<p>Il faut ' + (need === 1 ? '100 % pour valider ce module : ici, une erreur coûte un compte' : '80 % pour valider') + '. Relis les passages ratés, fais une pause de quelques minutes, puis recommence : les questions changent d’ordre.</p>') +
      '<div class="row">' + (good && nx ? '<a class="btn" href="#/cours/' + nx + '">Leçon suivante : ' + esc(CC.lessons[nx].title) + '</a>' : '') + '<button class="btn ' + (good ? 'ghost' : '') + '" data-act="quiz" data-id="' + id + '">Refaire le quiz</button><a class="btn ghost" href="#/">Aujourd’hui</a></div>';
    shell();
  };

  /* ---------- Révisions ---------- */
  let R = null;
  V.cartes = function () {
    const due = CC.dueCards(), all = CC.allCards();
    if (!all.length) return '<header><h1>Révisions</h1><p class="lead">Tes cartes apparaissent ici dès que tu valides une leçon. Les questions ratées aux quiz s’y ajoutent toutes seules.</p></header><a class="btn" href="#/cours/' + (CC.nextLesson() || '') + '">Ouvrir la première leçon</a>';
    if (!due.length) { const nx = Object.entries(CC.state.cards).map((x) => x[1].due).filter((d) => d > CC.today()).sort()[0]; return '<header><h1>Révisions</h1><p class="lead">Rien à revoir maintenant. ' + (nx ? 'Prochaines cartes : ' + CC.fdate(nx) + '.' : '') + '</p></header><p>' + all.length + ' cartes dans ton paquet. Réviser plus tôt que prévu n’aide pas beaucoup : l’oubli léger entre deux révisions est utile.</p>'; }
    R = { q: due.slice(0, 60), n: Math.min(60, due.length), k: 0, again: 0 };
    return '<header><h1>Révisions</h1><p class="lead">Réponds dans ta tête, ou à voix haute, avant de retourner la carte.</p></header><div id="cardbox"></div>';
  };
  V.cartes.after = () => { if ($('#cardbox')) rPaint(false); };
  function rPaint(open) {
    const box = $('#cardbox');
    if (!R.q.length) { box.innerHTML = '<div class="card flash"><h2>Terminé</h2><p>' + R.n + ' cartes revues' + (R.again ? ', dont ' + R.again + ' à retravailler' : '') + '.</p><a class="btn" href="#/">Retour à aujourd’hui</a></div>'; CC.touch(Math.round(R.n * 0.3)); save(); shell(); return; }
    const c = R.q[0], sc = CC.state.cards[c.key] || {};
    const pv = (gr) => { const d = M.schedule(sc, gr, CC.today()).int; return d === 0 ? 'tout de suite' : d + ' j'; };
    box.innerHTML = '<div class="qhead"><span>Encore ' + R.q.length + '</span>' + bar(1 - R.q.length / (R.n + R.again)) + '</div><div class="card flash"><p class="tkind">' + (c.missed ? 'Question ratée' : esc(CC.lessons[c.lesson].title)) + '</p><p class="front">' + c.front + '</p>' +
      (open ? '<div class="back">' + c.back + '</div><div class="grades">' + [['0', 'Raté'], ['1', 'Difficile'], ['2', 'Bien'], ['3', 'Facile']].map((x) => '<button data-act="grade" data-v="' + x[0] + '" class="g' + x[0] + '"><b>' + x[1] + '</b><small>' + pv(Number(x[0])) + '</small></button>').join('') + '</div>' : '<button class="btn big" data-act="flip">Voir la réponse</button>') + '</div><p class="note keys">Clavier : Espace pour retourner, 1 à 4 pour noter.</p>';
    const f = $(open ? '.g2' : '.btn', box); if (f) f.focus({ preventScroll: true });
  }
  A.flip = () => rPaint(true);
  A.grade = (el) => {
    const gr = Number(el.dataset.v), c = R.q.shift();
    CC.state.cards[c.key] = M.schedule(CC.state.cards[c.key], gr, CC.today());
    if (gr === 0) { R.again++; R.q.splice(Math.min(4, R.q.length), 0, c); }
    else if (c.missed && CC.state.cards[c.key].reps >= 4) delete CC.state.missed[c.key];
    save(); rPaint(false);
  };

  /* ---------- Exercices ---------- */
  let D = null;
  V.exercices = function (id) {
    const L = CC.drills.list;
    if (id) return '<header><p class="crumb"><a href="#/exercices">Exercices</a></p><h1>' + (id === 'mix' ? 'Mélange' : esc(CC.drills.by[id].title)) + '</h1><p class="lead">' + (id === 'mix' ? 'Tous les exercices dans le désordre : plus dur, donc meilleur pour retenir.' : CC.drills.by[id].desc) + '</p></header><div id="drill" class="card"></div>';
    return '<header><h1>Exercices</h1><p class="lead">Des questions générées à l’infini, corrigées tout de suite. Un exercice est maîtrisé à 17 bonnes réponses sur les 20 dernières.</p></header>' +
      '<p><a class="btn" href="#/exercices/mix">Séance mélangée (10 questions)</a></p><ul class="dlist">' + L.map((d) => { const s = CC.drillScore(d.id); return '<li><a href="#/exercices/' + d.id + '"><b>' + esc(d.title) + '</b>' + (s.ok ? '<span class="ok">Maîtrisé</span>' : '') + '<p>' + d.desc + '</p>' + bar(s.last ? Math.min(1, (s.rate * s.last) / 17) : 0, d.title) + '<small>' + (s.last ? Math.round(s.rate * s.last) + ' bonnes sur les ' + s.last + ' dernières' : 'Pas encore commencé') + (d.core ? '' : ' · complément') + '</small></a></li>'; }).join('') + '</ul>';
  };
  V.exercices.after = (id) => { if (!id) return; D = { id, r: M.rng(Date.now() & 0xffffffff), k: 0, ok: 0, n: 10 }; dNext(); };
  function dNext() {
    if (D.k >= D.n) {
      CC.touch(D.n); save();
      $('#drill').innerHTML = '<h2>' + D.ok + ' sur ' + D.n + '</h2><p>' + (D.ok >= 9 ? 'Très solide.' : D.ok >= 7 ? 'Bien. Encore une série pour l’automatisme.' : 'Relis la leçon liée, puis reviens : ces erreurs coûtent cher en vrai.') + '</p><div class="row"><button class="btn" data-act="dagain">Encore 10 questions</button>' + (D.id !== 'mix' ? '<a class="btn ghost" href="#/cours/' + CC.drills.by[D.id].lesson + '">Revoir la leçon</a>' : '') + '<a class="btn ghost" href="#/exercices">Tous les exercices</a></div>';
      return;
    }
    const L = CC.drills.list;
    if (D.id === 'mix') { let x; do { x = L[Math.floor(D.r() * L.length)]; } while (D.d && x.id === D.d.id); D.d = x; } else D.d = CC.drills.by[D.id];
    const q = (D.q = D.d.gen(D.r)); D.done = false;
    $('#drill').innerHTML = '<div class="qhead"><span>' + (D.id === 'mix' ? esc(D.d.title) + ' · ' : '') + (D.k + 1) + ' sur ' + D.n + '</span>' + bar(D.k / D.n) + '</div><p class="qtext">' + q.q + '</p>' + (q.chart ? C.html(q.chart) : '') +
      (q.type === 'mcq' ? '<div class="opts">' + q.o.map((o, i) => '<button data-act="dans" data-v="' + i + '">' + o + '</button>').join('') + '</div>'
        : '<form class="numform" data-submit="dnum"><input id="dnum" inputmode="decimal" autocomplete="off" aria-label="Ta réponse"> <span>' + q.unit + '</span> <button class="btn">Valider</button></form>' + (q.hint ? '<details class="hint"><summary>Un indice</summary><p>' + q.hint + '</p></details>' : '')) + '<div class="after" aria-live="polite"></div>';
    C.mount($('#drill'));
    if (q.type === 'num') $('#dnum').focus({ preventScroll: true });
  }
  function dDone(good) {
    if (D.done) return; D.done = true;
    const S = CC.state.drills[D.d.id] || (CC.state.drills[D.d.id] = { hist: [] });
    S.hist.push(good ? 1 : 0); if (S.hist.length > 200) S.hist.shift();
    if (good) D.ok++;
    D.k++;
    if (CC.drillScore(D.d.id).ok) CC.plan.phases.forEach((p) => p.tasks.forEach((t) => { if (t.drill === D.d.id && !CC.state.doneOn[t.id]) CC.state.doneOn[t.id] = CC.today(); }));
    save();
    const box = $('#drill'), q = D.q;
    if (q.after) { const c = $('.chart', box); C.update(c, q.after); }
    $('.after', box).innerHTML = '<p class="why"><b>' + (good ? 'Exact. ' : 'Non. ') + '</b>' + q.why + '</p><button class="btn" data-act="dnext">Suivant</button>';
    $('.after .btn', box).focus({ preventScroll: true });
    $('.after', box).scrollIntoView({ block: 'nearest' });
  }
  A.dans = (el) => { if (D.done) return; const k = Number(el.dataset.v); $('#drill').querySelectorAll('.opts button').forEach((b) => { const v = Number(b.dataset.v); b.disabled = true; if (v === D.q.a) b.classList.add('good'); else if (v === k) b.classList.add('bad'); }); dDone(k === D.q.a); };
  A.dnum = () => { const i = $('#dnum'), v = CC.parseNum(i.value); if (!Number.isFinite(v)) { i.focus(); return CC.toast('Écris un nombre, par exemple 0,25.'); } if (D.done) return dNext(); i.readOnly = true; const g = Math.abs(v - D.q.ans) <= D.q.tol; i.classList.add(g ? 'good' : 'bad'); dDone(g); };
  CC.parseNum = (s) => { const t = String(s).replace(/[\s\u202f\u00a0$%R]/g, '').replace(',', '.').replace('−', '-'); return t === '' ? NaN : Number(t); };
  A.dnext = dNext;
  A.dagain = () => { D.k = 0; D.ok = 0; dNext(); };

  /* ---------- Examen ---------- */
  let X = null;
  V.examen = () => '<header><h1>Examen final</h1><p class="lead">40 questions tirées de toutes les leçons, sans correction pendant l’épreuve. Il faut 85 % pour remplir le critère.</p></header>' +
    '<section class="card" id="exam"><p>' + (CC.state.exam.tries ? 'Meilleur résultat : <b>' + Math.round(CC.state.exam.best * 100) + ' %</b> en ' + CC.state.exam.tries + ' essai' + (CC.state.exam.tries > 1 ? 's' : '') + '.' : 'Tu ne l’as pas encore passé.') + '</p>' + (CC.nextLesson() ? '<p>Il te reste des leçons à valider. Tu peux essayer l’examen maintenant pour voir où tu en es : rater des questions avant d’apprendre aide même à mieux retenir ensuite.</p>' : '') + '<button class="btn big" data-act="xstart">Commencer l’examen</button></section>';
  A.xstart = () => {
    const pool = CC.order().flatMap((id) => shuffle(CC.lessons[id].quiz.map((q, i) => ({ id, i, q }))).slice(0, 2));
    X = { items: shuffle(pool).slice(0, 40), k: 0, ans: [] }; X.items.forEach((t) => (t.ord = t.q.fixed ? t.q.o.map((_, i) => i) : shuffle(t.q.o.map((_, i) => i)))); xPaint();
  };
  function xPaint() {
    const t = X.items[X.k];
    $('#exam').innerHTML = '<div class="qhead"><span>Question ' + (X.k + 1) + ' sur ' + X.items.length + '</span>' + bar(X.k / X.items.length) + '</div><p class="qtext">' + t.q.q + '</p>' + (t.q.chart ? C.html(t.q.chart) : '') + '<div class="opts">' + t.ord.map((v) => '<button data-act="xans" data-v="' + v + '">' + t.q.o[v] + '</button>').join('') + '</div>';
    C.mount($('#exam'));
  }
  A.xans = (el) => {
    X.ans.push(Number(el.dataset.v));
    if (++X.k < X.items.length) return xPaint();
    const E = CC.state.exam, wrong = X.items.filter((t, i) => X.ans[i] !== t.q.a), s = 1 - wrong.length / X.items.length;
    E.tries++; E.best = Math.max(E.best, s); E.last = { at: CC.today(), s };
    wrong.forEach((t) => { const k = t.id + '?' + t.i; CC.state.missed[k] = true; CC.state.cards[k] = Object.assign({ ease: 2.3, int: 0, reps: 0, lapses: 1 }, CC.state.cards[k], { due: CC.today() }); });
    CC.touch(30); if (E.best >= 0.85) allTasks().forEach((t) => { if (t.exam && !CC.state.doneOn[t.id]) CC.state.doneOn[t.id] = CC.today(); });
    save();
    $('#exam').innerHTML = '<h2>' + Math.round(s * 100) + ' %</h2><p>' + (s >= 0.85 ? 'Critère rempli.' : 'Pas encore 85 %. Les questions ratées sont dans tes révisions : fais-les pendant quelques jours, puis reviens.') + '</p>' + (wrong.length ? '<h3>À revoir</h3><ul class="wrong">' + wrong.map((t) => '<li><p><b>' + t.q.q + '</b></p><p>' + t.q.o[t.q.a] + '. ' + t.q.why + ' <a href="#/cours/' + t.id + '">Leçon</a></p></li>').join('') + '</ul>' : '') + '<a class="btn" href="#/">Aujourd’hui</a>';
    shell(); window.scrollTo(0, 0);
  };

  /* ---------- Suis-je prêt ? ---------- */
  V.pret = function () {
    const r = CC.readiness();
    return '<header><h1>Suis-je prêt ?</h1><p class="lead">' + (r.ok ? 'Tous les critères sont remplis. Tu peux payer un premier challenge, avec un montant que tu acceptes de perdre.' : 'Tant qu’un critère manque, garde ton argent. Un challenge payé trop tôt est presque toujours un challenge perdu.') + '</p>' + darija(CC.plan.readyDarija) + '</header>' +
      '<div class="bigline"><b>' + CC.num(r.score) + '</b><span>sur 100</span></div>' + bar(r.score / 100, 'Préparation') +
      '<ul class="crit">' + r.list.map((c) => '<li>' + tick(c.ok) + '<div><a href="' + c.go + '">' + c.label + '</a>' + bar(c.p, c.label) + '</div><span>' + c.now + '</span></li>').join('') + '</ul>' +
      '<section class="card"><h2>Et en plus, réponds honnêtement</h2><ul class="exit">' + CC.plan.honest.map((h) => { const ok = !!CC.state.manual[h.id]; return '<li><button class="tickbtn" data-act="manual" data-id="' + h.id + '" aria-pressed="' + ok + '" aria-label="' + esc(h.label) + '">' + tick(ok) + '</button><span>' + h.label + '</span></li>'; }).join('') + '</ul></section>';
  };

  /* ---------- Événements ---------- */
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && !el.disabled && A[el.dataset.act]) { if (el.tagName !== 'INPUT' && el.tagName !== 'LABEL') e.preventDefault(); A[el.dataset.act](el, e); } });
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-submit]'); if (f) { e.preventDefault(); A[f.dataset.submit](f, e); } });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-chg]'); if (el) A[el.dataset.chg](el, e); });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-inp]'); if (el) A[el.dataset.inp](el, e); });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || ''), typing = /INPUT|SELECT|TEXTAREA/.test(tag);
    if (e.key === 'Escape') document.body.classList.remove('menu-open');
    if (typing) return;
    const gr = { 1: '.g0', 2: '.g1', 3: '.g2', 4: '.g3' }[e.key];
    if (gr && $(gr)) { e.preventDefault(); $(gr).click(); return; }
    if (e.key === ' ' && $('[data-act="flip"]') && tag !== 'BUTTON') { e.preventDefault(); $('[data-act="flip"]').click(); return; }
    if (CC.simKey && $('#sim')) CC.simKey(e);
  });
  window.addEventListener('hashchange', CC.render);
  window.addEventListener('storage', (e) => { if (e.key === 'cap-challenge-v1') { CC.store.load(); CC.refresh(); } });
  /* Typographie française : espace insécable avant ? ! : ; » % $ €, et après «. */
  const typo = (t) => { const p = t.parentNode; if (p && /^(TEXTAREA|SCRIPT|STYLE|OPTION)$/.test(p.nodeName)) return; const v = t.nodeValue.replace(/ (?=[?!;:»%$€](?:\s|$|[.,)]))/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0'); if (v !== t.nodeValue) t.nodeValue = v; };
  const walk = (n) => { if (n.nodeType === 3) return typo(n); if (n.nodeType !== 1) return; const w = document.createTreeWalker(n, 4); while (w.nextNode()) typo(w.currentNode); };
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(walk))).observe(document.body, { childList: true, subtree: true });
  CC.boot = function () { CC.store.load(); CC.theme(); CC.render(); };
})();
