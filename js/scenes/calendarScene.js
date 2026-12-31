(function (global) {
  'use strict';

  // Meses reales de 2026 (firstWd: 0 = Lunes ... 6 = Domingo)
  const MONTHS = [
    { name: 'ENERO', label: 'Enero', roman: 'I', num: '01', firstWd: 3, days: 31 },
    { name: 'FEBRERO', label: 'Febrero', roman: 'II', num: '02', firstWd: 6, days: 28 },
    { name: 'MARZO', label: 'Marzo', roman: 'III', num: '03', firstWd: 6, days: 31 },
    { name: 'ABRIL', label: 'Abril', roman: 'IV', num: '04', firstWd: 2, days: 30 },
    { name: 'MAYO', label: 'Mayo', roman: 'V', num: '05', firstWd: 4, days: 31 },
    { name: 'JUNIO', label: 'Junio', roman: 'VI', num: '06', firstWd: 0, days: 30 },
    { name: 'JULIO', label: 'Julio', roman: 'VII', num: '07', firstWd: 2, days: 31 },
    { name: 'AGOSTO', label: 'Agosto', roman: 'VIII', num: '08', firstWd: 5, days: 31 },
    { name: 'SEPTIEMBRE', label: 'Septiembre', roman: 'IX', num: '09', firstWd: 1, days: 30 },
    { name: 'OCTUBRE', label: 'Octubre', roman: 'X', num: '10', firstWd: 3, days: 31 },
    { name: 'NOVIEMBRE', label: 'Noviembre', roman: 'XI', num: '11', firstWd: 6, days: 30 },
  ];

  // Cadencia secuencial suave y natural entre hojas consecutivas (ms)
  const STEP_CADENCE_MS = [290, 240, 205, 190, 190, 205, 250, 365, 620, 1130];
  const SHEET_FALL_DURATION = 1120;

  // Curvas continuas C2 (cero saltos de velocidad o aceleración)
  function smootherstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function buildMonthGrid(gridEl, firstWd, totalDays, markDay = null) {
    if (!gridEl) return;
    gridEl.innerHTML = '';

    for (let i = 0; i < firstWd; i++) {
      const empty = document.createElement('span');
      empty.className = 'cal-day cal-day--empty';
      gridEl.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
      const cell = document.createElement('span');
      cell.className = day === markDay ? 'cal-day cal-day--31' : 'cal-day';
      cell.textContent = String(day);

      if (day === markDay) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'cal-heart-svg');
        svg.setAttribute('viewBox', '0 0 44 44');
        svg.setAttribute('aria-hidden', 'true');

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', 'cal-heart-path');
        path.setAttribute(
          'd',
          'M26 40 C17 34 2 22 4 13 C6 3 18 4 22 13 C27 1 42 6 39 17 Q37 26 20 39 L22 36'
        );
        path.setAttribute('pathLength', '100');
        svg.appendChild(path);
        cell.appendChild(svg);
      }

      gridEl.appendChild(cell);
    }
  }

  /**
   * Movimiento continuo y sedoso de papel: levantamiento, desprendimiento y planeo en el aire.
   */
  function applySheetPhysics(item, p) {
    const { el, dir, flutterFreq, driftRange } = item;

    if (p <= 0) return;

    if (p >= 1) {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
      return;
    }

    // Tres envolventes superpuestas con continuidad C2 para transición imperceptible
    const lift = smootherstep(0.0, 0.38, p);
    const release = smootherstep(0.20, 0.56, p);
    const fallRaw = smootherstep(0.28, 1.0, p);
    const fall = Math.pow(fallRaw, 1.25);

    const airEnvelope = Math.sin(fallRaw * Math.PI * 0.9);
    const flutter = Math.sin(fallRaw * Math.PI * flutterFreq) * airEnvelope;
    const flutterCos = Math.cos(fallRaw * Math.PI * flutterFreq) * airEnvelope;

    const x = dir * (lift * 4 + release * 18 + fall * driftRange) + flutter * 15 * dir;
    const y = -lift * 7 + release * 62 + fall * 405 + flutterCos * 9;
    // La esquina libre se dobla al levantarse y se relaja al caer.
    const curl = smootherstep(0, .28, p) * (1 - smootherstep(.32, .85, p));
    el.style.setProperty('--corner', (curl * (64 + 12 * flutter)) + 'px');
    const z = lift * 26 + release * 34 - fall * 42;

    const rx = lift * 32 + release * 12 - fall * 22 + flutterCos * 13;
    const ry = dir * (-lift * 5 - release * 10 + flutter * 12);
    const rz = dir * (-lift * 2.5 - release * 7.5 - fall * 19 + flutter * 5);
    const scale = 1 + lift * 0.012 - fall * 0.12;

    const foldOpacity = 0.75 * Math.sin(Math.min(1, p * 1.12) * Math.PI * 0.82);
    const shadeOpacity = Math.min(1, curl * 5);
    const perfOpacity = 0.72 * (1 - 0.65 * release);

    const shadowAlpha = Math.max(0.02, 0.16 + 0.13 * lift - 0.30 * smootherstep(0.42, 1.0, p));
    const shadowBlur = 14 + lift * 16 + fall * 24;
    const shadowY = 6 + lift * 16 + fall * 36;
    const shadowX = -dir * (3 + fall * 20);

    const opacity = 1 - smootherstep(0.76, 1.0, p);

    el.style.opacity = opacity.toFixed(3);
    el.style.transform =
      `perspective(1050px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) ` +
      `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    el.style.boxShadow =
      `${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px rgba(68, 26, 38, ${shadowAlpha.toFixed(3)})`;
    el.style.setProperty('--fold-opacity', foldOpacity.toFixed(3));
    el.style.setProperty('--shade-opacity', shadeOpacity.toFixed(3));
    el.style.setProperty('--perf-opacity', perfOpacity.toFixed(3));
    el.style.setProperty('--curl-angle', `${dir > 0 ? 128 : 232}deg`);
  }

  function createCalendarScene(element) {
    const host = element.querySelector('#calPagesHost');
    const decemberSheet = element.querySelector('#calDecember');
    const decGrid = element.querySelector('#calDecGrid');
    const thicknessEl = element.querySelector('.cal-stack-thickness');

    // Diciembre 2026: empieza en martes (1) y tiene 31 días, marcado el 31
    buildMonthGrid(decGrid, 1, 31, 31);

    const board = element.querySelector('.cal-board');
    let monthItems = [];
    function paperAudio(scope) {
      const Audio = global.AudioContext || global.webkitAudioContext;
      if (!Audio) return () => {};
      let audio;
      try { audio = new Audio(); } catch { return () => {}; }
      const resume = () => {
        if (audio.state === 'suspended') audio.resume().catch(() => {});
      };
      for (const event of ['pointerdown','keydown','touchend']) scope.on(element,event,resume);
      scope.addCleanup(() => audio.close().catch(() => {}));
      const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .42), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i=0; i<samples.length; i++) {
        const t=i/audio.sampleRate;
        samples[i]=(Math.random()*2-1)*.055*Math.exp(-(((t-.16)/.09)**2));
      }
      const notes = [523,659,784,880,784,659,587,659,784,659,523];
      return index => {
        if (audio.state !== 'running') return;
        const paper = audio.createBufferSource();
        paper.buffer = noise;
        paper.playbackRate.value=.91+Math.random()*.16;
        const filter = audio.createBiquadFilter();
        filter.frequency.value = 810 + Math.random()*225;
        paper.connect(filter).connect(audio.destination);
        paper.start();
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        const t = audio.currentTime;
        tone.frequency.value = notes[index];
        volume.gain.setValueAtTime(0,t);
        volume.gain.linearRampToValueAtTime(.019,t+.05);
        volume.gain.exponentialRampToValueAtTime(.0001,t+.82);
        tone.connect(volume).connect(audio.destination);
        tone.start(t);
        tone.stop(t+.85);
      };
    }

    function mountFreshMonths() {
      monthItems.forEach((item) => item.el.remove());
      monthItems = [];

      let cumulativeDelay = 0;

      MONTHS.forEach((m, index) => {
        const sheet = document.createElement('article');
        sheet.className = 'cal-sheet cal-sheet--month';
        sheet.style.zIndex = String(MONTHS.length - index + 2);
        sheet.innerHTML = `
          <div class="cal-perforation" aria-hidden="true"></div>
          <header class="cal-sheet-head">
            <span class="cal-year-tag">${m.roman}</span>
            <span class="cal-month-banner">${m.name}</span>
            <span class="cal-year-tag">2026</span>
          </header>
          <div class="cal-month-body">
            <div class="cal-weekdays" aria-hidden="true">
              <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
            </div>
            <div class="cal-grid"></div>
          </div>
          <footer class="cal-sheet-foot">
            <span class="cal-featured-day">${m.num}</span>
            <span class="cal-featured-label">${m.label} · 2026</span>
          </footer>
        `;

        const gridEl = sheet.querySelector('.cal-grid');
        buildMonthGrid(gridEl, m.firstWd, m.days);
        host.appendChild(sheet);

        const dir = index % 2 === 0 ? -1 : 1;
        if (dir < 0) sheet.classList.add('cal-left');
        monthItems.push({
          el: sheet,
          startDelay: cumulativeDelay,
          dir,
          flutterFreq: 1.35 + (index % 3) * 0.2,
          driftRange: 102 + (index % 4) * 12,
          thicknessUpdated: false,
          done: false,
        });

        if (index < STEP_CADENCE_MS.length) {
          cumulativeDelay += STEP_CADENCE_MS[index];
        }
      });
    }

    return {
      element,
      assets: [],

      enter(ctx) {
        const music = document.getElementById('pasilyo');
        const woman = document.getElementById('woman');
        woman.pause();
        woman.currentTime = 0;
        music.pause();
        music.currentTime = 0;
        board.getAnimations().forEach(a => a.cancel());
        decemberSheet.classList.remove('marked');
        if (thicknessEl) thicknessEl.style.transform = 'scaleY(1)';
        mountFreshMonths();

        if (ctx.reducedMotion) {
          monthItems.forEach((item) => item.el.remove());
          monthItems = [];
          decemberSheet.classList.add('marked');
          ctx.scope.setTimeout(() => ctx.next(), 2000);
          return;
        }

        const rustle = paperAudio(ctx.scope);
        const STILL_MS = 820;
        const lastStart = monthItems[monthItems.length - 1].startDelay;
        const totalSequenceMs = lastStart + SHEET_FALL_DURATION;

        ctx.scope.setTimeout(() => {
          const seqStartTime = performance.now();
          let heartTriggered = false;

          const step = (now) => {
            const elapsed = now - seqStartTime;

            monthItems.forEach((item, idx) => {
              if (item.done) return;
              const localElapsed = elapsed - item.startDelay;
              if (localElapsed <= 0) return;

              if (!item.thicknessUpdated && thicknessEl) {
                if (localElapsed < 120) rustle(idx);
                item.thicknessUpdated = true;
                const remainRatio = Math.max(0.25, 1 - ((idx + 1) / MONTHS.length) * 0.72);
                thicknessEl.style.transform = `scaleY(${remainRatio.toFixed(2)})`;
              }

              const p = Math.min(1, localElapsed / (SHEET_FALL_DURATION * (idx === 10 ? 1 : .82)));
              applySheetPhysics(item, p);
              if (p >= 1) item.done = true;
            });

            if (!heartTriggered && elapsed >= lastStart + 1080) {
              heartTriggered = true;
              const day = decGrid.querySelector('.cal-day--31').getBoundingClientRect();
              const rect = board.getBoundingClientRect();
              const dx = rect.left + rect.width/2 - day.left - day.width/2;
              const dy = rect.top + rect.height/2 - day.top - day.height/2;
              board.animate([{transform:'none'}, {
                transform: `scale(2.55) translate(${dx}px,${dy}px)`
              }], {duration: 2540, easing:'cubic-bezier(.4,0,.18,1)', fill:'forwards'});
              ctx.scope.setTimeout(() => ctx.next(), 3290);
              decemberSheet.classList.add('marked');
            }

            if (elapsed < totalSequenceMs) {
              ctx.scope.requestAnimationFrame(step);
            }
          };

          ctx.scope.requestAnimationFrame(step);

        }, STILL_MS);
      },

      exit() {
        monthItems.forEach((item) => item.el.remove());
        monthItems = [];
      },
    };
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.scenes = global.MaytheApp.scenes || {};
  global.MaytheApp.scenes.createCalendarScene = createCalendarScene;
})(window);
