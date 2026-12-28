const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const entre = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const sair = (p) => 1 - (1 - p) ** 3;
const encaixar = (p) => (p >= 1 ? 1 : 1 + 1.9 * (p - 1) ** 3 + 0.9 * (p - 1) ** 2);

export function acompanharRolagem(el, fazer) {
  let alvo = 0;
  let valor = -1;
  let quadro = 0;
  let perto = false;
  const medir = () => {
    const c = el.getBoundingClientRect();
    alvo = entre(-c.top, 0, Math.max(1, c.height - innerHeight));
  };
  const andar = () => {
    quadro = 0;
    valor = valor < 0 ? alvo : valor + (alvo - valor) * 0.16;
    if (Math.abs(alvo - valor) < 0.0006) valor = alvo;
    fazer(valor);
    if (valor !== alvo) quadro = requestAnimationFrame(andar);
  };
  const chamar = () => {
    if (!perto) return;
    medir();
    quadro ||= requestAnimationFrame(andar);
  };
  new IntersectionObserver(([v]) => {
    perto = v.isIntersecting;
    if (perto) chamar();
  }, { rootMargin: '30% 0px' }).observe(el);
  addEventListener('scroll', chamar, { passive: true });
  addEventListener('resize', chamar);
}

const PECAS = [
  ['topo', 0.08, 0.2, [2, -9, 5], [12, 16, -5]],
  ['foto', 0.14, 0.31, [-5, -1, 9], [-10, 24, -7]],
  ['frase', 0.25, 0.38, [9, -13, 6], [14, -20, 6]],
  ['lista', 0.34, 0.5, [-10, 7, 17], [8, 22, 5]],
  ['mapa', 0.46, 0.62, [5, -8, 11], [-12, -24, 8]],
  ['botao', 0.57, 0.73, [-3, 4, 20], [-16, 14, -6]]
];
const TOMBO = [48, -30];
const grau = Math.PI / 180;
const paraDentro = ([x, y, z]) => {
  const a = -TOMBO[0] * grau;
  const b = -TOMBO[1] * grau;
  const y1 = y * Math.cos(a) - z * Math.sin(a);
  return [x * Math.cos(b) - y1 * Math.sin(b), x * Math.sin(b) + y1 * Math.cos(b), y * Math.sin(a) + z * Math.cos(a)];
};
const PASSOS = [0.1, 0.32, 0.46, 0.58];

export function montarCena(cena) {
  const conjunto = cena.querySelector('.conjunto');
  const pecas = PECAS.map(([nome, a, b, de, giro]) => ({ el: conjunto.querySelector(`.p-${nome}`), a, b, de, giro }));
  const balao = conjunto.querySelector('.balao');
  const brilho = conjunto.querySelector('.reflexo');
  const passos = [...cena.querySelectorAll('.pecas li')];
  let ativo = -2;
  const desenhar = (p) => {
    const aperto = innerWidth < 960 ? 0.45 : 1;
    const g = 1 - sair(entre(p, 0.5, 0.88));
    const deriva = (p - 0.5) * 10;
    conjunto.style.transform = `rotateX(${TOMBO[0] * g}deg) rotateY(${deriva * g}deg) rotateZ(${TOMBO[1] * g}deg)`;
    pecas.forEach(({ el, a, b, de, giro }, i) => {
      const falta = 1 - encaixar(entre(p, a, b));
      const boia = Math.sin(p * 16 + i * 1.7) * 0.9;
      const [x, y, z] = paraDentro([de[0] * aperto, de[1] + boia, de[2]]);
      el.style.transform = `translate3d(${x * falta}em, ${y * falta}em, ${z * falta + 0.05}em) rotateZ(${-TOMBO[1] * falta}deg) rotateX(${(giro[0] - TOMBO[0] + boia * 5) * falta}deg) rotateY(${giro[1] * falta}deg) rotateZ(${giro[2] * falta}deg)`;
    });
    const chega = encaixar(entre(p, 0.8, 0.92));
    balao.style.opacity = entre(p, 0.8, 0.84);
    balao.style.transform = `translate3d(0, ${(chega - 1) * 5}em, ${4 * chega}em) scale(${0.7 + 0.3 * chega})`;
    brilho.style.transform = `translateX(${-160 + entre(p, 0.72, 0.96) * 320}%) skewX(-18deg)`;
    const novo = PASSOS.filter((x) => p >= x).length - 1;
    if (novo === ativo) return;
    ativo = novo;
    passos.forEach((li, i) => {
      li.classList.toggle('agora', i === Math.max(0, novo));
      li.classList.toggle('feito', i <= novo);
    });
  };
  if (calmo.matches) {
    desenhar(1);
    passos.forEach((li) => li.classList.add('agora', 'feito'));
    return;
  }
  desenhar(0);
  acompanharRolagem(cena, desenhar);
}

export function montarFilme(trilho, tela, { total, caminho, medida, aoMudar }) {
  if (calmo.matches || navigator.connection?.saveData) return false;
  [tela.width, tela.height] = medida;
  const c = tela.getContext('2d');
  const quadros = new Array(total).fill(null);
  let pedido = 0;
  let ultimo = -1;
  let comecou = false;
  const pintar = () => {
    let i = pedido;
    while (i >= 0 && !quadros[i]) i--;
    if (i < 0) i = quadros.findIndex(Boolean);
    if (i < 0) return;
    if (i === ultimo) return;
    ultimo = i;
    c.drawImage(quadros[i], 0, 0, tela.width, tela.height);
    tela.classList.add('pronta');
  };
  async function carregar() {
    if (comecou) return;
    comecou = true;
    const ordem = [...Array(total).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b);
    const buscar = async () => {
      while (ordem.length) {
        const i = ordem.shift();
        const img = new Image();
        img.src = caminho(i);
        await img.decode().then(() => { quadros[i] = img; ultimo = -1; pintar(); }, () => {});
      }
    };
    await Promise.all(Array.from({ length: 4 }, buscar));
  }
  new IntersectionObserver(([v], o) => {
    if (!v.isIntersecting) return;
    o.disconnect();
    carregar();
  }, { rootMargin: '120% 0px' }).observe(trilho);
  acompanharRolagem(trilho, (p) => {
    pedido = Math.round(entre(p, 0.04, 0.94) * (total - 1));
    pintar();
    aoMudar(entre(p, 0.04, 0.94));
  });
  return true;
}

export function montarAlavanca(botao, aoPuxar) {
  const haste = botao.querySelector('.haste');
  let ligada = false;
  let inicio = null;
  let arrastou = false;
  const por = (v) => { haste.style.transform = `rotateX(${-42 - v * 96}deg)`; };
  const trocar = (v) => {
    haste.classList.remove('solta');
    por(v ? 1 : 0);
    if (v === ligada) return;
    ligada = v;
    botao.setAttribute('aria-checked', v);
    aoPuxar(v);
  };
  por(0);
  botao.addEventListener('pointerdown', (e) => {
    inicio = e.clientY;
    arrastou = false;
    botao.setPointerCapture(e.pointerId);
  });
  botao.addEventListener('pointermove', (e) => {
    if (inicio === null) return;
    const d = (e.clientY - inicio) / 130;
    if (Math.abs(d) > 0.05) arrastou = true;
    if (!arrastou) return;
    haste.classList.add('solta');
    por(Math.min(1, Math.max(0, (ligada ? 1 : 0) + d)));
  });
  const largar = (e) => {
    if (inicio === null) return;
    const d = (e.clientY - inicio) / 130;
    inicio = null;
    if (arrastou) trocar((ligada ? 1 : 0) + d > 0.5);
  };
  botao.addEventListener('pointerup', largar);
  botao.addEventListener('pointercancel', () => { inicio = null; arrastou = false; trocar(ligada); });
  botao.addEventListener('click', () => {
    if (arrastou) { arrastou = false; return; }
    trocar(!ligada);
  });
}
