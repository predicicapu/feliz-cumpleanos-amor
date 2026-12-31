(function (global) {
  'use strict';

  function initApp() {
    const appNs = global.MaytheApp || {};
    const CONTENT = appNs.CONTENT;
    const SceneController = appNs.SceneController;
    const s = appNs.scenes || {};

    if (!CONTENT || !SceneController) {
      console.error('No se pudo inicializar Para Maythe: faltan módulos base.');
      return;
    }

    document.title = CONTENT.meta.title;

    const scenes = [
      s.createCoverScene(document.getElementById('scene-0'), CONTENT),
      s.createCalendarScene(document.getElementById('scene-1')),
      s.createCurtainsScene(document.getElementById('scene-2'), CONTENT),
      s.createBookScene(document.getElementById('scene-3'), CONTENT),
      s.createCameraScene(document.getElementById('scene-4'), CONTENT),
      s.createLetterScene(document.getElementById('scene-5'), CONTENT),
      s.createCakeScene(document.getElementById('scene-6'), CONTENT),
    ];

    const controller = new SceneController({
      scenes,
      hudEl: document.getElementById('hud'),
      footerEl: document.getElementById('footer'),
      stepLabelEl: document.getElementById('stepLabel'),
      dotsEl: document.getElementById('dots'),
      backBtnEl: document.getElementById('backBtn'),
    });

    // Precargar recursos clave de las primeras escenas
    controller.preloadImages([
      './assets/images/botanical-hibiscus.webp',
      './assets/images/botanical-tulips.webp',
      './assets/images/botanical-lilia.webp',
      './assets/images/torn-pink-script.webp',
      './assets/images/coca-cola-bottle.webp',
      './assets/images/flower-hibiscus.webp',
      './assets/images/flower-sakura.webp',
      './assets/images/flower-lily.webp',
      './assets/images/balloon-2.webp',
    ]);

    // Iniciar en la Escena 1 (Portada)
    controller.goTo(0);

    global.__maytheApp = controller;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp, { once: true });
  } else {
    initApp();
  }
})(window);
