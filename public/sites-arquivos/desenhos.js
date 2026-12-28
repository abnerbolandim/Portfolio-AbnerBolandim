const FAIXAS = ['WWTTW', 'WTTWW', 'TTWWT', 'TWWTT'];

const poste = (n) => ['...SSSSS...', '..SSSSSSS..', ...Array.from({ length: 11 }, (_, i) => `...${FAIXAS[(i + n) % 4]}...`), '..SSSSSSS..', '...SSSSS...', '....SSS....'];
const lanche = () => ['...AAAAA...', '..AAWAAWA..', '.AAAAAWAAA.', 'AAWAAAAAAWA', 'AAAAAAAAAAA', 'OOOOOOOOOOO', 'GGGGGGGGGGG', 'G.GG.GG.GGG', 'TTTTTTTTTTT', 'AAAAAAAAAAA', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'AAAAAAAAAAA', 'AAAAAAAAAAA', '.OOOOOOOOO.', '...........'];
const carro = (n) => ['...........', '...........', '...TTTTT...', '..TWWTWWT..', '..TWWTWWTT.', '.TTWWTWWTT.', 'TTTTTTTTTTT', 'ATTTTTTTTTT', 'TTTTTTTTTTA', 'TTTTTTTTTTT', '.SSS...SSS.', n % 2 ? 'SSWSS.SSWSS' : 'SWSWS.SWSWS', n % 2 ? 'SSWSS.SSWSS' : 'SSWSS.SSWSS', '.SSS...SSS.', '...........', '...........'];
const bolo = (n) => [n % 2 ? '....A......' : '.....A.....', n % 2 ? '....AO.....' : '.....O.....', '.....W.....', '.....W.....', '..WWWWWWW..', '..WWTWTWW..', '..MMMMMMM..', '..MMMMMMM..', 'WWWWWWWWWWW', 'WTWWTWTWWTW', 'MWMWMMMWMWM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'SSSSSSSSSSS', '....SSS....', '..SSSSSSS..'];
const tesoura = (n) => n % 2
  ? ['...S...S...', '...S...S...', '...SS.SS...', '....S.S....', '....SSS....', '....SSS....', '.....W.....', '....SSS....', '...SS.SS...', '..AA...AA..', '.AAAA.AAAA.', '.A..A.A..A.', '.A..A.A..A.', '.AAAA.AAAA.', '..AA...AA..', '...........']
  : ['S.........S', 'SS.......SS', '.SS.....SS.', '..SS...SS..', '...SS.SS...', '....SSS....', '.....W.....', '....SSS....', '...SS.SS...', '..AA...AA..', '.AAAA.AAAA.', '.A..A.A..A.', '.A..A.A..A.', '.AAAA.AAAA.', '..AA...AA..', '...........'];
const casa = (n) => ['.....T..SS.', '....TTT.SS.', '...TTTTTSS.', '..TTTTTTT..', '.TTTTTTTTT.', 'TTTTTTTTTTT', '.WWWWWWWWW.', n % 2 ? '.WAAWWWWWW.' : '.WSSWWWWWW.', n % 2 ? '.WAAWWMMMW.' : '.WSSWWMMMW.', '.WWWWWMMMW.', '.WWWWWMAMW.', '.WWWWWMMMW.', '.WWWWWMMMW.', 'SSSSSSSSSSS', '...........', '...........'];
const loja = (n) => ['...........', 'AWAWAWAWAWA', 'AWAWAWAWAWA', 'AWAWAWAWAWA', 'AWAWAWAWAWA', '.O.O.O.O.O.', '.SSSSSSSSS.', n % 2 ? '.SAAAASMMS.' : '.SWWWWSMMS.', n % 2 ? '.SAAAASMMS.' : '.SWWWWSMMS.', n % 2 ? '.SAAAASMAS.' : '.SWWWWSMAS.', '.SSSSSSMMS.', '.SSSSSSMMS.', '.SSSSSSMMS.', 'SSSSSSSSSSS', '...........', '...........'];

export const DESENHOS = { barbearia: poste, lanchonete: lanche, oficina: carro, confeitaria: bolo, salao: tesoura, pedreiro: casa, empresa: loja };
