(function (global) {
  'use strict';

  function createCoverScene(element, content) {
  const subtitleEl = element.querySelector('#coverSubtitle');
  const fillEl = element.querySelector('#cocaFill');
  const runnerEl = element.querySelector('#cocaBottleRunner');
  const percentEl = element.querySelector('#cocaPercent');
  const continueBtn = element.querySelector('#coverContinueBtn');

  subtitleEl.textContent = content.scene2.subtitle;
  continueBtn.textContent = content.scene2.buttonLabel;

  function setProgress(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    fillEl.style.width = `${clamped}%`;
    runnerEl.style.left = `${clamped}%`;
    const wobble = Math.sin((clamped / 100) * Math.PI * 7) * 6;
    runnerEl.style.transform = `translate(-50%, ${-Math.abs(wobble)}px) rotate(${(-5 + wobble).toFixed(2)}deg)`;
    percentEl.textContent = `${Math.floor(clamped)}%`;
  }

  function unlockButton() {
    continueBtn.disabled = false;
    continueBtn.classList.add('ready');
  }

  return {
    element,
    assets: [
      './assets/images/balloon-2.webp',
      './assets/images/flower-lily.webp',
      './assets/images/flower-hibiscus.webp',
      './assets/images/flower-sakura.webp',
    ],

    enter(ctx) {
      ctx.scope.on(element,'pointermove', e => {
        if (ctx.reducedMotion) return;
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--px', ((e.clientX-rect.left)/rect.width-.5)*14+'px');
        element.style.setProperty('--py', ((e.clientY-rect.top)/rect.height-.5)*12+'px');
      });
      continueBtn.disabled = true;
      continueBtn.classList.remove('ready');
      setProgress(0);

      ctx.scope.on(continueBtn, 'click', () => {
        if (!continueBtn.disabled) {
          ctx.next();
        }
      });

      if (ctx.reducedMotion) {
        setProgress(100);
        unlockButton();
        return;
      }

      const DURATION_MS = 3350;
      const startTime = performance.now();

      const tick = (now) => {
        const t = Math.max(0, Math.min(1, (now - startTime - 590) / DURATION_MS));
        // Curva suave con ligero impulso inicial y asentamiento final
        const eased = t*t*(3-2*t);
        setProgress(eased * 100);

        if (t < 1) {
          ctx.scope.requestAnimationFrame(tick);
        } else {
          setProgress(100);
          runnerEl.style.transform = 'translateX(-50%) rotate(-5deg)';
          unlockButton();
        }
      };

      ctx.scope.requestAnimationFrame(tick);
    },

    exit() {
      continueBtn.classList.remove('ready');
    },
  };
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.scenes = global.MaytheApp.scenes || {};
  global.MaytheApp.scenes.createCoverScene = createCoverScene;
})(window);
