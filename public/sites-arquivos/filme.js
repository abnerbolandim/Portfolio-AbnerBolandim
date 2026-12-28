let dados = new Uint8Array(0);
let chegou = 0;
let leitura;
let video;
let posicoes = [];
let folga = 2;
let centro = 0;
let sentido = 1;
let ocupado = false;
const prontos = new Set();

const quebrar = () => postMessage({ quebrou: true });

async function receber() {
  const { done, value } = await leitura.read();
  if (done) return false;
  if (chegou + value.length > dados.length) {
    const maior = new Uint8Array(chegou + value.length);
    maior.set(dados.subarray(0, chegou));
    dados = maior;
  }
  dados.set(value, chegou);
  chegou += value.length;
  return true;
}

async function esperar(tamanho) {
  while (chegou < tamanho) if (!(await receber())) throw new Error('video incompleto');
}

const primeiro = (g) => g * video.grupo;
const fim = (g) => Math.min(posicoes.length, (g + 1) * video.grupo);
const baixado = (g) => posicoes[fim(g) - 1] + video.tamanhos[fim(g) - 1] <= chegou;

async function decodificar(g) {
  const copias = [];
  let erro = null;
  const leitor = new VideoDecoder({
    output: (f) => {
      const n = Math.round(f.timestamp / 1000);
      copias.push(createImageBitmap(f).then((quadro) => postMessage({ n, quadro }, [quadro])).finally(() => f.close()));
    },
    error: (e) => { erro = e; }
  });
  try {
    leitor.configure(video.config);
    for (let n = primeiro(g); n < fim(g); n++) {
      leitor.decode(new EncodedVideoChunk({ type: n % video.grupo ? 'delta' : 'key', timestamp: n * 1000, data: dados.subarray(posicoes[n], posicoes[n] + video.tamanhos[n]) }));
    }
    await leitor.flush();
    await Promise.all(copias);
    if (erro) throw erro;
  } finally {
    if (leitor.state !== 'closed') leitor.close();
  }
}

function soltarLonge() {
  const soltar = [];
  for (const g of prontos) {
    if (Math.abs(g - centro) <= folga) continue;
    for (let n = primeiro(g); n < fim(g); n++) soltar.push(n);
    prontos.delete(g);
  }
  if (soltar.length) postMessage({ soltar });
}

function proximo() {
  const grupos = Math.ceil(posicoes.length / video.grupo);
  for (let d = 0; d <= folga; d++) {
    for (const g of [centro + d * sentido, centro - d * sentido]) {
      if (g >= 0 && g < grupos && !prontos.has(g) && baixado(g)) return g;
    }
  }
  return -1;
}

async function trabalhar() {
  if (ocupado) return;
  ocupado = true;
  try {
    for (let g = proximo(); g >= 0; g = proximo()) {
      await decodificar(g);
      prontos.add(g);
      soltarLonge();
    }
  } catch {
    quebrar();
  } finally {
    ocupado = false;
  }
}

async function abrir(endereco, mouse) {
  const resposta = await fetch(endereco);
  if (!resposta.ok || !resposta.body) return quebrar();
  leitura = resposta.body.getReader();
  await esperar(4);
  const inicio = 4 + new DataView(dados.buffer).getUint32(0, true);
  if (inicio > 65536) return quebrar();
  await esperar(inicio);
  const { codec, largura, altura, grupo, ajuste, tamanhos } = JSON.parse(new TextDecoder().decode(dados.subarray(4, inicio)));
  const inteiro = new Uint8Array(tamanhos.reduce((soma, t) => soma + t, inicio));
  inteiro.set(dados.subarray(0, chegou));
  dados = inteiro;
  const config = { codec, codedWidth: largura, codedHeight: altura, description: Uint8Array.from(atob(ajuste), (x) => x.charCodeAt(0)) };
  const leve = { ...config, hardwareAcceleration: 'prefer-software' };
  if (mouse && (await VideoDecoder.isConfigSupported(leve)).supported) config.hardwareAcceleration = 'prefer-software';
  else if (!(await VideoDecoder.isConfigSupported(config)).supported) return quebrar();
  tamanhos.reduce((soma, t) => { posicoes.push(soma); return soma + t; }, inicio);
  video = { config, grupo, tamanhos };
  folga = mouse ? 2 : 1;
  postMessage({ total: tamanhos.length, medida: [largura, altura] });
  trabalhar();
  while (await receber()) trabalhar();
  if (chegou < dados.length) throw new Error('video incompleto');
  trabalhar();
}

onmessage = ({ data }) => {
  if (data.endereco) return abrir(data.endereco, data.mouse).catch(quebrar);
  if (!video) return;
  const novo = Math.floor(data.ir / video.grupo);
  if (novo !== centro) sentido = novo > centro ? 1 : -1;
  centro = novo;
  trabalhar();
};
