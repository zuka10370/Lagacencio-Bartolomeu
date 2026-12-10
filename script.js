// Menu mobile
const links = document.querySelector('.links');
document.querySelector('.burger').onclick = () => links.classList.toggle('open');

// Animação ao aparecer
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .1 });
document.querySelectorAll('.block,.comp,.photos img,.names div,.mentors div,.course')
  .forEach(el => { el.classList.add('reveal'); io.observe(el); });

// ---------- Janela para ver imagens (Placa, Código, Cartaz) ----------
const lb = document.getElementById('lightbox');
if (lb) {
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbClose = lb.querySelector('.lb-close');
  let lastBtn = null;
  const closeLb = () => {
    lb.hidden = true; lbImg.removeAttribute('src'); document.body.style.overflow = '';
    if (lastBtn) lastBtn.focus();
  };
  document.querySelectorAll('[data-img]').forEach(b => b.addEventListener('click', () => {
    lastBtn = b;
    lbImg.src = b.dataset.img; lbImg.alt = b.dataset.title;
    lbTitle.textContent = b.dataset.title;
    lb.hidden = false; document.body.style.overflow = 'hidden'; lbClose.focus();
  }));
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
}

// ---------- Simulador SafeBridge (só na página Início) ----------
const vehicle = document.getElementById('vehicle');
if (vehicle) {
  const barrier = document.getElementById('barrier');
  const beam = document.getElementById('beam');
  const status = document.getElementById('status');
  const buttons = document.querySelectorAll('[data-v]');
  const L = { r: document.getElementById('tl-r'), a: document.getElementById('tl-a'), g: document.getElementById('tl-g') };
  const OFF = { r: '#4b1c1c', a: '#4b3a12', g: '#14361f' };
  const ON = { r: '#ef4444', a: '#f59e0b', g: '#22c55e' };

  const SHAPES = {
    car: `<g>
      <rect x="-88" y="178" width="88" height="20" rx="6" fill="#2563eb"/>
      <path d="M-72 178 L-60 160 L-28 160 L-14 178 Z" fill="#2563eb"/>
      <path d="M-66 177 L-57 164 L-45 164 L-45 177 Z M-41 177 L-41 164 L-30 164 L-20 177 Z" fill="#bfdbfe"/>
      <circle cx="-68" cy="199" r="8" fill="#111"/><circle cx="-20" cy="199" r="8" fill="#111"/>
      <rect x="-4" y="184" width="4" height="5" fill="#fde047"/></g>`,
    truck: `<g>
      <rect x="-160" y="128" width="112" height="68" rx="4" fill="#e5e7eb" stroke="#9ca3af"/>
      <text x="-104" y="168" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="14" fill="#6b7280">PESADO</text>
      <path d="M-46 196 L-46 150 L-18 150 L0 172 L0 196 Z" fill="#dc2626"/>
      <path d="M-40 168 L-40 156 L-20 156 L-10 168 Z" fill="#bfdbfe"/>
      <circle cx="-140" cy="199" r="9" fill="#111"/><circle cx="-115" cy="199" r="9" fill="#111"/><circle cx="-24" cy="199" r="9" fill="#111"/>
      <rect x="-4" y="184" width="4" height="6" fill="#fde047"/></g>`
  };

  let x = -200, busy = false;
  const setX = v => { x = v; vehicle.setAttribute('transform', `translate(${v},0)`); };
  const light = c => Object.keys(L).forEach(k => L[k].setAttribute('fill', k === c ? ON[k] : OFF[k]));
  const say = (t, cls = '') => { status.className = 'sim-status ' + cls; status.innerHTML = '<b>Estado:</b> <span>' + t + '</span>'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // velocidade em "px por frame a 60fps", convertida para tempo real
  const moveTo = (target, speed = 3) => new Promise(res => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now(), dt = Math.min(100, now - last); last = now;
      setX(Math.min(target, x + speed * 60 * dt / 1000));
      if (x >= target) { clearInterval(id); res(); }
    }, 16);
  });
  const beamOn = on => { beam.setAttribute('stroke', on ? '#ef4444' : '#22c55e'); beam.setAttribute('opacity', on ? 1 : .7); };

  light('g'); barrier.classList.add('open'); beamOn(false); setX(-200);

  async function run(type) {
    if (busy) return; busy = true; buttons.forEach(b => b.disabled = true);
    vehicle.innerHTML = SHAPES[type]; setX(-200);
    say('Veículo em aproximação…');
    await moveTo(300);
    beamOn(true);
    if (type === 'car') {
      say('Veículo ligeiro detetado · altura permitida, passagem autorizada', 'ok');
      await moveTo(1100, 3.5);
    } else {
      say('Veículo com altura excessiva detetado! Semáforo a mudar…', 'warn');
      light('a'); await moveTo(330, 1.2); await wait(700);
      light('r'); barrier.classList.remove('open');
      say('🚫 Acesso bloqueado · cancela fechada, luz vermelha e alerta sonoro', 'warn');
      await wait(3200);
      say('O veículo não pode passar a ponte · inverte a marcha', 'warn');
      // recua e sai
      await new Promise(res => {
        const id = setInterval(() => { setX(x - 3); if (x < -200) { clearInterval(id); res(); } }, 16);
      });
      barrier.classList.add('open'); await wait(900); light('g');
    }
    beamOn(false);
    say('Sistema pronto · semáforo verde');
    setX(-200); busy = false; buttons.forEach(b => b.disabled = false);
  }
  buttons.forEach(b => b.onclick = () => run(b.dataset.v));
}
