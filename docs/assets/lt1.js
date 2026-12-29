// The atlas follows the harness side. The ECU pinout page describes the controller.
(() => {
  'use strict';
  const {connectors, links} = window.LT1;
  const ru = document.documentElement.lang === 'ru';
  const L = (a,b) => ru ? a : b;
  const name = a => Array.isArray(a) ? L(...a) : a;
  const $ = id => document.getElementById(id);
  const card = $('card'), picker = $('picker'), find = $('find');
  const ids = Object.keys(connectors);
  const colors = {BK:'#151820',WH:'#fff',GY:'#9ca2aa',BU:'#1964ce',VT:'#884eb5',GN:'#168551',YE:'#ffcc11',BN:'#884a29',RD:'#dc3032',OG:'#ff8120'};
  const colorNames = L('чёрный белый серый синий фиолетовый зелёный жёлтый коричневый красный оранжевый','black white grey blue violet green yellow brown red orange').split(' ');
  const color = c => colorNames[Object.keys(colors).indexOf(c)];
  const graph = new Map();
  for (const [a,b,mm,c,pair] of links) {
    for (const [end,to] of [[a,b],[b,a]]) {
      if (!graph.has(end)) graph.set(end,[]);
      graph.get(end).push({to,mm,c,pair});
    }
  }
  const check = new Set(['G13-X1','C12','C15','M64-X1']);
  const review = key => check.has(key.split('/')[0]) ||
    (graph.get(key)||[]).some(e=>check.has(e.to.split('/')[0]));
  const status = key => !graph.has(key) ? 'free' : review(key) ? 'check' : '';
  let front=false, ref='', pin='';
  const link = key => '<a href="#'+key+'">'+key+'</a>';
  function destination(to,from) {
    if (to.endsWith('/*')) {
      const branches=graph.get(to).filter(e=>e.to!==from).map(e=>target(e.to));
      return '<details><summary>'+to.slice(0,-2)+' · '+branches.length+'</summary>'+branches.join(' ')+'</details>';
    }
    return target(to);
  }
  function target(to) {
    return to.startsWith('G-') ? to.split('/')[0]+' · M8' : link(to);
  }
  function wire({mm,c,pair}) {
    const [base,stripe]=c.split('/');
    const label=color(base)+(stripe?' / '+color(stripe):'');
    return '<span class="wire" title="'+label+'"><i style="--base:'+colors[base]+';--stripe:'+(colors[stripe]||colors[base])+'"></i>'+c+'</span> '+(ru?mm.replace('.',','):mm)+' '+L('мм²','mm²')+(pair?'<small>'+pair+'</small>':'');
  }
  function choose() {
    const q=find.value.trim().toLowerCase();
    const matches=[];
    for (const id of ids) {
      const item=connectors[id];
      const direct=[id,name(item.name),item.part].join(' ').toLowerCase().includes(q);
      const found=item.pins.find(([n,f])=> (id+'/'+n).toLowerCase()===q || (!q.includes('/') && name(f).toLowerCase().includes(q)));
      if (!direct && !found) continue;
      const addr=id+(direct?'':'/'+found[0]);
      matches.push('<a href="#'+addr+'" '+(ref===id?'aria-current="true"':'')+'><b>'+id+'</b> '+name(item.name)+'</a>');
    }
    picker.innerHTML=matches.join('')||'<p>'+L('Нет совпадений','No matches')+'</p>';
    picker.classList.toggle('filtered',!!q);
  }
  function render() {
    const item=connectors[ref];
    let start=0;
    const map=item.layout.map(len=>{
      const row=item.pins.slice(start,start+len);
      start+=len;
      if (front) row.reverse();
      return '<div>'+row.map(([n,f])=>'<a class="'+status(ref+'/'+n)+'" href="#'+ref+'/'+n+'" title="'+name(f)+'" aria-current="'+(pin===n)+'">'+n+'</a>').join('')+'</div>';
    }).join('');
    const explanation={
      'G13-X1':L('LS6 и DIN3 назначены предварительно. Совместимость с регулятором генератора не проверена.','LS6 and DIN3 are provisional. Regulator compatibility is unverified.'),
      C12:L('Полярность помпы требует проверки. Оба вывода идут на ETB2.','Verify pump polarity. Both terminals connect to ETB2.'),
      C15:L('Нумерация условная. Сверьте ключ и выводы конкретного датчика.','Provisional numbering. Check the sensor key and markings.'),
      'M64-X1':L('Проверьте ток втягивающего и допустимую нагрузку выхода стартера.','Verify solenoid current and the starter output rating.'),
      X106:L('Модель 33472-4879 показывает форму корпуса. Для жгута выбран 33472-4877. Сверьте ключ.','The 33472-4879 model illustrates the housing. The harness specifies 33472-4877. Check keying.'),
      X130:L('Отключение цилиндров (AFM) в этой версии не используется.','Cylinder deactivation (AFM) is unused in this version.'),
      X160:L('Каждая форсунка подключена отдельной витой парой к драйверу.','Each injector has its own twisted pair to the driver.'),
      X161:L('Каждая форсунка подключена отдельной витой парой к драйверу.','Each injector has its own twisted pair to the driver.')
    }[ref];
    const rows=item.pins.slice().sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([n,f])=>{
      const key=ref+'/'+n, edges=graph.get(key)||[];
      const peer = edges.length===1 && connectors[edges[0].to.split('/')[0]];
      const hint = ref.startsWith('J') && peer ? '<small>'+name(peer.name)+'</small>' : '';
      return '<tr class="'+status(key)+(pin===n?' selected':'')+'" data-pin="'+n+'"><th scope="row">'+link(key)+'</th><td>'+name(f)+hint+(review(key)?'<small>'+L('Проверить','Verify')+'</small>':'')+'</td><td>'+(edges.map(e=>destination(e.to,key)).join('<br>')||L('Свободно','Unused'))+'</td><td>'+(edges.map(wire).join('<br>')||'—')+'</td></tr>';
    }).join('');
    card.innerHTML=`
      <div class="at-title"><h3><span>${ref}</span> ${name(item.name)}</h3><small>${item.part}</small></div>
      <div class="at-views">
        <figure><img src="${card.dataset.img+item.img}.png" alt="${ref} · ${name(item.name)}"><figcaption>${L('Модель корпуса','Housing model')}</figcaption></figure>
        <div class="at-face">
          <div class="at-switch">${[L('Со стороны проводов','Wire side'),L('Со стороны контактов','Mating side')].map((s,i)=>'<button aria-pressed="'+(Boolean(i)===front)+'">'+s+'</button>').join('')}</div>
          <div class="at-latch">${ref==='C15'?L('Одиночный контакт','Single cavity'):L('Защёлка','Latch')}</div>
          <div class="at-map">${map}</div>
          <div class="at-legend">${L('Серый — свободно · Жёлтый — проверить','Grey — unused · Amber — verify')}</div>
        </div>
      </div>
      ${explanation?'<p class="at-warn">'+explanation+'</p>':''}
      <table><thead><tr><th>${L('Контакт','Pin')}</th><th>${L('Назначение','Function')}</th><th>${L('Куда','To')}</th><th>${L('Провод','Wire')}</th></tr></thead><tbody>${rows}</tbody></table>`;
    card.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
      front=Boolean(i);
      render();
      card.querySelectorAll('button')[i].focus({preventScroll:true});
    });
  }
  function go(scroll) {
    const [id,n]=location.hash.slice(1).split('/');
    const same=id===ref;
    ref=ids.includes(id)?id:'X130';
    pin=connectors[ref].pins.some(x=>x[0]===n)?n:'';
    find.value='';
    choose();
    render();
    const active=picker.querySelector('[aria-current]');
    if (active && scroll) {
      if (picker.scrollWidth>picker.clientWidth) picker.scrollLeft=active.offsetLeft;
      else picker.scrollTop=Math.max(0,active.offsetTop-70);
    }
    if(scroll && id!=='LT1') {
      const row = card.querySelector('.selected');
      const target = row || card;
      const pos = target.getBoundingClientRect();
      if (!same || !pin || pos.top<100 || pos.bottom>innerHeight)
        target.scrollIntoView({block:pin?'center':'start',behavior:'instant'});
    }
    document.querySelector('.lang').hash=location.hash;
  }
  find.oninput=choose;
  find.onkeydown=e=>{if(e.key==='Enter')picker.querySelector('a')?.click();};
  document.querySelector('.at-layout').addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a && a.hash===location.hash){e.preventDefault();go(true);}
  });
  window.addEventListener('hashchange',()=>go(true));
  go(!!location.hash);
})();
