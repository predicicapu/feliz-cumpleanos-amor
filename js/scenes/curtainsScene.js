(function (global) {
  'use strict';

  function createCurtainsScene(element, content) {
  const kickerEl = element.querySelector('#curtainsKicker');
  const titleEl = element.querySelector('#curtainsTitle');
  const subtitleEl = element.querySelector('#curtainsSubtitle');
  const continueBtn = element.querySelector('#curtainsContinueBtn');
  const canvas = element.querySelector('#curtainCanvas');
  const balloonLeftEl = element.querySelector('#balloonLeft');
  const balloonRightEl = element.querySelector('#balloonRight');
  const stringLeftPath = element.querySelector('#stringPathLeft');
  const stringRightPath = element.querySelector('#stringPathRight');

  kickerEl.textContent = content.scene3.kicker;
  titleEl.textContent = content.scene3.title;
  subtitleEl.textContent = content.scene3.subtitle;
  continueBtn.textContent = content.scene3.buttonLabel;

  const ctx2d = canvas.getContext('2d');

  // Estado físico independiente para los dos globos "22"
  function createBalloonState() {
    return {
      rise: 0,
      impulseX: 0,
      impulseY: 0,
      impulseRot: 0,
      vx: 0,
      vy: 0,
      vRot: 0,
    };
  }

  function resizeCanvas() {
    const rect = element.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round(element.clientWidth || 440));
    const h = Math.max(480, Math.round(element.clientHeight || 956));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  /**
   * Dibuja una cortina de terciopelo mediante malla deformable (tiras verticales x filas horizontales).
   * Incluye recogimiento en la cintura, inercia en el borde inferior, pliegues con iluminación y sombra dinámica.
   */
  function drawVelvetCurtain(side, w, h, openness, inertiaLag, microSway, timeSec) {
    const isLeft = side === 'left';
    const baseHalfW = w * 0.535;
    const gatheredW = w * 0.114; // Queda recogida parcialmente en el extremo al abrirse

    // Progreso por altura: arriba desliza en el riel, al centro se recoge con abrazo, abajo arrastra por inercia
    function getSpanAtRow(rowNorm) {
      const topProgress = openness;
      const tieProgress = Math.min(1, openness * 1.12);
      const bottomProgress = Math.max(0, Math.min(1.06, openness - inertiaLag * 0.18));

      // Perfil vertical suave de recogimiento
      const tieHeight = 0.48;
      let localOpen;
      if (rowNorm < tieHeight) {
        const k = rowNorm / tieHeight;
        const smoothK = k * k * (3 - 2 * k);
        localOpen = topProgress + (tieProgress - topProgress) * smoothK;
      } else {
        const k = (rowNorm - tieHeight) / (1 - tieHeight);
        const smoothK = k * k * (3 - 2 * k);
        localOpen = tieProgress + (bottomProgress - tieProgress) * smoothK;
      }

      // Curva adicional tipo reloj de arena cuando está recogida
      const pinch = Math.sin(rowNorm * Math.PI) * openness * (w * 0.055);
      const swayOffset = Math.sin(timeSec * 1.5 + rowNorm * 2.2 + (isLeft ? 0 : 1.1)) * microSway * (10 + rowNorm * 16);

      const outerEdge = isLeft ? 0 : w;
      const innerSpan = baseHalfW - (baseHalfW - gatheredW) * localOpen - pinch + swayOffset;
      return { outerEdge, innerSpan: Math.max(w * 0.063, innerSpan) };
    }

    // Sombra dinámica proyectada por la cortina sobre el escenario
    ctx2d.save();
    const midSpan = getSpanAtRow(0.55).innerSpan;
    const shadowGrad = ctx2d.createLinearGradient(
      isLeft ? midSpan * 0.7 : w - midSpan * 0.7,
      0,
      isLeft ? midSpan + 48 : w - midSpan - 48,
      0
    );
    shadowGrad.addColorStop(0, 'rgba(60, 20, 32, 0.34)');
    shadowGrad.addColorStop(1, 'rgba(60, 20, 32, 0)');
    ctx2d.fillStyle = shadowGrad;
    ctx2d.fillRect(0, 0, w, h);
    ctx2d.restore();

    // Cada franja horizontal sigue la curva del recogido.
    const fabric = ctx2d.createLinearGradient(0,0,1,0);
    const colors = ['#602338','#8d3954','#c66c87','#ed9caf','#d78099','#a44a66','#73283f'];
    const folds = 6;
    for(let i=0;i<folds;i++) {
      colors.forEach((color,j)=>fabric.addColorStop((i+j/7)/folds,color));
    }
    fabric.addColorStop(1,'#572034');
    ctx2d.save();
    if (!isLeft) { ctx2d.translate(w,0); ctx2d.scale(-1,1); }
    const edge = new Path2D();
    for(let y=0;y<h;y+=2) {
      const v=y/h;
      const span=getSpanAtRow(v).innerSpan;
      ctx2d.save();
      ctx2d.scale(span,1);
      ctx2d.fillStyle=fabric;
      ctx2d.fillRect(0,y,1,2.1);
      ctx2d.restore();
      edge.lineTo(span-2,y);
    }
    edge.lineTo(0,h);edge.lineTo(0,0);
    ctx2d.strokeStyle='#ebbc8c';ctx2d.lineWidth=1.4;ctx2d.stroke(edge);
    ctx2d.clip(edge);
    const shade=ctx2d.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#42071d91');
    shade.addColorStop(.32,'#ffb6b81a');
    shade.addColorStop(.57,'#51072045');
    shade.addColorStop(1,'#30051c88');
    ctx2d.fillStyle=shade;
    ctx2d.fillRect(0,0,w,h);
    ctx2d.restore();

    // Borde dorado sutil / abrazo de cortina recogida
    if (openness > 0.35) {
      const tieY = h * 0.48;
      const tieSpan = getSpanAtRow(0.48).innerSpan;
      ctx2d.save();
      ctx2d.strokeStyle = `rgba(255, 232, 214, ${(openness - 0.35) * 0.9})`;
      ctx2d.lineWidth = 3;
      ctx2d.beginPath();
      if (isLeft) {
        ctx2d.moveTo(0, tieY - 8);
        ctx2d.quadraticCurveTo(tieSpan * 0.72, tieY + 12, tieSpan + 2, tieY - 3);
      } else {
        ctx2d.moveTo(w, tieY - 8);
        ctx2d.quadraticCurveTo(w - tieSpan * 0.72, tieY + 12, w - tieSpan - 2, tieY - 3);
      }
      ctx2d.stroke();
      ctx2d.restore();
    }
  }

  return {
    element,
    assets: [
      './assets/images/book-cover.webp',
      './assets/images/flower-sakura.webp',
      './assets/images/flower-lily.webp',
    ],

    enter(ctx) {
      let { w, h } = resizeCanvas();
      ctx.scope.on(window, 'resize', () => {
        const dims = resizeCanvas();
        w = dims.w;
        h = dims.h;
      });

      ctx.scope.on(continueBtn, 'click', () => ctx.next());

      const bLeft = createBalloonState();
      const bRight = createBalloonState();

      function nudgeBalloon(state, dir = 1) {
        state.vy -= 1.6;
        state.vx += dir * 1.4;
        state.vRot += dir * 2.6;
      }

      ctx.scope.on(balloonLeftEl, 'pointerdown', () => nudgeBalloon(bLeft, -1));
      ctx.scope.on(balloonRightEl, 'pointerdown', () => nudgeBalloon(bRight, 1));
      ctx.scope.on(balloonLeftEl, 'pointerenter', () => nudgeBalloon(bLeft, -0.5));
      ctx.scope.on(balloonRightEl, 'pointerenter', () => nudgeBalloon(bRight, 0.5));

      const pull = element.querySelector('.pull');
      const stage = element.querySelector('.stage-content');
      const rain = element.querySelector('.petal-rain');
      const song = document.getElementById('pasilyo');
      song.pause();
      song.volume = .55;
      stage.inert = true;
      pull.hidden = false;
      element.classList.remove('opened');
      continueBtn.disabled=true;
      let startMs, drag, progress = 0;
      function paint(open) {
        ctx2d.clearRect(0,0,w,h);
        for (const side of ['left','right']) drawVelvetCurtain(side,w,h,open,0,0,0);
      }
      paint(0);
      ctx.scope.on(window,'resize',()=>paint(startMs ? 1 : progress));
      function reveal() {
        if (startMs) return;
        startMs = performance.now();
        pull.hidden = true;
        stage.inert = false;
        element.classList.add('opened');
        ctx.scope.setTimeout(()=>continueBtn.disabled=false,ctx.reducedMotion?0:3700);
        song.play().catch(err => console.warn('No se pudo reproducir Pasilyo',err));
        if (ctx.reducedMotion) {
          paint(1);
          for(const el of [balloonLeftEl,balloonRightEl]) {
            el.style.opacity='1';el.style.transform='none';
          }
          return;
        }
        for(let i=0;i<58;i++){
          const bit=document.createElement('i');
          bit.className=['petal','foil','spark','foil'][i%4];
          bit.style.left=(Math.random()*98)+'%';
          bit.style.setProperty('--drift',(Math.random()*120-60)+'px');
          bit.style.animationDelay=(.55+Math.random()*2.4)+'s';
          bit.style.animationDuration=(3+Math.random()*3)+'s';
          if(i%4===0){
            const near=i%12===0;
            bit.style.width=bit.style.height=(near?90:30+Math.random()*29)+'px';
            bit.style.filter='blur('+(near?2.2:Math.random()*.65)+'px)';
            if(near)bit.style.animationDuration='3.6s';
          }
          rain.append(bit);
        }
        // Acorde de bienvenida al abrir el telón.
        try {
          const audio = new AudioContext();
          ctx.scope.addCleanup(()=>audio.close().catch(()=>{}));
          [523.25,659.25,784,1046.5].forEach((hz,i)=>{
            const t=audio.currentTime+i*.105;
            const bell=audio.createOscillator(),gain=audio.createGain();
            bell.frequency.value=hz;
            gain.gain.setValueAtTime(0,t);
            gain.gain.linearRampToValueAtTime(.035,t+.02);
            gain.gain.exponentialRampToValueAtTime(.0001,t+1.4);
            bell.connect(gain).connect(audio.destination);
            bell.start(t);bell.stop(t+1.42);
          });
        } catch {}
        ctx.scope.requestAnimationFrame(animate);
      }
      ctx.scope.on(pull,'click',reveal);
      ctx.scope.on(pull,'pointerdown',e=>{
        drag=e.clientX;
        pull.setPointerCapture(e.pointerId);
      });
      ctx.scope.on(pull,'pointermove',e=>{
        if(drag==null || startMs || ctx.reducedMotion)return;
        progress=Math.min(.65,Math.abs(e.clientX-drag)/w*1.6);
        paint(progress);
      });
      ctx.scope.on(pull,'pointerup',reveal);
      ctx.scope.on(pull,'pointercancel',()=>{drag=null;progress=0;if(!startMs)paint(0);});
      ctx.scope.addCleanup(()=>{rain.replaceChildren();});
      const OPEN_DURATION = 2560;
      const BALLOON_RISE_DELAY = 550;
      const BALLOON_RISE_DUR = 2700;

      const animate = (now) => {
        const elapsed = now - startMs;
        const timeSec = elapsed / 1000;

        // Progreso de cortinas con inercia y oscilación suave amortiguada al terminar
        const rawT = Math.min(1, elapsed / OPEN_DURATION);
        // Ease-out cúbico
        const baseOpen = 1 - (1-progress)*Math.pow(1-rawT,3);
        const postTime = Math.max(0, (elapsed - OPEN_DURATION) / 1000);
        const settleOsc = rawT >= 1 ? Math.sin(postTime * 3.4) * Math.exp(-postTime * 1.45) * 0.045 : 0;
        const ambientBreath = rawT >= 1 ? Math.sin(timeSec * 1.1) * 0.008 : 0;
        const openness = Math.max(0, Math.min(1.04, baseOpen + settleOsc + ambientBreath));

        // Inercia del borde inferior durante el movimiento
        const velocity = rawT < 1 ? 1.3 * Math.pow(1 - rawT, 2) : Math.cos(postTime * 3.4) * Math.exp(-postTime * 1.45) * 0.45;
        const microSway = rawT >= 1 ? Math.exp(-postTime * 0.7) * 0.5 + 0.14 : 0.28;

        ctx2d.clearRect(0, 0, w, h);
        drawVelvetCurtain('left', w, h, openness, velocity, microSway, timeSec);
        drawVelvetCurtain('right', w, h, openness, velocity, microSway, timeSec);

        // Física independiente para ambos globos "22"
        const riseT = Math.max(0, Math.min(1, (elapsed - BALLOON_RISE_DELAY) / BALLOON_RISE_DUR));
        const riseEase = 1 - Math.pow(1 - riseT, 2);

        [
          { el: balloonLeftEl, path: stringLeftPath, state: bLeft, freq: 1.55, phase: 0.2, baseTilt: -2.5 },
          { el: balloonRightEl, path: stringRightPath, state: bRight, freq: 1.82, phase: 2.1, baseTilt: 2.5 },
        ].forEach(({ el, path, state, freq, phase, baseTilt }) => {
          // Resorte suave para impulsos táctiles
          state.vx = state.vx * 0.92 - state.impulseX * 0.09;
          state.vy = state.vy * 0.92 - state.impulseY * 0.09;
          state.vRot = state.vRot * 0.9 - state.impulseRot * 0.11;
          state.impulseX += state.vx;
          state.impulseY += state.vy;
          state.impulseRot += state.vRot;

          const startOffsetY = (1 - riseEase) * h * .72;
          const floatY = Math.sin(timeSec * freq + phase) * 10 * riseEase;
          const floatX = Math.cos(timeSec * (freq * 0.7) + phase) * 4 * riseEase;
          const floatRot = Math.sin(timeSec * (freq * 0.85) + phase) * 3.2 + baseTilt;

          const tx = floatX + state.impulseX;
          const ty = startOffsetY + floatY + state.impulseY;
          const rot = floatRot + state.impulseRot;

          el.style.opacity = String(Math.min(1, riseT * 1.4));
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;

          // Cuerda ondulante siguiendo el movimiento del globo
          const swing = Math.sin(timeSec * freq + phase + 0.8) * 7 + state.impulseRot * 1.6;
          if (path) {
            path.setAttribute(
              'd',
              `M20 0 Q${(15 + swing * 0.7).toFixed(1)} 42 ${(20 - swing * 0.4).toFixed(1)} 82 T${(20 + swing).toFixed(1)} 128`
            );
          }
        });

        ctx.scope.requestAnimationFrame(animate);
      };

    },

    exit() {

    },
  };
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.scenes = global.MaytheApp.scenes || {};
  global.MaytheApp.scenes.createCurtainsScene = createCurtainsScene;
})(window);
