(function(global){
  'use strict';
  function createCameraScene(element,content){
    const $ = selector => element.querySelector(selector);
    const {photos,title,kicker,hint,buttonLabel} = content.scene5;
    const stage=$('#cameraStage'), view=$('.album-view'), card=$('.print-card');
    const lcd=$('#camPhoto'), large=$('.print-front img');
    let index=0;
    $('#camTitle').textContent=title;
    $('#camKicker').textContent=kicker;
    $('#albumHint').textContent=hint;
    $('#camContinueBtn').textContent=buttonLabel;

    function show(step=0){
      index=(index+step+photos.length)%photos.length;
      const photo=photos[index];
      for(const img of [lcd,large]){
        if(step && !matchMedia('(prefers-reduced-motion: reduce)').matches){
          img.getAnimations().forEach(a=>a.cancel());
          img.animate([{opacity:.2,scale:1.09,translate:(step>0?3:-3)+'%',filter:'blur(3px)'},{opacity:1,scale:1,translate:'0%',filter:'blur(0)'}],{duration:610,easing:'cubic-bezier(.18,.65,.26,1)'});
        }
        img.src=photo.src;
        img.alt=photo.alt;
      }
      $('#camIndicator').textContent=String(index+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
      element.classList.toggle('album-finale',Boolean(photo.joke));
      $('#camCaption').textContent=photo.joke || photo.caption;
      $('.print-front span').textContent=photo.joke || photo.caption;
      $('#albumHint').textContent=photo.joke?'Toca Polaroid para ver mi petición ♡':hint;
      $('#camLcd').setAttribute('aria-label','Ampliar foto · '+photo.alt);
      $('.print-back').textContent=photo.note;
      card.style.translate='0px 0px';
      card.classList.remove('reverse');
      card.setAttribute('aria-pressed','false');
      new Image().src=photos[(index+1)%photos.length].src;
    }
    function open(print){
      view.classList.toggle('printing',print);
      card.classList.remove('reverse');
      card.setAttribute('aria-pressed','false');
      card.style.translate='0px 0px';
      $('.album-view small').textContent=print?'Arrastra la foto · Toca para voltear':'Desliza para ver más fotos';
      card.setAttribute('aria-label',print?'Voltear Polaroid':'Cerrar foto ampliada');
      view.showModal();
    }
    return {
      element,assets:photos.map(p=>p.src),
      enter(ctx){
        const on=(target,type,fn)=>ctx.scope.on(target,type,fn);
        const click=(selector,fn)=>on($(selector),'click',fn);
        index=0;
        show();
        const rotate=()=>{
          const vertical=stage.classList.toggle('is-vertical');
          $('#camRotateBtn').setAttribute('aria-pressed',String(vertical));
        };
        click('#camRotateBtn',rotate);
        click('#camCenterHotspot',rotate);
        click('#camPrevHotspot',()=>show(-1));
        click('#camNextHotspot',()=>show(1));
        click('#printPhoto',()=>open(true));
        click('.shutter',()=>open(true));
        click('.album-close',()=>view.close());
        click('#camContinueBtn',()=>ctx.next());
        element.querySelectorAll('[data-step]').forEach(btn=>on(btn,'click',()=>show(Number(btn.dataset.step))));
        on(window,'keydown',e=>{
          if(e.altKey||e.ctrlKey||e.metaKey)return;
          if(e.key==='ArrowRight')show(1);
          if(e.key==='ArrowLeft')show(-1);
        });
        for(const surface of [stage,card]){
          let drag=null, moved=false;
          on(surface,'pointerdown',e=>{
            if(!e.isPrimary||e.button!==0)return;
            moved=false;
            if(e.target.closest('.cam-hotspot,.shutter'))return;
            const rect=surface.getBoundingClientRect();
            const [left,top]=surface.style.translate.split(' ').map(parseFloat);
            drag={x:e.clientX,y:e.clientY,id:e.pointerId,rect,left:left||0,top:top||0};
          });
          on(surface,'pointermove',e=>{
            if(!drag||drag.id!==e.pointerId)return;
            const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
            if(!moved&&Math.hypot(dx,dy)<7)return;
            moved=true;
            surface.setPointerCapture(e.pointerId);
            if(surface===card&&view.classList.contains('printing')){
              const r=drag.rect;
              const x=drag.left+Math.min(innerWidth-48-r.left,Math.max(48-r.right,dx));
              const y=drag.top+Math.min(innerHeight-76-r.top,Math.max(80-r.bottom,dy));
              card.style.translate=x+'px '+y+'px';
            }
          });
          on(surface,'pointerup',e=>{
            if(!drag||drag.id!==e.pointerId)return;
            const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
            drag=null;
            if(surface===card&&view.classList.contains('printing'))return;
            if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy))show(dx<0?1:-1);
          });
          on(surface,'pointercancel',()=>{drag=null;moved=false;});
          on(surface,'click',e=>{
            if(e.target.closest('.cam-hotspot,.shutter')||(moved&&e.detail))return;
            if(surface===stage){
              if(e.target.closest('.cam-lcd'))open(false);
              else if(e.target.closest('.camera-body'))rotate();
            } else if(view.classList.contains('printing')){
              card.setAttribute('aria-pressed',String(card.classList.toggle('reverse')));
            } else view.close();
          });
        }
      },
      exit(){view.close();stage.classList.remove('is-vertical');$('#camRotateBtn').setAttribute('aria-pressed','false');}
    };
  }
  global.MaytheApp.scenes.createCameraScene=createCameraScene;
})(window);
