// Only the test platform uses these drawings and scroll rules.
(() => {
  const icons = {
    boat: '<path d="M2 17h36l-3 6H11zM12 17l3-7h6l3 7M27 17V9h5v8M35 17V4"/><path class="hot" d="M4 26q4-3 8 0t8 0t8 0t8 0M31 5l4 4 3-5"/>',
    powertrain: '<path d="M3 11v9m0-4h5m5-10h13m-7 0v4M8 10h21l3 5h4v8h-7l-4 3H14l-6-6z"/><path class="hot" d="M21 13l-4 5h6l-4 5"/>',
    stages: '<path d="M6 6h21a5 5 0 0 1 0 10H13a4 4 0 0 0 0 8h21"/><g class="hot"><circle cx="6" cy="6" r="3"/><circle cx="21" cy="16" r="3"/><circle cx="34" cy="24" r="3"/></g>',
    video: '<rect x="4" y="4" width="32" height="22" rx="4"/><path class="hot" d="M17 10l8 5-8 5z"/>',
    network: '<path d="M5 22h30M8 22v-8m12 8V10m12 12v-8M3 7h10v7H3zM27 7h10v7H27zM15 3h10v7H15z"/><g class="hot"><circle cx="8" cy="22" r="2.5"/><circle cx="20" cy="22" r="2.5"/><circle cx="32" cy="22" r="2.5"/></g>',
    software: '<rect x="4" y="3" width="32" height="20" rx="2"/><path d="M14 27h12m-6-4v4"/><path class="hot trace" d="M8 15h5l3-7 5 11 3-7 2 3h6"/>',
    turbo: '<path d="M16 3h19v7H25a12 12 0 1 1-9-7ZM35 2v9"/><circle cx="16" cy="15" r="8"/><g class="hot spin"><path d="M16 15q1-4 5-5m-5 5q4 1 5 5m-5-5q-1 4-5 5m5-5q-4-1-5-5"/><circle cx="16" cy="15" r="1.5"/></g>',
    prop: '<circle cx="20" cy="15" r="13"/><g class="hot spin"><path d="M19 13C14 3 26-1 21 13M22 15c12 1 9 12-1 2M18 15C6 16 9 27 19 17"/><circle cx="20" cy="15" r="2.2"/></g>',
    ai: '<rect x="10" y="5" width="20" height="20" rx="3"/><path d="M15 2v3m5-3v3m5-3v3M15 25v3m5-3v3m5-3v3M6 10h4m-4 5h4m-4 5h4m20-10h4m-4 5h4m-4 5h4"/><path class="hot trace" d="M14 16h3l2-6 3 10 2-6h2"/>',
    dash: '<rect x="2" y="4" width="36" height="22" rx="5"/><path d="M8 19a12 12 0 0 1 24 0M6 8h1m26 0h1M6 22h1m26 0h1"/><path class="hot" d="M20 19l7-7m-12 9h10"/>',
    ecu: '<path d="M6 6h28v18H6zM6 12H2v6h4m28-6h4v6h-4M10 10h20v5H10z"/><path class="hot" d="M11 20h3m4 0h4m4 0h3"/>',
    pdm: '<rect x="5" y="4" width="30" height="22" rx="3"/><path d="M10 10h4m-4 5h3m-3 5h4m12-10h4m-3 5h3m-4 5h4"/><path class="hot" d="M21 8l-5 8h7l-4 6"/>'
  };
  function icon(name) {
    return '<svg class="tp-symbol" aria-hidden="true" viewBox="0 0 40 30">'+icons[name]+'</svg>';
  }
  document.querySelectorAll('.page-nav > a').forEach(a => a.insertAdjacentHTML('afterbegin',icon(a.hash.slice(1))));
  document.querySelectorAll('.onboard-grid > *').forEach((el,i) =>
    el.insertAdjacentHTML('afterbegin',icon(['dash','ecu','pdm','software'][i])));
  document.querySelectorAll('.goals .spec-pic').forEach((el,i) => {
    el.innerHTML = icon(['network','software','turbo','prop','ai'][i]);
  });

  const header = document.querySelector('.site-header');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!calm.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('tp-visible');
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.goals > div,.onboard-grid > *').forEach(el => reveal.observe(el));
  }
  const narrow = matchMedia('(max-width:980px)');
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => x*x*(3-2*x);
  const items = [...document.querySelectorAll('.story')].map(section => {
    const steps = [...section.querySelectorAll('.story-step,.stage')];
    const visual = section.querySelector('.story-visual');
    const frame = visual.querySelector('.frame');
    const track = document.createElement('div');
    track.className = 'tp-track';
    frame.after(track);
    visual.removeAttribute('aria-hidden');
    frame.setAttribute('aria-hidden','true');
    track.setAttribute('role','group');
    track.setAttribute('aria-label',section.dataset.nav);
    steps.forEach(step => {
      const button=document.createElement('button');
      button.type='button';
      button.title=step.querySelector('h3').textContent.trim();
      button.setAttribute('aria-label',button.title);
      track.append(button);
    });
    return {section,steps,visual,frame,track,head:section.querySelector('.story-head'),
      grid:section.querySelector('.story-grid'),label:frame.querySelector('.stage-label'),
      photos:[...frame.querySelectorAll('img')],fill:section.querySelector('.tl-fill'),
      now:section.querySelector('.now'),index:-1};
  });
  function activate(item,index) {
    if (item.index===index) return;
    item.index=index;
    const target=item.steps[index];
    item.steps.forEach((s,i) => {
      s.classList.toggle('active',i===index);
      const button=item.track.children[i];
      button.classList.toggle('lit',i<=index);
      if(i===index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    const next=item.photos.find(img=>img.dataset.img===target.dataset.img);
    const previous=item.frame.querySelector('img.on');
    if(next && previous!==next){
      // Keep the outgoing image opaque behind the new one during the fade.
      const show=()=>{
        if(item.steps[item.index].dataset.img!==next.dataset.img) return;
        item.label.textContent=target.dataset.label;
        item.photos.forEach(img=>{
          img.classList.toggle('outgoing',img===previous);
          img.classList.toggle('on',img===next);
        });
      };
      if(next.complete && next.naturalWidth) show();
      else {
        next.loading='eager';
        next.onload=show;
      }
    } else item.label.textContent=target.dataset.label;
    if(item.fill) {
      const current=item.steps[Math.min(index,item.steps.indexOf(item.now))];
      const dot=getComputedStyle(current,'::before');
      const y=current.offsetTop + parseFloat(dot.top) + parseFloat(dot.marginTop);
      item.fill.style.height=Math.max(0,y)+'px';
    }
  }
  function update() {
    pending=false;
    for (const item of items) {
      const {section,visual,steps}=item;
      if (!section.classList.contains('scene')) continue;
      const line=item.line;
      let index=0;
      for(let i=1;i<steps.length;i++){
        if(steps[i].getBoundingClientRect().top>line) break;
        index=i;
      }
      activate(item,index);
      if(item.scale>1) {
        const last=steps[1].getBoundingClientRect();
        const t=ease(clamp((line-last.top)/last.height));
        const scale=1+(item.scale-1)*(1-t);
        visual.style.transform=scale>1.001?'scale('+scale.toFixed(4)+')':'';
      }
    }
  }
  let pending=false;
  function schedule(){
    if(!pending){ pending=true; requestAnimationFrame(update); }
  }
  function layout(){
    const hdr=header.offsetHeight;
    for(const item of items){
      const {section,head,visual,frame,grid}=item;
      const top=hdr+head.offsetHeight+12;
      const room=innerHeight-top;
      section.style.setProperty('--hdr',hdr+'px');
      section.style.setProperty('--head-h',head.offsetHeight+'px');
      section.style.setProperty('--room',Math.max(0,room)+'px');
      section.classList.toggle('scene',room>=300);
      item.index=-1;
      visual.style.transform='';
      item.scale=1;
      if(room<300) continue;
      item.anchor=top+(narrow.matches ? visual.offsetHeight : 0);
      item.line=top+(narrow.matches ? visual.offsetHeight + Math.min(96,(room-visual.offsetHeight)*.36) : frame.offsetHeight*.5);
      if(!narrow.matches && !calm.matches && !section.hasAttribute('data-fixed-visual')){
        item.scale=Math.max(1,Math.min(grid.clientWidth/visual.offsetWidth,(room-16)/visual.offsetHeight));
      }
    }
    update();
  }
  // Align a menu selection with the same reading line that drives the image.
  for(const item of items){
    const link=document.querySelector('.page-nav a[href="#'+item.section.id+'"]');
    function go(step){
      const offset=Math.min(step.offsetHeight/2,item.line-item.anchor-6);
      scrollBy({top:step.getBoundingClientRect().top-item.line+offset,behavior:calm.matches?'instant':'smooth'});
    }
    [...item.track.children].forEach((button,i) => {
      button.addEventListener('click',()=>go(item.steps[i]));
    });
    const steps=item.steps.filter(step=>!step.classList.contains('intro'));
    link?.nextElementSibling?.querySelectorAll('button').forEach((button,i)=>{
      button.addEventListener('click',e=>{
        if(!item.section.classList.contains('scene')) return;
        e.stopImmediatePropagation();
        go(steps[i]);
      },true);
    });
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',layout);
  addEventListener('pageshow',layout);
  calm.addEventListener('change',layout);
  document.fonts.ready.then(layout);
  layout();
})();
