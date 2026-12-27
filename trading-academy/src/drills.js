/* Exercices générés à l'infini : chaque question est nouvelle, la correction est immédiate. */
(function (g) {
  const CC = (g.CC = g.CC || {});
  const M = CC.maths, K = CC.market;
  const D = (CC.drills = { list: [], by: {} });
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const n = CC.num, $ = CC.money;
  const add = (d) => { D.list.push(d); D.by[d.id] = d; };
  const num = (q, ans, tol, unit, why, extra) => Object.assign({ type: 'num', q, ans, tol, unit, why }, extra);
  const mcq = (q, o, a, why, extra) => Object.assign({ type: 'mcq', q, o, a, why }, extra);

  add({
    id: 'taille', core: true, title: 'Calculer la taille de position', lesson: 'r1',
    desc: 'Le calcul que tu feras avant chaque trade. Il doit devenir automatique.',
    gen(r) {
      const acc = pick(r, [5000, 10000, 25000, 50000]), pc = pick(r, [0.25, 0.5, 1]), risk = (acc * pc) / 100;
      const id = pick(r, ['EURUSD', 'GBPUSD', 'XAUUSD', 'MES', 'MNQ']), I = M.instruments[id];
      let stop;
      if (I.kind === 'forex') stop = pick(r, [8, 10, 12, 15, 20, 25, 30, 40]);
      else if (id === 'XAUUSD') stop = pick(r, [4, 5, 6, 8, 10, 12]);
      else if (id === 'MES') stop = pick(r, [5, 6, 8, 10]);
      else stop = pick(r, [15, 20, 25, 30, 40]);
      const s = M.positionSize({ risk, stop, value: I.value, step: I.step });
      if (s.size <= 0) return this.gen(r);
      const u = I.unitName === '$' ? '$ de mouvement' : I.unitName + 's';
      return num('Compte de <b>' + $(acc) + '</b>, risque de <b>' + n(pc, 2) + ' %</b>, stop à <b>' + stop + ' ' + u + '</b> sur <b>' + I.name + '</b>. Combien de ' + I.sizeName + 's ?',
        s.size, I.step / 2 + 1e-9, I.sizeName + 's',
        'Risque = ' + $(acc) + ' × ' + n(pc, 2) + ' % = <b>' + $(risk, 2) + '</b>. Perte pour 1 ' + I.sizeName + ' = ' + stop + ' × ' + I.value + ' $ = ' + $(stop * I.value) + '. Taille = ' + n(risk, 2) + ' ÷ ' + n(stop * I.value) + ' = ' + n(s.raw, 3) + ', arrondi vers le bas : <b>' + n(s.size, I.step < 1 ? 2 : 0) + '</b>. On n’arrondit jamais vers le haut.',
        { hint: I.name + ' : 1 ' + I.unitName + ' = ' + I.value + ' $ pour 1 ' + I.sizeName });
    },
  });

  add({
    id: 'regles', core: true, title: 'Ai-je encore le droit de trader ?', lesson: 'f1',
    desc: 'Tu calcules ce qu’il te reste avant de toucher une limite. L’erreur la plus chère se joue ici.',
    gen(r) {
      const acc = pick(r, [10000, 25000, 50000, 100000]), kind = pick(r, ['jour', 'jour', 'total', 'trail', 'droit']);
      if (kind === 'trail') {
        const a = 50000, dd = pick(r, [2000, 2500]), top = a + int(r, 2, 9) * 200, floor = Math.min(top - dd, a);
        return num('Compte futures de ' + $(a) + ', plancher suiveur de ' + $(dd) + ' en fin de journée, qui s’arrête de monter à ' + $(a) + '. Ton meilleur solde de clôture est ' + $(top) + '. À quel solde le compte est-il perdu ?', floor, 0.5, '$',
          'Plancher = meilleur solde de clôture − drawdown = ' + n(top) + ' − ' + n(dd) + ' = <b>' + $(top - dd) + '</b>' + (top - dd > a ? ', mais il ne dépasse pas ' + $(a) : '') + '. Tes gains font monter le plancher : ce n’est pas une perte fixe depuis ' + $(a) + '.');
      }
      const st = acc + int(r, -4, 5) * acc * 0.005, lim = acc * 0.05;
      if (kind === 'jour') {
        const now = st - int(r, 2, 8) * acc * 0.005;
        const left = now - (st - lim);
        return num('Compte de ' + $(acc) + ', perte du jour maximale : 5 % du solde initial. Solde au début du jour : ' + $(st) + '. Equity maintenant : ' + $(now) + '. Combien peux-tu encore perdre aujourd’hui avant la limite journalière ?', left, 0.5, '$',
          'Plancher du jour = ' + n(st) + ' − ' + n(lim) + ' = ' + $(st - lim) + '. Il te reste ' + n(now) + ' − ' + n(st - lim) + ' = <b>' + $(left) + '</b>. Les positions ouvertes comptent aussi.');
      }
      if (kind === 'total') {
        const now = acc - int(r, 1, 17) * acc * 0.005, left = now - acc * 0.9;
        return num('Compte de ' + $(acc) + ', perte totale maximale fixe de 10 %. Equity : ' + $(now) + '. Combien reste-t-il avant de perdre le compte ?', left, 0.5, '$', 'Plancher fixe = ' + $(acc * 0.9) + '. Reste = ' + n(now) + ' − ' + n(acc * 0.9) + ' = <b>' + $(left) + '</b>.');
      }
      const lost = int(r, 4, 9) * acc * 0.005, risk = pick(r, [0.005, 0.01, 0.015]) * acc, left = lim - lost, ok = left > risk;
      return mcq('Compte de ' + $(acc) + ', perte du jour maximale ' + $(lim) + '. Tu as déjà perdu ' + $(lost) + ' aujourd’hui. Nouveau trade avec ' + $(risk) + ' de risque : que dit la règle ?', ['Le stop reste au-dessus de la limite', 'Ce trade peut casser le compte'], ok ? 0 : 1,
        'Il reste ' + $(left) + '. Un stop à ' + $(risk) + (ok ? ' tient dans cette marge. Mais après une telle journée, ton plan devrait déjà t’avoir arrêté.' : ' atteint ou dépasse la limite, sans même compter le slippage. On ne prend pas ce trade.'));
    },
  });

  add({
    id: 'rr', core: true, title: 'Compter en R', lesson: 'r2',
    desc: 'R, espérance et seuil de rentabilité : le langage de tous les traders sérieux.',
    gen(r) {
      const k = int(r, 0, 3);
      if (k === 0) {
        const long = r() < 0.5, stop = pick(r, [10, 15, 20, 25]), mult = pick(r, [1.5, 2, 2.5, 3]), e = 1.08 + int(r, 0, 400) / 10000, sg = long ? 1 : -1;
        const sl = e - sg * stop * 0.0001, tp = e + sg * stop * mult * 0.0001;
        return num((long ? 'Achat' : 'Vente') + ' EURUSD à ' + n(e, 4) + ', stop ' + n(sl, 4) + ', objectif ' + n(tp, 4) + '. Quel est le ratio gain / risque (en R) ?', mult, 0.051, 'R', 'Risque = ' + stop + ' pips. Gain visé = ' + n(stop * mult, 1) + ' pips. ' + n(stop * mult, 1) + ' ÷ ' + stop + ' = <b>' + n(mult, 1) + 'R</b>.');
      }
      if (k === 1) {
        const p = pick(r, [30, 35, 40, 45, 50, 55, 60]), rr = pick(r, [1, 1.5, 2, 3]), e = M.expectancy(p / 100, rr);
        return num('Tu gagnes ' + p + ' % du temps, chaque gain vaut ' + n(rr, 1) + 'R, chaque perte 1R. Quelle est ton espérance par trade ?', Math.round(e * 100) / 100, 0.011, 'R', n(p / 100, 2) + ' × ' + n(rr, 1) + ' − ' + n(1 - p / 100, 2) + ' × 1 = <b>' + CC.signR(e) + '</b>. ' + (e > 0 ? 'Positif avant les coûts : à confirmer sur beaucoup de trades.' : e < 0 ? 'Négatif : plus tu trades, plus tu perds.' : 'Zéro : après les coûts, tu perds.'));
      }
      if (k === 2) {
        const rr = pick(r, [1, 1.5, 2, 3, 4]);
        return num('Avec un gain moyen de ' + n(rr, 1) + 'R pour 1R risqué, quel taux de réussite minimum pour ne pas perdre (sans les coûts) ?', Math.round(1000 / (1 + rr)) / 10, 0.6, '%', '1 ÷ (1 + ' + n(rr, 1) + ') = <b>' + n(100 / (1 + rr), 1) + ' %</b>.');
      }
      const dd = pick(r, [5, 10, 20, 25, 50]);
      return num('Ton compte a perdu ' + dd + ' %. Quel gain faut-il pour revenir au départ ?', Math.round(M.recovery(dd / 100) * 1000) / 10, 0.6, '%', n(dd / 100, 2) + ' ÷ (1 − ' + n(dd / 100, 2) + ') = <b>' + n(M.recovery(dd / 100) * 100, 1) + ' %</b>. Plus la perte est grande, plus la remontée est dure.');
    },
  });

  add({
    id: 'ordres', core: true, title: 'Choisir le bon ordre', lesson: 'b4',
    desc: 'Limit, stop ou marché : se tromper de type d’ordre, c’est entrer au mauvais prix.',
    gen(r) {
      const px = 1.1 + int(r, 0, 300) / 10000, d = int(r, 15, 50) / 10000, k = int(r, 0, 5);
      const O = ['Buy limit', 'Buy stop', 'Sell limit', 'Sell stop'];
      const up = n(px + d, 4), dn = n(px - d, 4), p0 = 'EURUSD cote ' + n(px, 4) + '. ';
      const T = [
        [p0 + 'Tu veux acheter seulement si le prix redescend à ' + dn + '.', 0, 'Acheter plus bas que le prix actuel = <b>buy limit</b>.'],
        [p0 + 'Tu veux acheter seulement si le prix casse ' + up + ' vers le haut.', 1, 'Acheter plus haut que le prix actuel, sur cassure = <b>buy stop</b>.'],
        [p0 + 'Tu veux vendre si le prix remonte à ' + up + '.', 2, 'Vendre plus haut que le prix actuel = <b>sell limit</b>.'],
        [p0 + 'Tu veux vendre seulement si le prix casse ' + dn + ' vers le bas.', 3, 'Vendre plus bas que le prix actuel, sur cassure = <b>sell stop</b>.'],
        [p0 + 'Tu es déjà acheteur. Quel ordre coupe ta perte si le prix tombe à ' + dn + ' ?', 3, 'Le stop-loss d’un achat est un ordre de vente sous le prix : un <b>sell stop</b>.'],
        [p0 + 'Tu es déjà vendeur. Quel ordre prend ton gain si le prix tombe à ' + dn + ' ?', 0, 'Le take-profit d’une vente est un achat sous le prix : un <b>buy limit</b>.'],
      ][k];
      return mcq(T[0], O, T[1], T[2], { fixed: true });
    },
  });

  const chart = (cs, x) => Object.assign({ candles: cs, digits: 4, h: 270, noread: true }, x);
  const legs = (r, kind, tight) => {
    const u = 0.001, L = [];
    let p = 1.1;
    if (kind === 'range') { for (let i = 0; i < 6; i++) { p = 1.1 + (i % 2 ? -1 : 1) * u * (3.6 + r() * 0.9); L.push([int(r, 7, 11), p]); } return L; }
    const s = kind === 'up' ? 1 : -1, k = tight || 1;
    for (let i = 0; i < 3; i++) { p += s * u * (6.5 + r() * 3) * k; L.push([int(r, 9, 13), p]); p -= s * u * (2.6 + r() * 1.6) * k; L.push([int(r, 5, 8), p]); }
    p += s * u * 4 * k; L.push([int(r, 4, 7), p]);
    return L;
  };

  add({
    id: 'structure', core: true, title: 'Lire la structure', lesson: 'g1',
    desc: 'Tendance haussière, baissière ou range ? L’œil s’entraîne par la répétition.',
    gen(r) {
      const k = pick(r, ['up', 'down', 'range']), cs = K.path(1.1, legs(r, k), 0.00085, int(r, 1, 1e9));
      const sw = K.swings(cs, 4);
      const why = { up: 'Les creux montent et les sommets montent : <b>tendance haussière</b>.', down: 'Les sommets baissent et les creux baissent : <b>tendance baissière</b>.', range: 'Les sommets et les creux restent au même niveau : <b>range</b>.' }[k];
      return mcq('Quelle est la structure de ce marché ?', ['Tendance haussière', 'Tendance baissière', 'Range'], ['up', 'down', 'range'].indexOf(k), why,
        { fixed: true, chart: chart(cs), after: chart(cs, { marks: sw.map((s) => ({ i: s.i, p: s.p, pos: s.t === 'H' ? 'above' : 'below', dot: true })) }) });
    },
  });

  add({
    id: 'cassure', core: true, title: 'Vraie ou fausse cassure', lesson: 'g3',
    desc: 'Clôture au-delà du niveau, ou simple mèche ? Tu regardes la clôture, pas l’émotion.',
    gen(r) {
      const up = r() < 0.5, real = r() < 0.5, u = 0.001, s = up ? 1 : -1, lvl = 1.1 + s * 4 * u;
      const pre = K.path(1.1, [[9, lvl - s * 0.3 * u], [8, 1.1 - s * 1.5 * u], [9, lvl - s * 0.4 * u], [7, 1.1 - s * 0.5 * u], [6, lvl - s * 0.5 * u]], 0.0006, int(r, 1, 1e9));
      pre.forEach((c) => { const f = s > 0 ? Math.min : Math.max; for (const q of ['o', 'h', 'l', 'c']) c[q] = f(c[q], lvl); });
      const o = pre[pre.length - 1].c, big = (2 + r()) * u;
      const end = real ? lvl + s * big : lvl - s * (0.5 + r() * 0.6) * u, tip = real ? end + s * 0.3 * u : lvl + s * big;
      const last = up ? { o, c: end, h: Math.max(tip, o, end), l: Math.min(o, end) - 0.2 * u } : { o, c: end, l: Math.min(tip, o, end), h: Math.max(o, end) + 0.2 * u };
      const cs = pre.concat([last]), ln = [{ p: lvl, label: up ? 'Résistance' : 'Support', side: 'left' }];
      return mcq('La dernière bougie vient de clôturer. Que montre-t-elle ?', ['Cassure confirmée par la clôture', 'Fausse cassure (mèche)'], real ? 0 : 1,
        real ? 'La bougie <b>clôture au-delà</b> du niveau, avec un vrai corps. C’est une cassure, qui peut encore échouer ensuite : attends ta règle d’entrée.' : 'Le prix a dépassé le niveau mais la bougie <b>clôture de l’autre côté</b>. Ceux qui ont acheté ou vendu pendant la mèche sont piégés.',
        { fixed: true, chart: chart(cs, { lines: ln, room: 2 }), after: chart(cs, { lines: ln, room: 2, marks: [{ i: cs.length - 1, text: 'clôture', pos: up ? 'above' : 'below' }] }) });
    },
  });

  add({
    id: 'pullback', core: true, title: 'Trade valide ou à éviter ?', lesson: 's2',
    desc: 'Tendance claire + repli + bougie de reprise : tu vérifies les trois conditions.',
    gen(r) {
      const up = r() < 0.5, s = up ? 1 : -1, u = 0.001, k = pick(r, ['ok', 'ok', 'range', 'casse', 'loin']);
      let cs, a, why;
      const tail = (p, dir, z) => ({ o: p, c: p + dir * z * u, h: p + (dir > 0 ? z + 0.25 : 0.3) * u, l: p - (dir > 0 ? 0.3 : z + 0.25) * u });
      if (k === 'range') { cs = K.path(1.1, legs(r, 'range'), 0.0008, int(r, 1, 1e9)); a = 1; why = 'Pas de tendance : sommets et creux au même niveau. Le setup de repli <b>exige une tendance</b>.'; }
      else {
        const L = []; let p = 1.1;
        for (let i = 0; i < 2; i++) { p += s * u * (7.5 + r() * 2); L.push([int(r, 10, 13), p]); p -= s * u * (2.8 + r()); L.push([int(r, 6, 8), p]); }
        const low = p; p += s * u * 8; L.push([12, p]);
        if (k === 'ok') { p -= s * u * (3.2 + r()); L.push([7, p]); }
        if (k === 'casse') { p = low - s * u * 2.2; L.push([9, p]); }
        if (k === 'loin') { p += s * u * 3; L.push([4, p]); }
        cs = K.path(1.1, L, 0.0007, int(r, 1, 1e9));
        cs.push(tail(cs[cs.length - 1].c, s, 1.3));
        a = k === 'ok' ? 0 : 1;
        why = k === 'ok' ? 'Tendance claire, repli qui garde le dernier creux (ou sommet), puis bougie de reprise dans le sens de la tendance : <b>les trois conditions sont là</b>. Ça ne garantit pas le gain, ça autorise le trade.'
          : k === 'casse' ? 'Le repli a <b>cassé le dernier creux ou sommet</b> de la tendance. La structure n’est plus intacte : le setup est annulé.' : 'Il n’y a <b>pas eu de repli</b> : tu entrerais au plus loin, avec un stop très large. C’est du FOMO.';
      }
      return mcq('Setup « repli de tendance » : ce trade ' + (k === 'range' ? '' : up ? 'à l’achat ' : 'à la vente ') + 'respecte-t-il les règles ?', ['Oui, les conditions sont réunies', 'Non, on passe'], a, why, { fixed: true, chart: chart(cs, { room: 2 }), after: chart(cs, { room: 2, marks: K.swings(cs, 4).map((q) => ({ i: q.i, p: q.p, pos: q.t === 'H' ? 'above' : 'below', dot: true })) }) });
    },
  });

  add({
    id: 'bougies', core: false, title: 'Reconnaître les bougies', lesson: 'b6',
    desc: 'Une bougie seule ne suffit jamais. Mais il faut la lire en un coup d’œil.',
    gen(r) {
      const u = 0.001, T = ['Grande bougie haussière', 'Grande bougie baissière', 'Rejet du bas (marteau)', 'Rejet du haut (étoile)', 'Indécision (doji)', 'Bougie intérieure (inside bar)'];
      const k = int(r, 0, 5), dn = k === 2 || (k !== 3 && r() < 0.5), pre = K.path(1.1, [[9, 1.1 + (dn ? -5 : 5) * u]], 0.0005, int(r, 1, 1e9));
      const p = pre[pre.length - 1].c, f = () => (0.1 + r() * 0.15) * u;
      let c;
      if (k === 0) c = { o: p, c: p + 2.6 * u, h: p + 2.6 * u + f(), l: p - f() };
      if (k === 1) c = { o: p, c: p - 2.6 * u, l: p - 2.6 * u - f(), h: p + f() };
      if (k === 2) c = { o: p, c: p + 0.35 * u, l: p - 2.4 * u, h: p + 0.35 * u + f() };
      if (k === 3) c = { o: p, c: p - 0.35 * u, h: p + 2.4 * u, l: p - 0.35 * u - f() };
      if (k === 4) c = { o: p, c: p + 0.05 * u, h: p + 1.3 * u, l: p - 1.3 * u };
      if (k === 5) { const q = { o: p, c: p + (dn ? -2.4 : 2.4) * u, h: p + (dn ? 0.4 : 2.7) * u, l: p + (dn ? -2.7 : -0.4) * u }; pre.push(q); const m = (q.o + q.c) / 2; c = { o: m - 0.35 * u, c: m + 0.35 * u, h: m + 0.75 * u, l: m - 0.75 * u }; }
      const W = ['Corps grand, mèches courtes : les acheteurs ont dominé toute la période.', 'Corps grand, mèches courtes : les vendeurs ont dominé toute la période.', 'Longue mèche basse : les vendeurs ont poussé, les acheteurs ont tout repris.', 'Longue mèche haute : les acheteurs ont poussé, les vendeurs ont tout repris.', 'Ouverture et clôture presque égales : personne n’a gagné.', 'La bougie tient entièrement dans la précédente : le marché respire avant un mouvement.'];
      const cs = pre.concat([c]);
      return mcq('Quel est le nom de la <b>dernière</b> bougie ?', T, k, W[k], { fixed: true, chart: chart(cs, { room: 3, h: 230 }) });
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
