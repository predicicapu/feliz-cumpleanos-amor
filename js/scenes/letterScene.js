(function (global) {
  'use strict';

  function createLetterScene(element, content) {
  const kickerEl = element.querySelector('#letterKicker');
  const headingEl = element.querySelector('#letterHeading');
  const hintEl = element.querySelector('#letterHint');
  const envelopeEl = element.querySelector('#envelopeModel');
  const contentEl = element.querySelector('#letterContent');
  const continueBtn = element.querySelector('#letterContinueBtn');

  kickerEl.textContent = content.scene6.kicker;
  headingEl.textContent = content.scene6.title;
  hintEl.textContent = content.scene6.hint;
  continueBtn.textContent = content.scene6.buttonLabel;

  const letter = content.scene6.letter;
  const sheet = element.querySelector('#letterSheet');
  const prev = element.querySelector('#letterPrev');
  const number = element.querySelector('#letterNumber');
  const pasilyo = document.getElementById('pasilyo');
  const woman = element.querySelector('#woman');
  const voice = letter.voice ? new Audio(letter.voice) : null;
  let page = 0;
  let leavingForCake = false;
  let fadeId = 0;

  function fade(ctx, duration) {
    const id = ++fadeId;
    const start = performance.now();
    const volume = pasilyo.volume;
    function tick(now) {
      if (id !== fadeId) return;
      const t = Math.min(1,Math.max(0,(now-start)/duration));
      pasilyo.volume = volume * (1-t)**2;
      if (t < 1) ctx.scope.requestAnimationFrame(tick);
      else pasilyo.pause();
    }
    ctx.scope.requestAnimationFrame(tick);
  }

  let pages = [];
  const paragraphs = letter.sheets.flat();

  function draw(parts, index, signed = false) {
    contentEl.replaceChildren();
    function line(tag,kind,text) {
      const node = document.createElement(tag);
      node.className = kind;
      node.textContent = text;
      contentEl.append(node);
    }
    line('p','letter-date',index ? 'Para mi Maythe  ·  Hoja '+(index+1) : letter.date);
    if (!index) line('h3','letter-salutation',letter.salutation);
    for (const text of parts) line('p','letter-paragraph',text);
    if (signed) {
      line('p','letter-closing',letter.signature);
      line('p','letter-sender',letter.sender);
    }
  }

  function render(index,ctx,animate=true) {
    const direction=index<page?-1:1;
    page=index;
    const last=page===pages.length-1;
    draw(pages[page],page,last);
    prev.disabled=page===0;
    number.textContent=(page+1)+' / '+pages.length;
    continueBtn.textContent=last?content.scene6.buttonLabel:'Siguiente hoja';
    sheet.setAttribute('aria-label','Hoja '+(page+1)+' de '+pages.length);
    if(animate && !ctx.reducedMotion){
      sheet.getAnimations().forEach(a=>a.cancel());
      sheet.animate([
        {translate:(direction*22)+'px 3px',rotate:(direction*2)+'deg',opacity:.4},
        {translate:'0 0',rotate:'0deg',opacity:1}
      ],{duration:430,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
  }

  function paginate(ctx) {
    if(!element.classList.contains('is-reading'))return;
    const words=parts=>parts.join(' ').split(/\s+/).filter(Boolean).length;
    const anchor=words(pages.slice(0,page).flat());
    pages=[];
    let parts=[];
    function fits(candidate,signed=false){
      draw(candidate,pages.length,signed);
      return contentEl.offsetHeight<=contentEl.parentElement.clientHeight-
        parseFloat(getComputedStyle(sheet).paddingTop)-parseFloat(getComputedStyle(sheet).paddingBottom)-2;
    }
    function finish(){pages.push(parts);parts=[];}
    for(const paragraph of paragraphs){
      let text=paragraph;
      while(text){
        if(fits([...parts,text])){parts.push(text);break;}
        const tokens=text.split(' ');
        let low=0,high=tokens.length;
        while(low+1<high){
          const mid=Math.floor((low+high)/2);
          if(fits([...parts,tokens.slice(0,mid).join(' ')]))low=mid;
          else high=mid;
        }
        let cut=low;
        for(let i=low;i>=Math.max(1,low-14);i--){
          if(/[.!?]$/.test(tokens[i-1])){cut=i;break;}
        }
        if(parts.length && cut<10){finish();continue;}
        if(!cut && !pages.length){finish();continue;}
        cut=Math.max(1,cut);
        parts.push(tokens.splice(0,cut).join(' '));
        finish();
        text=tokens.join(' ');
      }
    }
    if(!fits(parts,true)){
      const closing=parts.pop();
      if(parts.length)finish();
      if(closing)parts.push(closing);
      if(!fits(parts,true))finish();
    }
    finish();
    let index=0,offset=0;
    while(anchor && index<pages.length-1 && offset+words(pages[index])<=anchor){
      offset+=words(pages[index++]);
    }
    render(index,ctx,false);
  }

  function read(ctx) {
    element.classList.add('is-reading');
    envelopeEl.removeAttribute('role');
    envelopeEl.removeAttribute('aria-label');
    envelopeEl.removeAttribute('tabindex');
    sheet.inert=false;
    sheet.tabIndex=-1;
    continueBtn.disabled=false;
    prev.hidden=false;
    pages=[];
    page=0;
    paginate(ctx);
    const observer=new ResizeObserver(()=>paginate(ctx));
    observer.observe(sheet);
    ctx.scope.addCleanup(()=>observer.disconnect());
    ctx.scope.on(document.fonts,'loadingdone',()=>paginate(ctx));
    sheet.focus({preventScroll:true});
  }

  let hasOpened = false;

  function clearStates() {
    element.classList.remove(
      'state-unsealed',
      'state-flap-open',
      'state-flap-behind',
      'state-sliding',
      'is-reading'
    );
  }

  function runOpenSequence(ctx) {
    if (hasOpened) return;
    hasOpened = true;
    fade(ctx,650);
    woman.volume = .46;
    woman.play().catch(()=>{ element.querySelector('#playWoman').hidden=false; });
    hintEl.textContent = 'Abriendo el sobre';

    if (ctx.reducedMotion) {
      element.classList.add(
        'state-unsealed',
        'state-flap-open',
        'state-flap-behind',
        'state-sliding',
        'is-reading'
      );
      read(ctx);
      return;
    }

    // 1. Sello se desprende y la solapa gira para abrirse
    element.classList.add('state-unsealed');
    ctx.scope.setTimeout(() => {
      element.classList.add('state-flap-open');
    }, 180);

    // 2. La solapa pasa detrás de la hoja al superar los 90°
    ctx.scope.setTimeout(() => {
      element.classList.add('state-flap-behind');
    }, 520);

    // 3. Se descubre la hoja interior y se desliza hacia arriba
    ctx.scope.setTimeout(() => {
      element.classList.add('state-sliding');
    }, 640);

    // 4. La misma hoja sale completamente, se centra y amplía para lectura
    ctx.scope.setTimeout(() => {
      read(ctx);
    }, 1510);
  }

  return {
    element,
    assets: [],

    enter(ctx) {
      hasOpened = false;
      clearStates();
      leavingForCake = false;
      woman.pause();
      woman.currentTime=0;
      fade(ctx,3400);
      envelopeEl.setAttribute('role','button');
      envelopeEl.setAttribute('aria-label','Abrir sobre con carta');
      envelopeEl.tabIndex=0;
      sheet.inert=true;
      draw([],0);
      const retry = element.querySelector('#playWoman');
      retry.hidden=true;
      ctx.scope.on(retry,'click',()=>woman.play().then(()=>retry.hidden=true).catch(()=>{}));
      const listen=element.querySelector('#letterVoice');
      listen.hidden=!voice;
      if(voice){
        const restore=()=>{woman.volume=.46;listen.textContent='Escuchar tu voz';};
        ctx.scope.on(voice,'ended',restore);
        ctx.scope.on(listen,'click',()=>{
          if(voice.paused){woman.volume=.1;listen.textContent='Pausar voz';voice.play().catch(restore);}
          else {voice.pause();restore();}
        });
      }
      ctx.scope.on(prev,'click',()=>{if(page>0)render(page-1,ctx);});
      continueBtn.disabled = true;
      hintEl.textContent = content.scene6.hint;

      ctx.scope.on(envelopeEl, 'click', () => runOpenSequence(ctx));
      ctx.scope.on(envelopeEl, 'keydown', (e) => {
        if (!hasOpened && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          runOpenSequence(ctx);
        }
      });

      ctx.scope.on(continueBtn, 'click', () => {
        if (continueBtn.disabled) return;
        if(page<pages.length-1) render(page+1,ctx);
        else {leavingForCake=true;ctx.next();}
      });
    },

    exit() {
      voice?.pause();
      woman.volume=.46;
      if(!leavingForCake) {
        woman.pause();
        if(pasilyo.currentTime>0 && !pasilyo.ended){
          pasilyo.volume=.55;
          pasilyo.play().catch(()=>{});
        }
      } else pasilyo.pause();
    },
  };
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.scenes = global.MaytheApp.scenes || {};
  global.MaytheApp.scenes.createLetterScene = createLetterScene;
})(window);
