(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // Kamera di layar pertama: geser HP sampai garisnya kuning, lalu rekam.
  const cam = $('#cam'), frame = $('#frame'), cue = $('#cue'), move = $('#move'), rec = $('#rec'), take = $('#take'), hold = $('#hold');
  const name = (k, i) => `assets/cam/${k}${String(i).padStart(2, '0')}.webp`, cache = [];
  let timer, touched = false, rolling = false;
  const load = () => { for (let i = 0; i < 30; i++) cache.push(Object.assign(new Image(), { src: name('m', i) })); for (let i = 0; i < 24; i++) cache.push(Object.assign(new Image(), { src: name('p', i) })); return Promise.all(cache.map(c => c.decode().catch(() => {}))); };
  const say = t => { if (cue.textContent !== t) cue.textContent = t; };
  const show = i => {
    move.value = i; frame.src = name('m', i);
    const fit = i >= 27;
    cam.dataset.state = fit ? 'fit' : 'find';
    say(fit ? 'Framing matches the storyboard' : i < 12 ? 'Raise the phone, look down' : 'Move closer to the product');
  };
  const reset = () => { rolling = false; take.textContent = 'Take 1 of 3'; hold.innerHTML = 'Record<br>at least 6 s'; };
  const record = done => {
    clearInterval(timer); reset(); show(29); rolling = true; cam.dataset.state = 'rec';
    let i = 0;
    timer = setInterval(() => {
      frame.src = name('p', Math.min(i, 23));
      const s = Math.min(6, Math.floor(i / 7));
      take.textContent = `0:0${s}`; hold.innerHTML = `Clean<br>${s} of 6 s`;
      if (++i > 46) { clearInterval(timer); rolling = false; done(); }
    }, 1000 / 12);
  };
  const auto = () => {
    if (touched) return;
    reset(); let i = 0; show(0);
    setTimeout(() => {
      if (touched) return;
      timer = setInterval(() => { if (++i > 29) { clearInterval(timer); setTimeout(() => touched || record(() => setTimeout(auto, 1600)), 1100); } else show(i); }, 105);
    }, 900);
  };
  const take0 = () => { touched = true; clearInterval(timer); if (rolling || cam.dataset.state === 'rec') reset(); };
  move.addEventListener('input', () => { take0(); show(+move.value); });
  rec.addEventListener('click', () => {
    take0();
    if (+move.value < 27) { say('Not there yet: move the phone'); return; }
    record(() => { cam.dataset.state = 'fit'; say('Take 1 is long enough'); });
  });
  load().then(() => { if (!calm) auto(); });

  // Layar aplikasi: di layar lebar pindah ke panggung yang diam, di HP tetap di bawah langkahnya.
  const steps = $$('.step'), stage = $('#stage'), figs = steps.map(s => s.querySelector('.scr')), wide = matchMedia('(min-width: 1001px)');
  const place = () => figs.forEach((f, i) => (wide.matches ? stage : steps[i]).append(f));
  const pick = () => {
    const mid = innerHeight / 2; let best = 0, d = 1e9;
    steps.forEach((s, i) => { const b = s.getBoundingClientRect(), x = Math.abs((b.top + b.bottom) / 2 - mid); if (x < d) { d = x; best = i; } });
    steps.forEach((s, i) => { s.classList.toggle('on', i === best); figs[i].classList.toggle('on', i === best); });
  };
  place(); pick(); wide.addEventListener('change', () => { place(); pick(); });
  let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; pick(); }); }, { passive: true });

  // Jawaban dari ShotAlternative.suggestions di ProblemSheet.swift.
  const data = {
    space: [['Use the 0.5× lens', 'Same framing from closer.', 'Lines bend near the edges. Keep faces and the product in the middle.'], ['Frame one size tighter', 'Medium close-up instead of medium.', 'Shows less of the place around them.'], ['Shoot corner to corner', 'Stand in a corner and shoot along the longest line of the room.', 'The background changes.']],
    light: [['Turn them to face a window', 'Move the subject so the light falls on the front.', 'The background changes.'], ['Drop slow motion', 'Slow motion needs much more light.', 'Normal speed. The editor can still slow it a little.'], ['Use the 1× lens and step closer', 'The main lens gathers the most light.', 'The background looks less compressed.']],
    gear: [['Hold still', 'A still frame; the cut does the movement.', 'No camera movement in this shot.'], ['Handheld, braced', 'Elbows in, lean on a wall or table, move slower.', 'A little shake.'], ['2× lens and step closer', 'Long lenses shake more without support.', 'The background looks less compressed.']],
    talent: [['Only the key moment', 'Record just the part that matters; skip the run-up.', 'Less footage for the edit.'], ['Say it in their own words', 'Keep the meaning of the line, not the exact wording.', 'The line won’t match the script word for word.'], ['Hands-only insert', 'Show the action with hands; no face needed.', 'Their face isn’t in this shot.']]
  };
  $('#picks').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#picks button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#answers').innerHTML = data[b.dataset.k].map(([t, d, c]) => `<article><h3>${t}</h3><p>${d}</p><p><b>Trade-off</b> ${c}</p></article>`).join('');
  });

  const groups = ['.hero-text>*', '.demo>*', '.how-head>*', '.alone-head>*', '.trio figure', '.ask>*', '.tech-head>*', '.rail figure', '.film>*', '.end-grid>div>*,.end img'];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  groups.forEach(g => $$(g).forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--i', Math.min(i, 5)); io.observe(el); }));
})();
