(function (global) {
  'use strict';

  function createCakeScene(element, content) {
  const kickerEl = element.querySelector('#cakeKicker');
  const promptEl = element.querySelector('#cakePrompt');
  const finalWishEl = element.querySelector('#cakeFinalWish');
  const greetingEl = element.querySelector('#cakeGreeting');
  const blowBtn = element.querySelector('#blowCandlesBtn');
  const micBtn = element.querySelector('#micBlowBtn');
  const replayBtn = element.querySelector('#replayExperienceBtn');
  const celebrationLayer = element.querySelector('#celebrationLayer');
  const flameWraps = [...element.querySelectorAll('.candle-flame-wrap')];
  const smokeGroups = [...element.querySelectorAll('.candle-smoke')];

  kickerEl.textContent = content.scene7.kicker;
  promptEl.textContent = content.scene7.prompt;
  blowBtn.textContent = content.scene7.blowButton;
  micBtn.textContent = content.scene7.micButton;
  replayBtn.textContent = content.scene7.replayButton;

  let blown = false;
  let audioStream = null;
  let audioContext = null;

  const notice=element.querySelector('#micNotice');
  const music=document.querySelector('#woman');
  let monitor=0, musicVolume;

  function stopMicMonitor() {
    monitor++;
    audioStream?.getTracks().forEach(track=>track.stop());
    audioStream=null;
    audioContext?.close().catch(()=>{});
    audioContext=null;
    if(musicVolume!=null) music.volume=musicVolume;
    musicVolume=null;
    element.style.setProperty('--wind','0');
    micBtn.classList.remove('listening');
    micBtn.textContent=content.scene7.micButton;
    notice.textContent='';
  }

  function spawnCelebration(ctx) {
    if(ctx.reducedMotion)return;
    const colors=['#ffb5d9','#ffe09a','#fff7e9'];
    for(let burst=0;burst<12;burst++){
      ctx.scope.setTimeout(()=>{
        const x=burst%2 ? 76+Math.random()*17 : 7+Math.random()*17;
        const y=10+Math.random()*13;
        const radius=element.clientWidth*(.16+Math.random()*.18);
        for(let i=0;i<38;i++){
          const spark=document.createElement('i');
          const angle=i*2.4;
          const r=radius*Math.sqrt((i+1)/38);
          const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
          spark.style.cssText='left:'+x+'%;top:'+y+'%;color:'+colors[burst%3];
          celebrationLayer.append(spark);
          const frames=[0,.12,.32,.55,.8,1].map(t=>{
            const d=1-(1-t)**3;
            return {offset:t,opacity:(1-t)**1.3,transform:'translate('+dx*d+'px,'+(dy*d+80*t*t)+'px) scale('+(1.3-t)+')'};
          });
          const anim=spark.animate(frames,{duration:1450+Math.random()*650});
          anim.onfinish=()=>spark.remove();
        }
      },burst*560);
    }
  }

  function extinguishCandles(ctx) {
    if(blown)return;
    blown=true;
    stopMicMonitor();
    element.classList.add('blown');
    element.style.setProperty('--wind','.5');
    flameWraps.forEach((wrap,i)=>{
      ctx.scope.setTimeout(()=>{
        wrap.classList.add('extinguished');
        if(!ctx.reducedMotion) ctx.scope.setTimeout(()=>smokeGroups[i].classList.add('rising'),950);
      },ctx.reducedMotion?0:90+i*290);
    });
    ctx.scope.setTimeout(()=>{
      blowBtn.hidden=micBtn.hidden=true;
      element.querySelector('.farewell').textContent=content.scene7.farewell;
      ctx.scope.setTimeout(()=>replayBtn.classList.add('ready'),ctx.reducedMotion?0:5400);
      replayBtn.hidden=false;
      finalWishEl.textContent=content.scene7.finalWish;
      greetingEl.textContent=content.scene7.birthdayGreeting;
      element.classList.add('is-wished');
      spawnCelebration(ctx);
    },ctx.reducedMotion?30:4350);
  }

  async function startMicBlowDetection(ctx) {
    if(blown)return;
    if(micBtn.classList.contains('listening')){stopMicMonitor();return;}
    if(!navigator.mediaDevices?.getUserMedia){
      notice.textContent='Puedes usar el botón Soplar las velas';
      return;
    }
    const session=++monitor;
    micBtn.classList.add('listening');
    micBtn.textContent='Cancelar';
    notice.textContent='Permite el acceso al micrófono';
    try{
      const AudioCtx=window.AudioContext||window.webkitAudioContext;
      audioContext=new AudioCtx();
      const resume=audioContext.resume();
      const stream=await navigator.mediaDevices.getUserMedia({audio:{
        echoCancellation:true,noiseSuppression:false,autoGainControl:false
      }});
      if(session!==monitor){stream.getTracks().forEach(t=>t.stop());return;}
      audioStream=stream;
      await resume;
      if(session!==monitor)return;
      musicVolume=music.volume;
      music.volume=.08;
      const meter=audioContext.createAnalyser();
      meter.fftSize=1024;
      audioContext.createMediaStreamSource(stream).connect(meter);
      const samples=new Float32Array(meter.fftSize);
      let floor=0,count=0,held=0,previous=performance.now();
      const start=previous;
      notice.textContent='Un momento';
      function listen(now){
        if(session!==monitor)return;
        const elapsed=now-start,dt=Math.min(65,now-previous);
        previous=now;
        meter.getFloatTimeDomainData(samples);
        let sum=0;
        for(const x of samples)sum+=x*x;
        const rms=Math.sqrt(sum/samples.length);
        if(elapsed<520){
          floor+=Math.min(.045,rms);count++;
        }else{
          const threshold=Math.max(.019,floor/Math.max(1,count)*2.6);
          const wind=Math.min(1,rms/threshold*.7);
          if(!ctx.reducedMotion)element.style.setProperty('--wind',wind.toFixed(2));
          if(held===0)notice.textContent='Ahora sopla cerca del micrófono';
          held=rms>threshold?held+dt:Math.max(0,held-1.6*dt);
          if(held>=220){extinguishCandles(ctx);return;}
        }
        if(elapsed>20000||!stream.active){
          stopMicMonitor();
          notice.textContent='Puedes volver a intentarlo';
          return;
        }
        ctx.scope.requestAnimationFrame(listen);
      }
      ctx.scope.requestAnimationFrame(listen);
    }catch{
      if(session!==monitor)return;
      stopMicMonitor();
      notice.textContent='Puedes usar el botón Soplar las velas';
    }
  }

  return {
    element,
    assets: [],

    enter(ctx) {
      blown = false;
      stopMicMonitor();
      element.classList.remove('is-wished','blown');
      celebrationLayer.innerHTML = '';
      finalWishEl.textContent = '';
      greetingEl.textContent = '';

      blowBtn.hidden = false;
      micBtn.hidden = false;
      micBtn.disabled = false;
      replayBtn.hidden = true;
      replayBtn.classList.remove('ready');

      flameWraps.forEach((w) => w.classList.remove('extinguished'));
      smokeGroups.forEach((s) => s.classList.remove('rising'));

      ctx.scope.on(blowBtn, 'click', () => extinguishCandles(ctx));
      ctx.scope.on(micBtn, 'click', () => startMicBlowDetection(ctx));
      const menu=document.getElementById('memories');
      ctx.scope.on(replayBtn,'click',()=>{
        menu.returnValue='';
        menu.showModal();
      });
      ctx.scope.on(menu,'close',()=>{
        if(!menu.returnValue)return;
        const target=Number(menu.returnValue);
        if(target===6){
          stopMicMonitor();
          element.classList.remove('is-wished','blown');
          element.querySelector('.cake-stage').scrollIntoView({block:'nearest'});
          blown=false;
          celebrationLayer.replaceChildren();
          replayBtn.hidden=true;
          replayBtn.classList.remove('ready');
          blowBtn.hidden=micBtn.hidden=false;
          flameWraps.forEach(w=>w.classList.remove('extinguished'));
          smokeGroups.forEach(s=>s.classList.remove('rising'));
          if(music.ended)music.play().catch(()=>{});
          return;
        }
        music.pause();
        music.currentTime=0;
        if(target===3||target===4){
          const track=document.getElementById('pasilyo');
          track.currentTime=0;
          track.volume=.55;
          track.play().catch(()=>{});
        }
        ctx.goTo(target);
      });
      ctx.scope.addCleanup(() => stopMicMonitor());
    },

    exit() {
      stopMicMonitor();
      celebrationLayer.innerHTML = '';
    },
  };
  }

  global.MaytheApp = global.MaytheApp || {};
  global.MaytheApp.scenes = global.MaytheApp.scenes || {};
  global.MaytheApp.scenes.createCakeScene = createCakeScene;
})(window);
