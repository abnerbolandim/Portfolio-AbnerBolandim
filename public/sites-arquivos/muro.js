const LETRAS = " ABCDEFGHIJKLMNOPQRSTUVWXYZÁÂÃÇÉÊÍÓÔÕÚ0123456789.,!?'-&";
const TINTAS = { '.': 0, W: 1, A: 2, S: 3, T: 4, M: 5, O: 6, G: 7 };
const CORES = ['#24262a', '#f2f0ea', '#f5a623', '#8d939b', '#c2472f', '#7d4b2b', '#d98200', '#7f9c45'];
const DURACAO = 0.13;
const COLUNAS_ATLAS = 8;
const LINHAS_ATLAS = 8;

const VERTICE = `#version 300 es
precision highp float;
in vec2 casa; in float de; in float para; in float inicio;
uniform float tempo; uniform vec2 grade; uniform vec2 celula; uniform vec2 tela; uniform vec2 olhar; uniform vec4 onda;
out vec2 uv; out vec3 mundo; flat out float valor; flat out float parte; out float giro; out float passo;
const vec2 CANTOS[6] = vec2[6](vec2(-.5,0.), vec2(.5,0.), vec2(-.5,1.), vec2(-.5,1.), vec2(.5,0.), vec2(.5,1.));
void main() {
  int qual = gl_VertexID / 6;
  vec2 c = CANTOS[gl_VertexID % 6];
  float p = clamp((tempo - inicio) / ${DURACAO.toFixed(3)}, 0., 1.);
  passo = p;
  giro = 3.14159 * pow(p, 1.5);
  parte = float(qual);
  vec3 local;
  float alto = c.y * .5;
  if (qual == 0) { local = vec3(c.x, alto, 0.); uv = vec2(c.x + .5, .5 + alto); valor = p > 0. ? para : de; }
  else if (qual == 1) { local = vec3(c.x, -alto, 0.); uv = vec2(c.x + .5, .5 - alto); valor = p >= 1. ? para : de; }
  else {
    bool frente = giro < 1.5708;
    local = vec3(c.x, alto * cos(giro), alto * sin(giro));
    uv = vec2(c.x + .5, frente ? .5 + alto : .5 - alto);
    valor = frente ? de : para;
  }
  vec3 pos = vec3((casa.x + .5 + local.x * .94) * celula.x - tela.x * .5, tela.y * .5 - (casa.y + .5 - local.y * .95) * celula.y, local.z * celula.y);
  float raio = distance(pos.xy, onda.xy);
  float idade = tempo - onda.z;
  float frenteOnda = raio - idade * 1100.;
  pos.z += onda.w * exp(-frenteOnda * frenteOnda / 26000.) * exp(-idade * 1.1);
  mundo = pos;
  float a = olhar.x, b = olhar.y;
  pos.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * pos.xz;
  pos.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * pos.yz;
  float w = 1. - pos.z / 1500.;
  gl_Position = vec4(pos.x / (tela.x * .5), pos.y / (tela.y * .5), 0., w);
  if (qual == 2 && (p <= 0. || p >= 1.)) gl_Position = vec4(2., 2., 2., 1.);
}`;

const PINTURA = `#version 300 es
precision highp float;
in vec2 uv; in vec3 mundo; flat in float valor; flat in float parte; in float giro; in float passo;
uniform sampler2D atlas; uniform vec3 cores[8]; uniform vec3 luz; uniform vec2 celula;
out vec4 cor;
void main() {
  vec3 base; float brilho = 1.;
  if (valor >= 1000.) {
    float v = valor - 1000.;
    base = cores[int(uv.y >= .5 ? floor(v / 8.) : mod(v, 8.))];
  } else {
    float tinta = floor(valor / 64.);
    float letra = mod(valor, 64.);
    vec2 onde = vec2(mod(letra, ${COLUNAS_ATLAS}.), floor(letra / ${COLUNAS_ATLAS}.));
    float a = texture(atlas, (onde + vec2(uv.x, 1. - uv.y)) / vec2(${COLUNAS_ATLAS}., ${LINHAS_ATLAS}.)).r;
    base = mix(cores[0], cores[int(tinta)], a);
  }
  float cima = step(.5, uv.y);
  brilho *= mix(mix(.7, .86, uv.y * 2.), mix(.96, 1.1, (uv.y - .5) * 2.), cima);
  if (parte > 1.5) brilho *= giro < 1.5708 ? mix(1., .45, sin(giro)) : mix(.5, 1.12, -cos(giro));
  if (parte > .5 && parte < 1.5 && passo < 1.) brilho *= 1. - .6 * smoothstep(.55, 1., passo) * smoothstep(0., .5, uv.y);
  if (parte < .5 && passo > 0. && passo < 1.) brilho *= mix(.45, 1., smoothstep(0., .7, passo));
  vec2 d = abs(uv - .5) * celula;
  float eixo = smoothstep(.6, 1.6, d.y);
  float pino = 1. - (1. - smoothstep(celula.x * .5 - 4., celula.x * .5 - 3., d.x)) ;
  brilho *= mix(.18, 1., eixo);
  brilho *= 1. - pino * (1. - smoothstep(3., 5., d.y)) * .75;
  float perto = exp(-dot(mundo.xy - luz.xy, mundo.xy - luz.xy) / (luz.z * luz.z));
  vec3 c = base * brilho * (.84 + perto * .4) + vec3(.05, .045, .038) * perto * cima;
  cor = vec4(c / max(1., max(c.r, max(c.g, c.b))), 1.);
}`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const tinta = (l) => TINTAS[l] ?? 0;
export const letra = (l, cor = 1) => Math.max(0, LETRAS.indexOf(l)) + cor * 64;
const ladrilho = (cima, baixo) => 1000 + cima * 8 + baixo;
const VAZIO = letra(' ', 1);

export function criarMuro(tela, { aoVirar } = {}) {
  const gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const compilar = (tipo, texto) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let u;
  let buffer;
  function preparar() {
    const programa = gl.createProgram();
    gl.attachShader(programa, compilar(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(programa, compilar(gl.FRAGMENT_SHADER, PINTURA));
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa));
    gl.useProgram(programa);
    u = Object.fromEntries(['tempo', 'grade', 'celula', 'tela', 'olhar', 'onda', 'luz', 'atlas', 'cores'].map((n) => [n, gl.getUniformLocation(programa, n)]));
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    [['casa', 2, 0], ['de', 1, 8], ['para', 1, 12], ['inicio', 1, 16]].forEach(([nome, n, onde]) => {
      const a = gl.getAttribLocation(programa, nome);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, n, gl.FLOAT, false, 20, onde);
      gl.vertexAttribDivisor(a, 1);
    });
    gl.uniform3fv(u.cores, CORES.flatMap(rgb));
    const folha = document.createElement('canvas');
    const lado = 128;
    const alto = 180;
    folha.width = lado * COLUNAS_ATLAS;
    folha.height = alto * LINHAS_ATLAS;
    const c = folha.getContext('2d');
    c.fillStyle = '#000';
    c.fillRect(0, 0, folha.width, folha.height);
    c.fillStyle = '#fff';
    c.font = `800 ${alto * 0.86}px Placa, "Arial Narrow", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    [...LETRAS].forEach((l, i) => {
      c.setTransform(1.42, 0, 0, 1, (i % COLUNAS_ATLAS + 0.5) * lado, (Math.floor(i / COLUNAS_ATLAS) + 0.8) * alto);
      c.fillText(l, 0, 0, lado * 0.9 / 1.42);
    });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  preparar();

  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const partida = performance.now();
  const agora = () => (performance.now() - partida) / 1000 + 1;
  let colunas = 0;
  let linhas = 0;
  let largura = 0;
  let altura = 0;
  let casas = [];
  let dados = new Float32Array(0);
  let quadro = 0;
  let naTela = true;
  let desenhoAtual = () => null;
  const onda = [0, 0, -9, 0];
  const olhar = { x: 0, y: 0, ax: 0, ay: 0 };
  const luz = { x: 0, y: 0, ax: 0, ay: 0 };

  function escrever(i) {
    const c = casas[i];
    dados.set([i % colunas, Math.floor(i / colunas), c.de, c.para, c.inicio], i * 5);
  }

  function pintar() {
    quadro = 0;
    if (!naTela) return;
    const t = agora();
    let vivo = false;
    casas.forEach((c, i) => {
      if (!c.fila.length && t >= c.inicio + DURACAO) return;
      vivo = true;
      if (!c.fila.length) return;
      if (t < c.espera || t < c.inicio + DURACAO) return;
      c.de = c.para;
      c.para = c.fila.shift();
      c.inicio = t;
      aoVirar?.();
      escrever(i);
    });
    for (const m of [olhar, luz]) {
      m.x += (m.ax - m.x) * 0.09;
      m.y += (m.ay - m.y) * 0.09;
    }
    if (Math.abs(olhar.ax - olhar.x) + Math.abs(olhar.ay - olhar.y) > 0.0004 || Math.abs(luz.ax - luz.x) + Math.abs(luz.ay - luz.y) > 1 || t - onda[2] < 4) vivo = true;
    gl.bufferData(gl.ARRAY_BUFFER, dados, gl.DYNAMIC_DRAW);
    gl.uniform1f(u.tempo, t);
    gl.uniform2f(u.olhar, olhar.x, olhar.y);
    gl.uniform4f(u.onda, ...onda);
    gl.uniform3f(u.luz, luz.x, luz.y, Math.max(420, largura * 0.34));
    gl.clearColor(0.035, 0.037, 0.041, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, casas.length);
    if (vivo) pedir();
  }
  const pedir = () => { quadro ||= requestAnimationFrame(pintar); };

  function medir() {
    const caixa = tela.getBoundingClientRect();
    if (!caixa.width || !caixa.height) return;
    const novas = caixa.width < 600 ? 13 : caixa.width < 1000 ? 20 : 28;
    const altas = Math.max(5, Math.round(caixa.height / (caixa.width / novas * 1.42)));
    const nitidez = Math.min(devicePixelRatio || 1, 2);
    largura = caixa.width;
    altura = caixa.height;
    tela.width = Math.round(largura * nitidez);
    tela.height = Math.round(altura * nitidez);
    gl.viewport(0, 0, tela.width, tela.height);
    if (novas !== colunas || altas !== linhas) {
      const estreia = !casas.length;
      colunas = novas;
      linhas = altas;
      casas = Array.from({ length: colunas * linhas }, () => ({ de: VAZIO, para: VAZIO, inicio: 0, espera: 0, fila: [], alvo: VAZIO, mexida: 0 }));
      dados = new Float32Array(casas.length * 5);
      casas.forEach((_, i) => escrever(i));
      luz.x = luz.ax = -largura * 0.18;
      luz.y = luz.ay = altura * 0.2;
      mostrar(desenhoAtual, { rapido: !estreia, estreia });
    }
    gl.uniform2f(u.grade, colunas, linhas);
    gl.uniform2f(u.celula, largura / colunas, altura / linhas);
    gl.uniform2f(u.tela, largura, altura);
    pedir();
  }

  const sorteado = () => ladrilho(...[0, 0].map(() => [0, 0, 2, 3, 6][Math.floor(Math.random() * 5)]));

  function mostrar(desenho, { x = 0.1, y = 0.5, rapido = false, pequeno = false, estreia = false } = {}) {
    desenhoAtual = desenho;
    const t = agora();
    const ox = x * colunas;
    const oy = y * linhas;
    const mapa = desenho(colunas, linhas) ?? [];
    if (!rapido && !pequeno && !calmo.matches) onda.splice(0, 4, (x - 0.5) * largura, (0.5 - y) * altura, t, Math.min(110, largura * 0.11));
    casas.forEach((c, i) => {
      const alvo = mapa[i] ?? VAZIO;
      const mudou = alvo !== c.alvo;
      c.alvo = alvo;
      if (calmo.matches) {
        Object.assign(c, { de: alvo, para: alvo, fila: [], inicio: 0 });
        return escrever(i);
      }
      if (pequeno && !mudou) return;
      const longe = Math.hypot(i % colunas + 0.5 - ox, (Math.floor(i / colunas) + 0.5 - oy) * 1.42);
      const voltas = pequeno ? 0 : mudou ? 2 + Math.floor(Math.random() * 3) : Math.random() < 0.6 ? 0 : 1;
      if (estreia && alvo !== VAZIO) {
        c.de = c.para = sorteado();
        escrever(i);
      }
      c.espera = t + (pequeno ? Math.random() * 0.12 : longe * (estreia ? 0.024 : 0.042) + Math.random() * 0.08);
      c.fila = [...Array.from({ length: voltas }, () => (alvo >= 1000 || Math.random() < 0.35 ? sorteado() : letra(LETRAS[1 + Math.floor(Math.random() * 26)], 3))), alvo];
    });
    pedir();
  }

  function apontar(cx, cy, mexer = true) {
    if (calmo.matches) return;
    const caixa = tela.getBoundingClientRect();
    const px = (cx - caixa.left) / caixa.width;
    const py = (cy - caixa.top) / caixa.height;
    olhar.ax = (px - 0.5) * 0.075;
    olhar.ay = (0.5 - py) * -0.05;
    luz.ax = (px - 0.5) * largura;
    luz.ay = (0.5 - py) * altura;
    if (mexer) {
      const t = agora();
      casas.forEach((c, i) => {
        const longe = Math.hypot(i % colunas + 0.5 - px * colunas, (Math.floor(i / colunas) + 0.5 - py * linhas) * 1.42);
        if (longe > 1.35 || c.fila.length || t - c.mexida < 0.9) return;
        c.mexida = t;
        c.espera = t + longe * 0.03;
        c.fila = [ladrilho(2, 2), ladrilho(6, 2), c.alvo];
      });
    }
    pedir();
  }

  const soltar = () => {
    Object.assign(olhar, { ax: 0, ay: 0 });
    Object.assign(luz, { ax: -largura * 0.18, ay: altura * 0.2 });
    pedir();
  };
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); naTela = false; });
  tela.addEventListener('webglcontextrestored', () => { preparar(); naTela = true; colunas = 0; medir(); });
  new ResizeObserver(medir).observe(tela);
  new IntersectionObserver(([v]) => { naTela = v.isIntersecting && !gl.isContextLost(); if (naTela) pedir(); }).observe(tela);
  medir();
  return { mostrar, apontar, soltar, get visivel() { return naTela; } };
}

export function escreverNoMapa(mapa, colunas, texto, coluna, linha, cor = 1) {
  [...texto.toUpperCase()].forEach((l, i) => {
    if (coluna + i < colunas && coluna + i >= 0) mapa[linha * colunas + coluna + i] = letra(l, cor);
  });
}

export function pintarNoMapa(mapa, colunas, arte, coluna, linha) {
  for (let y = 0; y < arte.length; y += 2) {
    for (let x = 0; x < arte[y].length; x++) {
      const cima = tinta(arte[y][x]);
      const baixo = tinta(arte[y + 1]?.[x] ?? '.');
      if (cima || baixo) mapa[(linha + y / 2) * colunas + coluna + x] = ladrilho(cima, baixo);
    }
  }
}
