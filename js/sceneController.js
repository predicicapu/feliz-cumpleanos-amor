(function (global) {
  'use strict';

  /**
   * Controlador central de escenas.
   * Gestiona ciclo de vida enter/exit, limpieza automática de temporizadores,
   * requestAnimationFrame, listeners de eventos y precarga anticipada.
   */
  class SceneScope {
  constructor() {
    this._timers = new Set();
    this._intervals = new Set();
    this._rafs = new Set();
    this._cleanups = [];
  }

  setTimeout(fn, delay) {
    const id = window.setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, delay);
    this._timers.add(id);
    return id;
  }

  setInterval(fn, delay) {
    const id = window.setInterval(fn, delay);
    this._intervals.add(id);
    return id;
  }

  requestAnimationFrame(fn) {
    const id = window.requestAnimationFrame((ts) => {
      this._rafs.delete(id);
      fn(ts);
    });
    this._rafs.add(id);
    return id;
  }

  on(target, type, handler, options) {
    target.addEventListener(type, handler, options);
    this._cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  addCleanup(fn) {
    if (typeof fn === 'function') this._cleanups.push(fn);
  }

  dispose() {
    for (const id of this._timers) window.clearTimeout(id);
    this._timers.clear();

    for (const id of this._intervals) window.clearInterval(id);
    this._intervals.clear();

    for (const id of this._rafs) window.cancelAnimationFrame(id);
    this._rafs.clear();

    while (this._cleanups.length) {
      const fn = this._cleanups.pop();
      try {
        fn();
      } catch (_) {
        // Ignorar errores de limpieza en elementos desmontados
      }
    }
  }
}

  class SceneController {
  constructor({ scenes, hudEl, footerEl, stepLabelEl, dotsEl, backBtnEl }) {
    this.scenes = scenes;
    this.hudEl = hudEl;
    this.footerEl = footerEl;
    this.stepLabelEl = stepLabelEl;
    this.dotsEl = dotsEl;
    this.backBtnEl = backBtnEl;

    this.currentIndex = -1;
    this.isTransitioning = false;
    this._preloaded = new Set();
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._activeScope = null;

    this._bindGlobalControls();
  }

  get total() {
    return this.scenes.length;
  }

  get reducedMotion() {
    return this.prefersReducedMotion.matches;
  }

  _bindGlobalControls() {
    if (this.backBtnEl) {
      this.backBtnEl.addEventListener('click', () => {
        if (this.currentIndex > 0) {
          this.goTo(this.currentIndex - 1);
        }
      });
    }
  }

  preloadImages(urls = []) {
    urls.forEach((url) => {
      if (!url || this._preloaded.has(url)) return;
      this._preloaded.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    });
  }

  updateChrome(index) {
    const isFirst = index === 0;
    if (this.hudEl) this.hudEl.hidden = isFirst;
    if (this.footerEl) this.footerEl.hidden = isFirst;

    if (this.stepLabelEl) {
      this.stepLabelEl.textContent =
        `${String(index + 1).padStart(2, '0')} / ${String(this.total).padStart(2, '0')}`;
    }

    if (this.dotsEl) {
      const dotsHtml = [];
      for (let i = 1; i < this.total; i++) {
        dotsHtml.push(`<span class="dot ${i === index ? 'on' : ''}"></span>`);
      }
      this.dotsEl.innerHTML = dotsHtml.join('');
    }
  }

  goTo(nextIndex) {
    if (nextIndex < 0 || nextIndex >= this.total) return;
    if (nextIndex === this.currentIndex) return;

    const prevIndex = this.currentIndex;
    const prevScene = prevIndex >= 0 ? this.scenes[prevIndex] : null;

    if (prevScene) {
      prevScene.element.classList.remove('active');
      if (typeof prevScene.exit === 'function') {
        prevScene.exit(this._createContext(prevIndex));
      }
    }

    if (this._activeScope) {
      this._activeScope.dispose();
      this._activeScope = null;
    }

    this.currentIndex = nextIndex;
    const nextScene = this.scenes[nextIndex];
    this._activeScope = new SceneScope();

    this.scenes.forEach((s, idx) => {
      s.element.classList.toggle('active', idx === nextIndex);
      s.element.setAttribute('aria-hidden', idx === nextIndex ? 'false' : 'true');
    });

    this.updateChrome(nextIndex);

    // Precarga anticipada de los recursos de la siguiente escena
    const upcoming = this.scenes[nextIndex + 1];
    if (upcoming && Array.isArray(upcoming.assets)) {
      this.preloadImages(upcoming.assets);
    }

    if (typeof nextScene.enter === 'function') {
      nextScene.enter(this._createContext(nextIndex));
    }
  }

    _createContext(sceneIndex) {
      return {
        sceneIndex,
        scope: this._activeScope,
        reducedMotion: this.reducedMotion,
        goTo: (target) => this.goTo(target),
        next: () => this.goTo(sceneIndex + 1),
        prev: () => this.goTo(sceneIndex - 1),
        restart: () => this.goTo(0),
      };
    }
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.SceneScope = SceneScope;
  global.MaytheApp.SceneController = SceneController;
})(window);
