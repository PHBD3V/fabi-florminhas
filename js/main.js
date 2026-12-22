(() => {
  const F = window.FORMINHAS;            // [codigo, nome, grupo]
  const WA = '5519981199883';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const porCod = Object.fromEntries(F.map(f => [f[0], f]));
  const src = c => `img/f/${c}.webp`;

  /* topo */
  const topo = $('.topo');
  const onScroll = () => topo.classList.toggle('rolou', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- hero: mostruário vivo ---------- */
  // círculo feito à mão: raio com leve oscilação e as pontas sobrepostas, como no catálogo
  const circ = $('#circ');
  (() => {
    const pts = [], N = 90, voltas = 1.06;
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = -Math.PI * .62 + t * Math.PI * 2 * voltas;
      const r = 186 + Math.sin(a * 2 + .7) * 4 + Math.sin(a * 5 + 1.3) * 1.6 - t * 5;
      pts.push([200 + Math.cos(a) * r, 200 + Math.sin(a) * r]);
    }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
    }
    circ.setAttribute('d', d);
    const L = circ.getTotalLength();
    circ.style.strokeDasharray = L; circ.style.strokeDashoffset = reduz ? 0 : L;
    if (!reduz) circ.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1300, delay: 150, easing: 'cubic-bezier(.16,.84,.32,1)', fill: 'forwards' });
  })();

  // a flor de traço do catálogo, espelhada nos dois lados do círculo
  $$('.traco').forEach((svg, k) => {
    const { w, h, d } = window.FLOR;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.aspectRatio = `${w}/${h}`;
    svg.innerHTML = `<path d="${d}" fill-rule="evenodd"/>`;
    const p = svg.firstChild;
    const bb = p.getBBox();
    svg.setAttribute('viewBox', `${bb.x - 2} ${bb.y - 2} ${bb.width + 4} ${bb.height + 4}`);
    svg.style.aspectRatio = `${bb.width + 4}/${bb.height + 4}`;
    if (reduz) { p.style.fillOpacity = 1; p.style.stroke = 'none'; return; }
    const L = p.getTotalLength();
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1700, delay: 350 + k * 120, easing: 'cubic-bezier(.33,.1,.3,1)', fill: 'forwards' });
    p.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 700, delay: 1500 + k * 120, easing: 'ease-out', fill: 'forwards' })
      .finished.then(() => { p.style.stroke = 'none'; });
  });

  // forminha que troca de modelo e de cor
  const ciclo = ['038', '128', '050', '163', '089', '147', '011', '110', '062', '176', '131', '003', '080', '162'];
  let ic = 0, atual = '038';
  const pa = $('.peca .pa'), pb = $('.peca .pb'), cod = $('.hero-cod');
  let frente = pa, tras = pb;
  ciclo.forEach(c => { const i = new Image(); i.src = src(c); });
  if (!reduz) {
    pa.animate([{ opacity: 0, transform: 'rotate(24deg) scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 650, easing: 'cubic-bezier(.16,.84,.32,1)', fill: 'backwards' });
  }
  const troca = () => {
    if (document.hidden) return;
    ic = (ic + 1) % ciclo.length; atual = ciclo[ic];
    const f = porCod[atual];
    tras.src = src(atual);
    tras.classList.add('entra'); tras.classList.remove('sai');
    void tras.offsetWidth;
    frente.classList.add('sai');
    tras.classList.remove('entra');
    cod.classList.add('troca');
    setTimeout(() => {
      cod.innerHTML = `<b>FP. ${f[0]}</b><span>${f[1]}</span>`;
      cod.classList.remove('troca');
    }, 300);
    [frente, tras] = [tras, frente];
  };
  pb.classList.add('entra');
  if (!reduz) setInterval(troca, 2800);
  $('.peca').addEventListener('click', () => abrir(atual));

  /* ---------- mostruário ---------- */
  const grupos = [
    ['todas', 'Todas'], ['rosa', 'Rosa'], ['coracao', 'Camélia Coração'], ['tradicional', 'Camélia Tradicional'],
    ['vazada', 'Camélia Vazada'], ['lotus', 'Flor de Lótus'], ['camelinha', 'Camelinha'], ['tecido', 'Tecido']
  ];
  const filtros = $('.filtros'), grade = $('#grade'), mais = $('#mais');
  const PASSO = 24;
  let grupo = 'todas', mostrando = PASSO, lista = F;
  const escolhidas = new Set();

  filtros.innerHTML = grupos.map(([g, n]) => {
    const q = g === 'todas' ? F.length : F.filter(f => f[2] === g).length;
    return `<button type="button" role="tab" data-g="${g}" aria-selected="${g === grupo}">${n}<small>${q}</small></button>`;
  }).join('');
  filtros.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    grupo = b.dataset.g; mostrando = PASSO;
    $$('button', filtros).forEach(x => x.setAttribute('aria-selected', x === b));
    render();
  });

  const card = f => `<button type="button" class="card${escolhidas.has(f[0]) ? ' escolhida' : ''}" data-c="${f[0]}" aria-label="FP. ${f[0]}, ${f[1]}">
      <span class="moldura"><img src="${src(f[0])}" alt="" width="560" height="560" draggable="false">
      <span class="cod"><b>FP. ${f[0]}</b><small>${f[1]}</small></span><span class="selo" aria-hidden="true">✓</span></span></button>`;

  function render() {
    lista = grupo === 'todas' ? F : F.filter(f => f[2] === grupo);
    grade.innerHTML = lista.slice(0, mostrando).map(card).join('');
    const resta = lista.length - mostrando;
    mais.hidden = resta <= 0;
    mais.textContent = `Ver mais ${Math.min(PASSO, resta)}`;
  }
  mais.addEventListener('click', () => {
    const de = mostrando; mostrando += PASSO;
    grade.insertAdjacentHTML('beforeend', lista.slice(de, mostrando).map(card).join(''));
    const resta = lista.length - mostrando;
    mais.hidden = resta <= 0; mais.textContent = `Ver mais ${Math.min(PASSO, resta)}`;
  });
  grade.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) abrir(c.dataset.c); });
  render();

  /* ---------- escolha de cores ---------- */
  const barra = $('#escolha'), inCores = $('[name="cores"]');
  const texto = () => [...escolhidas].sort().map(c => `FP. ${c}`).join(', ');
  function atualiza() {
    const n = escolhidas.size;
    barra.hidden = n === 0;
    $('#esc-n').textContent = n;
    $('#esc-txt').textContent = n === 1 ? 'cor escolhida' : 'cores escolhidas';
    $('#esc-cods').textContent = texto();
    inCores.value = texto();
    $$('.card', grade).forEach(c => c.classList.toggle('escolhida', escolhidas.has(c.dataset.c)));
    $('#lb-esc').textContent = escolhidas.has(lbCod) ? 'Escolhida ✓' : 'Escolher';
  }
  $('#esc-limpar').addEventListener('click', () => { escolhidas.clear(); atualiza(); });
  inCores.addEventListener('change', () => {
    escolhidas.clear();
    (inCores.value.match(/\d{1,3}/g) || []).forEach(n => { const c = n.padStart(3, '0'); if (porCod[c]) escolhidas.add(c); });
    atualiza(); inCores.value = inCores.value; // mantém o que foi digitado
  });

  /* ---------- lightbox ---------- */
  const lb = $('#lb');
  let lbCod = null, ultimoFoco = null;
  function abrir(c) {
    lbCod = c; const f = porCod[c];
    $('#lb-img').src = src(c);
    $('#lb-img').alt = `Forminha FP. ${c}, ${f[1]}`;
    $('#lb-cod').textContent = `FP. ${c}`;
    $('#lb-nome').textContent = f[1];
    $('#lb-esc').textContent = escolhidas.has(c) ? 'Escolhida ✓' : 'Escolher';
    if (lb.hidden) { ultimoFoco = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-x').focus(); }
  }
  function fechar() { lb.hidden = true; document.body.style.overflow = ''; ultimoFoco && ultimoFoco.focus && ultimoFoco.focus({ preventScroll: true }); }
  const navLb = d => {
    const arr = lista.some(f => f[0] === lbCod) ? lista : F;
    const i = arr.findIndex(f => f[0] === lbCod);
    abrir(arr[(i + d + arr.length) % arr.length][0]);
  };
  lb.addEventListener('click', e => { if (e.target.closest('[data-fecha]')) fechar(); });
  $('.lb-ant').addEventListener('click', () => navLb(-1));
  $('.lb-prox').addEventListener('click', () => navLb(1));
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'ArrowLeft') navLb(-1);
    if (e.key === 'ArrowRight') navLb(1);
  });
  $('#lb-esc').addEventListener('click', () => {
    escolhidas.has(lbCod) ? escolhidas.delete(lbCod) : escolhidas.add(lbCod);
    atualiza();
  });
  $('#lb-quero').addEventListener('click', () => {
    escolhidas.add(lbCod); atualiza(); fechar();
    const ideia = $('[name="ideia"]');
    const f = porCod[lbCod];
    if (!ideia.value.includes(`FP. ${lbCod}`)) ideia.value = (ideia.value ? ideia.value + '\n' : '') + `Gostei da FP. ${lbCod} (${f[1]}).`;
    $('#form').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  });

  /* ---------- formulário → WhatsApp ---------- */
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const nome = (fd.get('nome') || '').trim();
    const erro = $('.erro', form);
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    const data = fd.get('data') ? fd.get('data').split('-').reverse().join('/') : '';
    const L = [`Olá, Fabi! Sou *${nome}* e quero um orçamento.`, ''];
    const add = (k, v) => { if (v) L.push(`*${k}:* ${v}`); };
    add('Ocasião', fd.get('ocasiao'));
    add('Preciso de', fd.getAll('produto').join(', '));
    add('Cores', (fd.get('cores') || '').trim());
    add('Quantidade', fd.get('qtd'));
    add('Data da festa', data);
    add('Cidade', (fd.get('cidade') || '').trim());
    const ideia = (fd.get('ideia') || '').trim();
    if (ideia) L.push('', `*Ideia:* ${ideia}`);
    L.push('', '(pedido enviado pelo site)');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(L.join('\n'))}`, '_blank', 'noopener');
  });
  form.nome.addEventListener('input', () => { if (form.nome.value.trim()) $('.erro', form).hidden = true; });

  /* ---------- entrada ao rolar ---------- */
  if (!reduz && 'IntersectionObserver' in window) {
    const els = $$('.sec h2, .lead, .quadro, .item, .passos li, .form, .sobre-foto, .sobre-txt, .contato li');
    els.forEach(el => el.classList.add('rev'));
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  }
})();
