import { criarMuro, escreverNoMapa, pintarNoMapa } from './muro.js';
import { DESENHOS } from './desenhos.js';
import { montarAlavanca, montarCena, montarFilme } from './cena.js';

const RAMOS = {
  barbearia: { placa: 'BARBEARIA', nome: 'Sua barbearia', frase: 'Corte e barba com hora marcada', lista: 'Serviços', itens: ['Corte', 'Barba', 'Corte e barba'], foto: 'Foto da sua barbearia', cor: 'tinta', pedido: 'Quero marcar' },
  lanchonete: { placa: 'LANCHONETE', nome: 'Sua lanchonete', frase: 'Escolha e peça sem sair do lugar', lista: 'Cardápio', itens: ['Lanche da casa', 'Porção de batata', 'Suco natural'], foto: 'Foto do seu lanche', cor: 'tijolo', pedido: 'Quero pedir' },
  oficina: { placa: 'OFICINA', nome: 'Sua oficina', frase: 'Conte o problema antes de trazer o carro', lista: 'Serviços', itens: ['Revisão', 'Freios', 'Troca de óleo'], foto: 'Foto da sua oficina', cor: 'azul', pedido: 'Preciso de' },
  confeitaria: { placa: 'CONFEITARIA', nome: 'Sua confeitaria', frase: 'Bolos e doces por encomenda', lista: 'Encomendas', itens: ['Bolo de festa', 'Docinhos', 'Torta'], foto: 'Foto do seu bolo', cor: 'tijolo', pedido: 'Quero encomendar' },
  salao: { placa: 'SALÃO', nome: 'Seu salão', frase: 'Escolha o serviço e marque seu horário', lista: 'Serviços', itens: ['Corte', 'Escova', 'Unhas'], foto: 'Foto do seu salão', cor: 'cafe', pedido: 'Quero marcar' },
  pedreiro: { placa: 'PEDREIRO', nome: 'Seu nome', frase: 'Peça um orçamento para a sua obra', lista: 'Serviços', itens: ['Reforma', 'Piso e azulejo', 'Pintura'], foto: 'Foto de uma obra sua', cor: 'cafe', pedido: 'Quero orçamento de' },
  empresa: { placa: 'SUA EMPRESA', nome: 'Sua empresa', frase: 'O que você faz, dito em uma linha', lista: 'Serviços', itens: ['Primeiro serviço', 'Segundo serviço', 'Terceiro serviço'], foto: 'Foto do seu trabalho', cor: 'azul', pedido: 'Quero saber sobre' }
};
const CORES = { tinta: '#1c1d20', tijolo: '#9c2f1f', azul: '#1d4f86', cafe: '#6b4423' };
const PARTES = { foto: 'foto', lista: 'lista com o que você faz', horario: 'horário', mapa: 'mapa', whatsapp: 'botão de WhatsApp' };
const LETRAS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÁÃÇÉÍÓÕ';
const VAO = 11;
const EMAIL = 'contato.abnerbolandim@gmail.com';

const $ = (s, em = document) => em.querySelector(s);
const $$ = (s, em = document) => [...em.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const vibrar = (ms = 8) => navigator.vibrate?.(ms);

function criarPlacas(alvo, tamanho) {
  const casas = Array.from({ length: tamanho }, () => {
    const el = document.createElement('i');
    el.className = 'casa';
    el.dataset.cima = el.dataset.baixo = ' ';
    alvo.append(el);
    return { el, letra: ' ' };
  });
  let relogios = [];
  const virar = (casa, letra) => {
    const antes = casa.letra;
    casa.letra = letra;
    casa.el.dataset.cima = letra;
    const queda = document.createElement('i');
    queda.className = 'queda';
    queda.dataset.letra = antes;
    casa.el.replaceChildren(queda);
    relogios.push(setTimeout(() => {
      casa.el.dataset.baixo = letra;
      queda.remove();
    }, 70));
  };
  return (texto) => {
    relogios.forEach(clearTimeout);
    relogios = [];
    const letras = [...texto.padEnd(tamanho)].slice(0, tamanho);
    casas.forEach((casa, i) => {
      casa.el.replaceChildren();
      casa.el.dataset.baixo = casa.letra;
      if (calmo.matches) {
        casa.letra = casa.el.dataset.cima = casa.el.dataset.baixo = letras[i];
        return;
      }
      if (casa.letra === letras[i]) return;
      const passos = 4 + ((i * 3) % 6);
      const fim = Math.max(0, LETRAS.indexOf(letras[i]));
      for (let k = 1; k <= passos; k++) {
        const letra = k === passos ? letras[i] : LETRAS[(fim - passos + k + LETRAS.length) % LETRAS.length];
        relogios.push(setTimeout(virar, i * 35 + k * 75, casa, letra));
      }
    });
  };
}

const placasDoTitulo = criarPlacas($('#placas'), VAO);
const som = { ligado: false, contexto: null, ultimo: 0 };
function estalo() {
  if (!som.ligado) return;
  const t = som.contexto.currentTime;
  if (t - som.ultimo < 0.016) return;
  som.ultimo = t;
  const fonte = som.contexto.createBufferSource();
  fonte.buffer = som.ruido;
  fonte.playbackRate.value = 0.8 + Math.random() * 0.5;
  const filtro = som.contexto.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = 1500 + Math.random() * 1400;
  const volume = som.contexto.createGain();
  volume.gain.value = 0.09;
  fonte.connect(filtro).connect(volume).connect(som.contexto.destination);
  fonte.start();
}
function ligarSom() {
  som.contexto ??= new AudioContext();
  som.contexto.resume();
  if (!som.ruido) {
    som.ruido = som.contexto.createBuffer(1, som.contexto.sampleRate * 0.025, som.contexto.sampleRate);
    const onda = som.ruido.getChannelData(0);
    for (let i = 0; i < onda.length; i++) onda[i] = (Math.random() * 2 - 1) * (1 - i / onda.length) ** 6;
  }
  som.ligado = true;
}

let muro = null;
let ramoNoMuro = 'barbearia';
let tique = 0;
function quebrarNome(nome, largura, maximo) {
  return nome.split(' ').reduce((l, p) => {
    if (l.length && `${l.at(-1)} ${p}`.length <= largura) l[l.length - 1] += ` ${p}`;
    else {
      const solta = l.at(-1)?.match(/^(.+) (e|de|do|da|dos|das|&)$/i);
      const junto = solta ? `${solta[2]} ${p}` : p;
      if (solta && junto.length <= largura) {
        l[l.length - 1] = solta[1];
        l.push(junto);
      } else l.push(p.slice(0, largura));
    }
    return l;
  }, []).slice(0, maximo);
}
const desenharRamo = (ramo, n) => (colunas, linhas) => {
  const mapa = [];
  const largo = colunas > 24;
  const coluna = largo ? 2 : Math.floor((colunas - 11) / 2);
  const meuNome = ramo === estado.ramo && estado.nome.trim();
  const nomes = meuNome ? quebrarNome(meuNome, largo ? 12 : 11, largo ? 4 : 3) : [RAMOS[ramo].placa];
  const extra = nomes.length - 1;
  const topo = largo ? Math.max(0, Math.floor((linhas - extra) / 2) - 2) : Math.max(0, Math.floor((linhas - 10 - extra) / 2));
  escreverNoMapa(mapa, colunas, 'Site para', coluna, topo, 1);
  nomes.forEach((n, i) => escreverNoMapa(mapa, colunas, n, coluna, topo + 1 + i, 2));
  if (largo && !meuNome) escreverNoMapa(mapa, colunas, 'na região', coluna, topo + 2, 1);
  pintarNoMapa(mapa, colunas, DESENHOS[ramo](n).slice(0, Math.max(0, largo ? linhas * 2 : (linhas - topo - 2 - extra) * 2)), largo ? 15 : coluna, largo ? Math.max(0, Math.floor((linhas - 8) / 2)) : topo + 2 + extra);
  return mapa;
};
function painel(placa, origem) {
  ramoNoMuro = Object.keys(RAMOS).find((r) => RAMOS[r].placa === placa);
  if (muro) muro.mostrar(desenharRamo(ramoNoMuro, tique), origem);
  else placasDoTitulo(placa);
}
const celular = $('#celular');
const rolo = $('#rolo');
const campoNome = $('#nome');
const estado = { ramo: 'barbearia', nome: '', cor: 'tinta', sem: new Set(), itens: new Set() };
let mexeu = false;

const nomeNaTela = () => estado.nome.trim() || RAMOS[estado.ramo].nome;
const emLista = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);

function mostrarParte(id) {
  if (id === 'whatsapp') return;
  const el = $(`[data-parte="${id}"]`, rolo);
  if (!el) return;
  setTimeout(() => rolo.scrollTo({ top: Math.max(0, el.offsetTop - 70), behavior: calmo.matches ? 'auto' : 'smooth' }), 180);
}

function escreverBotao() {
  const n = estado.itens.size;
  $('#chamar').textContent = n ? `Enviar ${n === 1 ? '1 item' : `${n} itens`} no WhatsApp` : 'Chamar no WhatsApp';
}

function fecharConversa(focar) {
  if ($('#conversa').hidden) return;
  $('#conversa').hidden = true;
  rolo.inert = false;
  $('#chamar').hidden = estado.sem.has('whatsapp');
  if (focar) $('#chamar').focus();
}

function abrirConversa() {
  const r = RAMOS[estado.ramo];
  const itens = [...estado.itens].map((i) => r.itens[i]);
  $('#fala').textContent = itens.length ? `Oi! Vi o site de vocês. ${r.pedido}: ${emLista(itens)}.` : 'Oi! Vi o site de vocês e queria saber mais.';
  $('#conversa').hidden = false;
  $('#chamar').hidden = true;
  rolo.inert = true;
  $('#voltar').focus({ preventScroll: true });
  vibrar();
}

function montarItens() {
  const r = RAMOS[estado.ramo];
  estado.itens.clear();
  $('#titulo-lista').textContent = r.lista;
  $('#itens').replaceChildren(...r.itens.map((nome, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = nome;
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      const marcado = !estado.itens.has(i);
      estado.itens[marcado ? 'add' : 'delete'](i);
      b.setAttribute('aria-pressed', marcado);
      vibrar();
      escreverBotao();
    };
    li.append(b);
    return li;
  }));
  escreverBotao();
}

function resumo() {
  const tem = Object.keys(PARTES).filter((p) => !estado.sem.has(p)).map((p) => PARTES[p]);
  const r = RAMOS[estado.ramo];
  return [
    'Oi, Abner! Montei uma ideia de site na sua página.',
    '',
    `Negócio: ${estado.nome.trim() || '(ainda não escrevi o nome)'}`,
    `Ramo: ${estado.ramo === 'empresa' ? 'outro' : r.placa.toLowerCase()}`,
    `Quero no site: ${tem.length ? emLista(tem) : 'ainda não sei'}`
  ].join('\n');
}

function link() {
  const u = new URL('/sites', location.origin);
  u.searchParams.set('ramo', estado.ramo);
  if (estado.nome.trim()) u.searchParams.set('nome', estado.nome.trim());
  if (estado.cor !== RAMOS[estado.ramo].cor) u.searchParams.set('cor', estado.cor);
  if (estado.sem.size) u.searchParams.set('sem', [...estado.sem].join('.'));
  return estado.nome.trim() ? `${u}` : `${u}#montar`;
}

function atualizar() {
  const r = RAMOS[estado.ramo];
  $$('[data-nome]').forEach((el) => { el.textContent = nomeNaTela(); });
  $('#frase').textContent = r.frase;
  $('[data-frase]').textContent = r.frase;
  $('.conjunto').style.setProperty('--marca', CORES[estado.cor]);
  $('#cena-itens').replaceChildren(...r.itens.map((i) => Object.assign(document.createElement('p'), { textContent: i })));
  if (noAr) mostrarFim();
  $('#rotulo-foto').textContent = r.foto;
  celular.style.setProperty('--marca', CORES[estado.cor]);
  $$('[name=ramo]').forEach((i) => { i.checked = i.value === estado.ramo; });
  $$('[name=cor]').forEach((i) => { i.checked = i.value === estado.cor; });
  $$('[data-liga]').forEach((b) => b.setAttribute('aria-checked', !estado.sem.has(b.dataset.liga)));
  $$('[data-parte]', celular).forEach((el) => {
    const fora = estado.sem.has(el.dataset.parte);
    el.classList.toggle('fora', fora);
    el.inert = fora;
  });
  $('#chamar').hidden = estado.sem.has('whatsapp') || !$('#conversa').hidden;
  $('#vazio').hidden = estado.sem.size < Object.keys(PARTES).length;
  $('#mandar').href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Quero um site${estado.nome.trim() ? ` para ${estado.nome.trim()}` : ''}`)}&body=${encodeURIComponent(resumo())}`;
}

function trocarRamo(ramo, origem) {
  estado.ramo = ramo;
  estado.cor = RAMOS[ramo].cor;
  fecharConversa();
  montarItens();
  painel(RAMOS[ramo].placa, origem);
  atualizar();
}

const depoisDe = (ramo) => {
  const ids = Object.keys(RAMOS);
  return ids[(ids.indexOf(ramo) + 1) % ids.length];
};
function proximo(origem) {
  trocarRamo(depoisDe(muro ? ramoNoMuro : estado.ramo), origem);
}

async function copiar(botao, texto) {
  const antes = botao.dataset.texto ??= botao.textContent;
  const aviso = await navigator.clipboard.writeText(texto).then(() => 'Copiado', () => 'Não deu para copiar');
  botao.textContent = aviso;
  $('#aviso').textContent = aviso;
  clearTimeout(botao.relogio);
  botao.relogio = setTimeout(() => {
    botao.textContent = antes;
    $('#aviso').textContent = '';
  }, 2200);
}

const url = new URLSearchParams(location.search);
if (Object.hasOwn(RAMOS, url.get('ramo') ?? '')) estado.ramo = url.get('ramo');
estado.nome = (url.get('nome') ?? '').replace(/\s+/g, ' ').trim().slice(0, 32);
estado.cor = Object.hasOwn(CORES, url.get('cor') ?? '') ? url.get('cor') : RAMOS[estado.ramo].cor;
(url.get('sem') ?? '').split('.').filter((p) => Object.hasOwn(PARTES, p)).forEach((p) => estado.sem.add(p));
campoNome.value = estado.nome;
if (estado.nome) {
  $('#para').textContent = `Uma ideia para ${estado.nome}`;
  $('#para').hidden = false;
}

document.documentElement.classList.add('viva');
let noAr = false;
let muroFim = null;
let autoplay = !calmo.matches;
const desenharFim = (colunas, linhas) => {
  const mapa = [];
  const meio = Math.floor(linhas / 2);
  const centro = (texto, linha, cor) => escreverNoMapa(mapa, colunas, texto, Math.floor((colunas - texto.length) / 2), linha, cor);
  if (!noAr) {
    centro('Puxe a', meio - 1, 1);
    centro('alavanca', meio, 2);
    return mapa;
  }
  for (let x = 0; x < colunas; x++) for (const y of [0, linhas - 1]) pintarNoMapa(mapa, colunas, [x % 2 ? 'A' : 'O', x % 2 ? 'O' : 'A'], x, y);
  const linhasDoNome = quebrarNome(nomeNaTela(), colunas - 2, Math.max(1, linhas - 3));
  const topo = Math.max(1, Math.floor((linhas - linhasDoNome.length - 1) / 2));
  linhasDoNome.forEach((n, i) => centro(n, topo + i, 1));
  centro('no ar', topo + linhasDoNome.length, 2);
  return mapa;
};
const mostrarFim = (origem) => muroFim?.mostrar(desenharFim, origem);
montarItens();
atualizar();
montarCena($('#cena'));
Promise.all([document.fonts.load('800 40px Placa'), document.fonts.ready]).then(() => {
  try {
    muro = criarMuro($('#tela-muro'), { aoVirar: estalo });
    if (muro) document.documentElement.classList.add('com-muro');
  } catch (e) {
    console.warn(e.message);
    muro = null;
  }
  if (!muro) document.documentElement.classList.remove('com-muro');
  painel(RAMOS[estado.ramo].placa, { x: 0.15, y: 0.3 });
  $('#pausar').hidden = calmo.matches;
  $('.comando-final').hidden = !muro;
  if (!muro) return;
  const area = $('#tela-muro');
  area.onpointermove = (e) => muro.apontar(e.clientX, e.clientY, e.pointerType === 'mouse');
  area.onpointerleave = muro.soltar;
  area.onclick = (e) => {
    const c = area.getBoundingClientRect();
    parar();
    vibrar();
    proximo({ x: (e.clientX - c.left) / c.width, y: (e.clientY - c.top) / c.height });
  };
  setInterval(() => {
    if (!autoplay || document.hidden || !muro.visivel) return;
    tique += 1;
    if (tique % 7 === 0 && !estado.nome.trim()) painel(RAMOS[depoisDe(ramoNoMuro)].placa, { x: Math.random(), y: Math.random() });
    else muro.mostrar(desenharRamo(ramoNoMuro, tique), { pequeno: true });
  }, 900);
  new IntersectionObserver(([v], o) => {
    if (!v.isIntersecting) return;
    o.disconnect();
    try { muroFim = criarMuro($('#tela-fim'), { aoVirar: estalo }); } catch { muroFim = null; }
    $('.comando-final').hidden = !muroFim;
    mostrarFim({ x: 0.5, y: 0.5 });
    const fim = $('#tela-fim');
    fim.onpointermove = (e) => muroFim?.apontar(e.clientX, e.clientY, e.pointerType === 'mouse');
    fim.onpointerleave = () => muroFim?.soltar();
  }, { rootMargin: '60% 0px' }).observe($('#contato'));
});
function parar() {
  autoplay = false;
  $('#pausar').textContent = 'Continuar';
}
$('#pausar').onclick = () => {
  if (autoplay) return parar();
  autoplay = true;
  $('#pausar').textContent = 'Parar';
};
$('#som').onclick = () => {
  if (som.ligado) som.ligado = false;
  else ligarSom();
  $('#som').textContent = som.ligado ? 'Desligar som' : 'Ligar som';
  $('#som').setAttribute('aria-pressed', som.ligado);
};
montarAlavanca($('#alavanca'), (ligada) => {
  noAr = ligada;
  vibrar(ligada ? 30 : 10);
  $('#contato').classList.toggle('no-ar', ligada);
  $('#aviso-fim').textContent = ligada ? `${nomeNaTela()} no ar` : '';
  mostrarFim({ x: 1, y: 0.5 });
});
const etapas = [[0, 'Paredes'], [0.19, 'Telhado'], [0.35, 'Azulejo'], [0.54, 'Acabamento'], [0.725, 'Do seu jeito'], [0.925, 'Casa pronta']];
const emPe = matchMedia('(max-width: 48rem) and (orientation: portrait)').matches;
const placasDaEtapa = criarPlacas($('#etapa'), 12);
let etapa = -1;
const temFilme = montarFilme($('#trilho'), $('#filme'), {
  video: `/sites-arquivos/casa-${emPe ? 'celular' : 'computador'}.bin`,
  fotos: {
    total: emPe ? 40 : 71,
    medida: emPe ? [515, 850] : [960, 540],
    caminho: (i) => `/sites-arquivos/casa${emPe ? '-celular' : ''}/${String(i).padStart(2, '0')}.webp`
  },
  aoMudar: (p) => {
    const nova = etapas.findLastIndex(([quadro]) => p >= quadro);
    if (nova === etapa) return;
    etapa = nova;
    placasDaEtapa(etapas[nova][1].toUpperCase());
  }
});
document.documentElement.classList.toggle('com-filme', temFilme);
document.documentElement.classList.toggle('filme-em-pe', temFilme && emPe);

const cobertas = new Set([$('.abertura')]);
const guarda = new IntersectionObserver((vistas) => {
  vistas.forEach((v) => cobertas[v.isIntersecting ? 'add' : 'delete'](v.target));
  $('#atalho').classList.toggle('a-mao', !cobertas.size);
}, { rootMargin: '0px 0px -25% 0px' });
[$('.abertura'), $('#montar'), $('#contato')].forEach((s) => guarda.observe(s));

$('#girar').onclick = () => { mexeu = true; parar(); vibrar(); proximo(); };
$$('[name=ramo]').forEach((i) => { i.onchange = () => { mexeu = true; parar(); vibrar(); trocarRamo(i.value); rolo.scrollTo({ top: 0 }); }; });
$$('[name=cor]').forEach((i) => { i.onchange = () => { mexeu = true; estado.cor = i.value; vibrar(); atualizar(); }; });
campoNome.oninput = () => { mexeu = true; estado.nome = campoNome.value.slice(0, 32); atualizar(); };
$$('[data-liga]').forEach((b) => {
  b.onclick = () => {
    mexeu = true;
    const p = b.dataset.liga;
    const ligar = estado.sem.has(p);
    estado.sem[ligar ? 'delete' : 'add'](p);
    fecharConversa();
    vibrar(12);
    atualizar();
    if (ligar) mostrarParte(p);
  };
});
$('#chamar').onclick = () => { mexeu = true; abrirConversa(); };
$('#voltar').onclick = () => fecharConversa(true);
$('#conversa').onkeydown = (e) => { if (e.key === 'Escape') fecharConversa(true); };
$('#copiar').onclick = (e) => copiar(e.currentTarget, resumo());
$('#copiar-link').onclick = (e) => copiar(e.currentTarget, link());

let fotoAtual;
$('#foto').onchange = (e) => {
  const [arquivo] = e.target.files;
  if (!arquivo) return;
  const nova = URL.createObjectURL(arquivo);
  const img = $('#foto-tela');
  img.onload = () => {
    if (fotoAtual) URL.revokeObjectURL(fotoAtual);
    fotoAtual = nova;
    img.hidden = false;
    $('#rotulo-foto').hidden = true;
    $('#aviso-foto').textContent = 'A foto fica só no seu aparelho. Nada é enviado.';
  };
  img.onerror = () => {
    URL.revokeObjectURL(nova);
    if (fotoAtual) img.src = fotoAtual;
    $('#aviso-foto').textContent = 'Não consegui abrir esse arquivo. Tente uma foto em JPG ou PNG.';
  };
  img.src = nova;
  mexeu = true;
};


const olheiro = new IntersectionObserver((vistos) => {
  vistos.filter((v) => v.isIntersecting).forEach(({ target }) => {
    olheiro.unobserve(target);
    target.classList.add('chegou');
    target.girar?.();
  });
}, { threshold: 0.6 });
$$('.tabela li').forEach((li) => {
  const b = $('b', li);
  const palavras = b.textContent.toUpperCase().split(' ');
  const real = document.createElement('span');
  real.className = 'so-leitor';
  real.textContent = b.textContent;
  const grupos = palavras.map((p) => {
    const g = document.createElement('span');
    g.className = 'palavra';
    g.ariaHidden = 'true';
    return { g, vira: criarPlacas(g, p.length), p };
  });
  b.replaceChildren(real, ...grupos.map((x) => x.g));
  li.girar = () => grupos.forEach((x) => x.vira(x.p));
  olheiro.observe(li);
});
