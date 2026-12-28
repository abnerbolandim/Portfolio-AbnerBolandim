const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const entre = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const sair = (p) => 1 - (1 - p) ** 3;
const encaixar = (p) => (p >= 1 ? 1 : 1 + 1.9 * (p - 1) ** 3 + 0.9 * (p - 1) ** 2);

export function acompanharRolagem(el, fazer, firmeza = 14) {
  let alvo = 0;
  let valor = -1;
  let embalo = 0;
  let antes = 0;
  let quadro = 0;
  let perto = false;
  const medir = () => {
    const c = el.getBoundingClientRect();
    alvo = entre(-c.top, 0, Math.max(1, c.height - innerHeight));
  };
  const andar = (agora) => {
    quadro = 0;
    const dt = Math.min(0.05, antes ? (agora - antes) / 1000 : 1 / 60);
    antes = agora;
    if (valor < 0) valor = alvo;
    const distancia = valor - alvo;
    const puxao = (embalo + firmeza * distancia) * dt;
    const freio = Math.exp(-firmeza * dt);
    valor = alvo + (distancia + puxao) * freio;
    embalo = (embalo - firmeza * puxao) * freio;
    if (Math.abs(alvo - valor) < 0.0004 && Math.abs(embalo) < 0.002) {
      valor = alvo;
      embalo = 0;
    }
    fazer(valor);
    if (valor !== alvo) quadro = requestAnimationFrame(andar);
    else antes = 0;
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
  const role = cena.querySelector('.role');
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
    role.style.opacity = 1 - entre(p, 0.03, 0.09);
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

function abrirVideo(endereco, aoChegar, aoQuebrar) {
  if (!('VideoDecoder' in window) || !('createImageBitmap' in window) || !('Worker' in window)) return Promise.resolve(null);
  return new Promise((resolver) => {
    const ajudante = new Worker('/sites-arquivos/filme.js');
    let quadros = null;
    const quebrar = () => {
      ajudante.terminate();
      quadros?.forEach((q) => q?.close());
      if (quadros) aoQuebrar();
      else resolver(null);
    };
    ajudante.onerror = quebrar;
    ajudante.onmessage = ({ data }) => {
      if (data.quebrou) return quebrar();
      if (data.medida) {
        quadros = new Array(data.total).fill(null);
        return resolver({
          total: data.total,
          medida: data.medida,
          pegar: (n) => quadros[n],
          ir: (n) => ajudante.postMessage({ ir: n })
        });
      }
      data.soltar?.forEach((n) => {
        quadros[n]?.close();
        quadros[n] = null;
      });
      if (!data.quadro) return;
      quadros[data.n]?.close();
      quadros[data.n] = data.quadro;
      aoChegar();
    };
    ajudante.postMessage({ endereco: new URL(endereco, location.href).href, mouse: matchMedia('(pointer: fine)').matches });
  });
}

async function abrirFotos({ total, caminho, medida }, aoChegar) {
  const quadros = new Array(total).fill(null);
  const ordem = [...Array(total).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b);
  const buscar = async () => {
    while (ordem.length) {
      const i = ordem.shift();
      const img = new Image();
      img.src = caminho(i);
      await img.decode().then(() => { quadros[i] = img; aoChegar(); }, () => {});
    }
  };
  for (let i = 0; i < 4; i++) buscar();
  return { total, medida, pegar: (n) => quadros[n], ir() {} };
}

export function montarFilme(trilho, tela, { video, fotos, aoMudar }) {
  if (calmo.matches || navigator.connection?.saveData) return false;
  const c = tela.getContext('2d', { alpha: false });
  let fonte = null;
  let parte = 0;
  let ultimo = null;
  let pedido = -1;
  const pintar = () => {
    if (!fonte) return;
    const n = Math.round(parte * (fonte.total - 1));
    let achado = null;
    for (let d = 0; d < fonte.total && !achado; d++) achado = fonte.pegar(n - d) ?? fonte.pegar(n + d);
    if (!achado || achado === ultimo) return;
    ultimo = achado;
    c.drawImage(achado, 0, 0, tela.width, tela.height);
    tela.classList.add('pronta');
  };
  const usar = (nova) => {
    fonte = nova;
    ultimo = null;
    pedido = -1;
    [tela.width, tela.height] = nova.medida;
  };
  const usarFotos = async () => {
    usar(await abrirFotos(fotos, pintar));
    andar();
  };
  const andar = () => {
    if (!fonte) return;
    pintar();
    const n = Math.round(parte * (fonte.total - 1));
    if (n === pedido) return;
    pedido = n;
    fonte.ir(n);
  };
  new IntersectionObserver(async ([v], o) => {
    if (!v.isIntersecting) return;
    o.disconnect();
    const capa = new Image();
    capa.src = fotos.caminho(0);
    capa.decode().then(() => {
      if (ultimo) return;
      if (!fonte) [tela.width, tela.height] = fotos.medida;
      c.drawImage(capa, 0, 0, tela.width, tela.height);
      tela.classList.add('pronta');
    }, () => {});
    const nova = await abrirVideo(video, pintar, usarFotos).catch(() => null);
    if (!nova) return usarFotos();
    usar(nova);
    andar();
  }, { rootMargin: '120% 0px' }).observe(trilho);
  acompanharRolagem(trilho, (p) => {
    parte = entre(p, 0.04, 0.94);
    andar();
    aoMudar(parte);
  }, matchMedia('(pointer: fine)').matches ? 6 : 14);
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
