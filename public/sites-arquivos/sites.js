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

const painel = criarPlacas($('#placas'), VAO);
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
  return `${u}#montar`;
}

function atualizar() {
  const r = RAMOS[estado.ramo];
  $$('[data-nome]').forEach((el) => { el.textContent = nomeNaTela(); });
  $('#frase').textContent = r.frase;
  $('#rotulo-foto').textContent = r.foto;
  celular.style.setProperty('--marca', CORES[estado.cor]);
  $$('[name=ramo]').forEach((i) => { i.checked = i.value === estado.ramo; });
  $$('[name=cor]').forEach((i) => { i.checked = i.value === estado.cor; });
  $$('[role=switch]').forEach((b) => b.setAttribute('aria-checked', !estado.sem.has(b.dataset.liga)));
  $$('[data-parte]', celular).forEach((el) => {
    const fora = estado.sem.has(el.dataset.parte);
    el.classList.toggle('fora', fora);
    el.inert = fora;
  });
  $('#chamar').hidden = estado.sem.has('whatsapp') || !$('#conversa').hidden;
  $('#vazio').hidden = estado.sem.size < Object.keys(PARTES).length;
  $('#mandar').href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Quero um site${estado.nome.trim() ? ` para ${estado.nome.trim()}` : ''}`)}&body=${encodeURIComponent(resumo())}`;
}

function trocarRamo(ramo) {
  estado.ramo = ramo;
  estado.cor = RAMOS[ramo].cor;
  fecharConversa();
  montarItens();
  painel(RAMOS[ramo].placa);
  atualizar();
}

function proximo() {
  const ids = Object.keys(RAMOS);
  trocarRamo(ids[(ids.indexOf(estado.ramo) + 1) % ids.length]);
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
montarItens();
atualizar();
document.fonts.ready.then(() => painel(RAMOS[estado.ramo].placa));

$('#girar').onclick = () => { mexeu = true; vibrar(); proximo(); };
$$('[name=ramo]').forEach((i) => { i.onchange = () => { mexeu = true; vibrar(); trocarRamo(i.value); rolo.scrollTo({ top: 0 }); }; });
$$('[name=cor]').forEach((i) => { i.onchange = () => { mexeu = true; estado.cor = i.value; vibrar(); atualizar(); }; });
campoNome.oninput = () => { mexeu = true; estado.nome = campoNome.value.slice(0, 32); atualizar(); };
$$('[role=switch]').forEach((b) => {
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

if (!location.search && !calmo.matches) setTimeout(() => { if (!mexeu && scrollY < innerHeight / 2) proximo(); }, 3200);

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
