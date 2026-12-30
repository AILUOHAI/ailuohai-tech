(() => {
  const stage = document.querySelector('.lt-stage');
  const screen = stage.querySelector('.lt-screen');
  const tour = stage.classList.contains('lt-tour');
  const clamp = n => Math.min(1, Math.max(0, n));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const blend = n => reduced.matches ? Number(n >= .5) : clamp((n - .15) / .64);
  const ru = document.documentElement.lang === 'ru';
  const move = fraction => {
    const top = scrollY + stage.getBoundingClientRect().top;
    window.scrollTo({top: fraction ? top - parseFloat(getComputedStyle(screen).top) +
      (stage.offsetHeight - screen.offsetHeight) * fraction : 0,
      behavior: reduced.matches ? 'instant' : 'smooth'});
  };
  let paint;
  if (tour) {
    const frames = stage.querySelectorAll('.lt-art img');
    const steps = stage.querySelectorAll('.lt-steps button');
    const chapters = stage.querySelectorAll('.lt-chapters > div');
    const cad = stage.querySelector('.lt-cad');
    const original = frames[0].src;
    cad.onclick = () => {
      const on = cad.getAttribute('aria-pressed') !== 'true';
      cad.setAttribute('aria-pressed', on);
      frames[0].src = on ? cad.dataset.src : original;
    };
    steps.forEach((b,i) => b.onclick = () => move(i / 2));
    paint = p => {
      const compact = innerHeight <= 560;
      const f = compact ? 0 : blend(p * 2) + blend(p * 2 - 1);
      frames[1].style.opacity = Math.min(1,f);
      frames[2].style.opacity = Math.max(0,f - 1);
      cad.hidden = f > .05;
      chapters.forEach((chapter,i) => {
        const d = i - f;
        const show = Math.round(f) === i;
        chapter.inert = !compact && !show;
        chapter.style.opacity = show ? clamp(2.6 - Math.abs(d) * 4) : 0;
        chapter.style.transform = 'translateY(' + d * 22 + 'px)';
        steps[i].setAttribute('aria-current', show ? 'step' : 'false');
      });
    };
  } else {
    // Leader endpoints and label centres on the 1250 × 864 reference view.
    const groups = [
      [ 1038,467,1140,388,'J1 J2 J3'],
      [ 971,393,869,327,'Q38 X130'],
      [ 941,627,1062,682,'X106'],
      [ 927,233,1031,165,'T8A T8C T8E T8G'],
      [ 808,160,844,51,'TMAP C15'],
      [ 548,171,518,67,'X160'],
      [ 448,230,316,132,'X161'],
      [ 550,354,487,373,'T8B T8D T8F T8H'],
      [ 690,334,745,248,'B68A'],
      [ 407,454,292,356,'B68B'],
      [ 442,463,557,478,'B26'],
      [ 473,502,657,551,'M64-X1'],
      [ 574,740,733,739,'G13-X1'],
      [ 472,577,422,697,'B35'],
      [ 702,437,803,466,'B36'],
      [ 359,417,171,452,'C11'],
      [ 357,544,266,623,'C12']
    ];
    const marks = stage.querySelector('.lt-marks');
    const list = stage.querySelector('ol');
    const key = stage.querySelector('.lt-key');
    const intro = stage.querySelector('.lt-caption');
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1250 864');
    svg.setAttribute('aria-hidden','true');
    marks.append(svg);
    const select = (i,reveal) => {
      const row = list.children[i];
      [...list.children].forEach((li,k) => {
        li.classList.toggle('picked',i===k);
        marks.children[k+1].setAttribute('aria-pressed', i===k);
        svg.children[k].classList.toggle('picked',i===k);
      });
      if (reveal) list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight)/2;
    };
    groups.forEach(([x,y,a,b,refs],i) => {
      const line = document.createElementNS(svg.namespaceURI,'path');
      line.setAttribute('d', 'M'+x+' '+y+' L'+a+' '+b);
      svg.append(line);
      const mark = document.createElement('button');
      mark.style.left = a/12.5+'%';
      mark.style.top = b/8.64+'%';
      mark.textContent = i+1;
      const row = document.createElement('li');
      const number = document.createElement('b');
      number.textContent = i+1;
      row.append(number);
      const links = document.createElement('div');
      const labels = refs.split(' ').map(id => {
        const a = document.createElement('a');
        a.href = '#'+id;
        a.textContent = id+' · '+window.LT1.connectors[id].name[ru?0:1];
        links.append(a);
        return a.textContent;
      });
      row.append(links);
      list.append(row);
      mark.setAttribute('aria-label',(i+1)+' · '+labels.join(', '));
      mark.onclick = mark.onfocus = () => select(i,true);
      number.onclick = () => select(i,false);
      mark.onpointerenter = e => { if(e.pointerType==='mouse') select(i,true); };
      row.onpointerenter = e => { if(e.pointerType==='mouse') select(i,false); };
      row.onfocusin = () => select(i,false);
      marks.append(mark);
    });
    select(0,false);
    intro.querySelector('button').onclick = () => move(.86);
    paint = p => {
      const f = innerHeight <= 560 ? 1 : blend(p*1.35);
      screen.style.setProperty('--reveal',f);
      intro.inert = f>.45;
      key.inert = marks.inert = f<.65;
    };
  }
  const legend = document.querySelector('.lt-key');
  if (legend) legend.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash === location.hash) {
      event.preventDefault();
      document.querySelector('#card').scrollIntoView();
    }
  });
  let waiting = false;
  function refresh() {
    waiting = false;
    const top = parseFloat(getComputedStyle(screen).top);
    paint(clamp((top - stage.getBoundingClientRect().top) / Math.max(1,stage.offsetHeight - screen.offsetHeight)));
  }
  function resize() {
    stage.parentElement.style.setProperty('--bar',document.querySelector('.site-header').offsetHeight+'px');
    refresh();
  }
  addEventListener('scroll',() => {
    if (!waiting) requestAnimationFrame(refresh);
    waiting = true;
  },{passive:true});
  addEventListener('resize',resize);
  addEventListener('pageshow',resize);
  resize();
})();
