(function (global) {
  'use strict';

  function buildPageHtml(page, index, total) {
  return `
    <div class="page-art">
      <div class="page-header-row">
        <span class="page-folio">${page.folio}</span>
        <span class="page-latin">${page.latin}</span>
      </div>
      <div class="page-plate motif-${page.motif || 'botanical-frame'}">
        <img src="${page.flower}" alt="">
      </div>
      <div>
        <h3 class="page-title">${page.title}</h3>
        <p class="page-body">${page.body.replace(page.underline, '<u>'+page.underline+'</u>')}</p>
      </div>
      <div class="page-footer-row">
        <span>${page.caption}</span>
        <span>${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
      </div>
      ${index === 3 ? '<button class="little-heart" aria-label="Descubrir una nota secreta" aria-expanded="false">♡</button><div class="secret" hidden>Si viste esto, me debes mil besos ♡</div>' : ''}
      <div class="page-curl-shade" aria-hidden="true"></div>
    </div>
  `;
}

  function createBookScene(element, content) {
  const kickerEl = element.querySelector('#bookKicker');
  const headingEl = element.querySelector('#bookHeading');
  const hintEl = element.querySelector('#bookHint');
  const viewportEl = element.querySelector('#bookViewport');
  const book3d = element.querySelector('#book3d');
  const frontCover = element.querySelector('#bookFrontCover');
  const spreadBase = element.querySelector('#bookSpreadBase');
  const leavesHost = element.querySelector('#bookLeavesHost');
  const prevBtn = element.querySelector('#bookPrevBtn');
  const nextBtn = element.querySelector('#bookNextBtn');
  const counterEl = element.querySelector('#bookCounter');

  const pages = content.scene4.pages;
  const total = pages.length;

  kickerEl.textContent = content.scene4.kicker;
  headingEl.textContent = content.scene4.title;
  hintEl.textContent = content.scene4.hint;

  let isOpen = false;
  let currentPage = 0;
  let leafEls = [];

  function mountLeaves() {
    leavesHost.innerHTML = '';
    leafEls = [];

    // La última página permanece como hoja base derecha; las anteriores son hojas físicas giratorias
    spreadBase.innerHTML = buildPageHtml(pages[total - 1], total - 1, total);

    for (let i = 0; i < total - 1; i++) {
      const leaf = document.createElement('div');
      leaf.className = 'book-leaf';
      leaf.style.zIndex = String(total - i + 4);
      leaf.innerHTML = `
        <div class="leaf-face leaf-front">
          ${buildPageHtml(pages[i], i, total)}
        </div>
        <div class="leaf-face leaf-back">
          <div class="leaf-back-watermark">
            <img src="${pages[i].flower}" alt="">
            <p>${pages[i].latin}</p>
          </div>
        </div>
      `;
      leavesHost.appendChild(leaf);
      leafEls.push(leaf);
    }
  }

  function syncUi() {
    book3d.classList.toggle('is-open', isOpen);
    prevBtn.disabled = !isOpen;
    frontCover.inert = isOpen;
    hintEl.textContent = !isOpen ? content.scene4.hint : currentPage === 3 ? 'Hay una nota para ti ♡' : 'Desliza hacia los lados para pasar las hojas';
    spreadBase.inert = !isOpen || currentPage !== total-1;
    leafEls.forEach((leaf,i)=>{
      leaf.inert = !isOpen || i !== currentPage;
      leaf.querySelector('.leaf-back').setAttribute('aria-hidden','true');
      leaf.classList.toggle('turned',isOpen && i < currentPage);
    });
    const heart = leavesHost.querySelector('.little-heart');
    heart.setAttribute('aria-expanded','false');
    leavesHost.querySelector('.secret').hidden = true;

    if (!isOpen) {
      counterEl.textContent = 'Portada';
      nextBtn.textContent = 'Abrir libro';
      return;
    }

    counterEl.textContent = `${String(currentPage + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    nextBtn.textContent = currentPage === total - 1 ? content.scene4.buttonLabel : 'Página ›';

    leafEls.forEach((leaf, idx) => {
      const isTurned = idx < currentPage;
      leaf.classList.toggle('turned', isTurned);
      // Reordenar profundidad para que las hojas pasadas no tapen las activas
      leaf.style.zIndex = isTurned ? String(idx + 1) : String(total - idx + 8);
    });
  }

  function openBook() {
    if (isOpen) return;
    isOpen = true;
    currentPage = 0;
    syncUi();
  }

  function closeBook() {
    isOpen = false;
    currentPage = 0;
    syncUi();
  }

  function turnForward(ctx) {
    if (!isOpen) {
      openBook();
      return;
    }
    if (currentPage < total - 1) {
      const leaf = leafEls[currentPage];
      if (leaf && !ctx.reducedMotion) {
        leaf.classList.add('turning-curl');
        ctx.scope.setTimeout(() => leaf.classList.remove('turning-curl'), 760);
      }
      currentPage += 1;
      syncUi();
    } else {
      ctx.next();
    }
  }

  function turnBackward(ctx) {
    if (!isOpen) return;
    if (currentPage === 0) {
      closeBook();
      return;
    }
    currentPage -= 1;
    const leaf = leafEls[currentPage];
    if (leaf && !ctx.reducedMotion) {
      leaf.classList.add('turning-curl');
      ctx.scope.setTimeout(() => leaf.classList.remove('turning-curl'), 760);
    }
    syncUi();
  }

  return {
    element,
    assets: [
      './assets/images/sony-camera-pink.webp',
    ],

    enter(ctx) {
      isOpen = false;
      currentPage = 0;
      mountLeaves();
      syncUi();

      ctx.scope.on(frontCover, 'click', () => openBook());
      ctx.scope.on(frontCover, 'keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openBook();
        }
      });

      ctx.scope.on(nextBtn, 'click', () => turnForward(ctx));
      ctx.scope.on(prevBtn, 'click', () => turnBackward(ctx));

      const heart = leavesHost.querySelector('.little-heart');
      ctx.scope.on(heart,'click',()=>{
        const note = leavesHost.querySelector('.secret');
        note.hidden = !note.hidden;
        heart.setAttribute('aria-expanded',String(!note.hidden));
      });
      let drag;
      function release(cancel) {
        if (!drag) return;
        const {dx, sheet, width} = drag;
        drag = null;
        if (sheet) {
          sheet.style.removeProperty('transform');
          sheet.style.removeProperty('transition');
          sheet.classList.remove('dragging');
        }
        if (cancel || Math.abs(dx) < Math.min(46,width*.14)) return;
        if (dx < 0 && (!isOpen || currentPage < total-1)) turnForward(ctx);
        else if (dx > 0) turnBackward(ctx);
      }
      ctx.scope.on(viewportEl,'pointerdown',e=>{
        if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
        drag = {id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,width:book3d.clientWidth};
      });
      ctx.scope.on(viewportEl,'pointermove',e=>{
        if (!drag || drag.id!==e.pointerId) return;
        const dx = e.clientX-drag.x;
        if (!drag.sheet) {
          if (Math.abs(dx)<7 || Math.abs(dx)<Math.abs(e.clientY-drag.y)) return;
          if ((!isOpen && dx>0) || (isOpen && dx<0 && currentPage===total-1)) return;
          drag.forward = dx<0;
          drag.sheet = !isOpen ? frontCover : leafEls[currentPage-(drag.forward?0:1)] || frontCover;
          viewportEl.setPointerCapture(e.pointerId);
        }
        drag.dx = drag.forward ? Math.min(dx,0) : Math.max(dx,0);
        if (ctx.reducedMotion) return;
        const progress = Math.min(1,Math.abs(drag.dx)/drag.width);
        const angle = -165*(drag.forward ? progress : 1-progress);
        drag.sheet.classList.add('dragging');
        drag.sheet.style.transition='none';
        drag.sheet.style.transform='translateZ(7px) rotateY('+angle+'deg)';
      });
      ctx.scope.on(window,'pointerup',e=>{
        if (drag?.id===e.pointerId) release(false);
      });
      ctx.scope.on(window,'pointercancel',()=>release(true));
      ctx.scope.on(window,'blur',()=>release(true));
      ctx.scope.on(window,'keydown',e=>{
        if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key==='ArrowRight' && (!isOpen || currentPage<total-1)) turnForward(ctx);
        if (e.key==='ArrowLeft') turnBackward(ctx);
      });
    },

    exit() {
      leafEls = [];
    },
  };
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.scenes = global.MaytheApp.scenes || {};
  global.MaytheApp.scenes.createBookScene = createBookScene;
})(window);
