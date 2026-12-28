/* Pixel sprites desenhados à mão. Cada letra é uma cor; "." é transparente. */
(function () {
  const PAL = {
    k: '#141218', w: '#fff4e0', W: '#d9cdb8', r: '#e5261f', R: '#9e1712',
    y: '#ffd23f', Y: '#d99a1e', o: '#ff8a2b', g: '#8a8f98', G: '#4a4f58',
    b: '#3fa9f5', B: '#1f5fa8', c: '#7ee0ff', n: '#5fbf4a', N: '#2f7a2a',
    m: '#8b5a2b', P: '#ff4f9a', p: '#b45cff', s: '#e9a65b',
    L: '#0a3fd6', l: '#3d86f5', X: '#e2532a', A: '#7cc3f5', H: '#5cb336', h: '#2f8a1f',
    D: '#0b6623', d: '#063d14'
  };

  const S = {
    xp: [
      '.LLLLLLLLLLLL.',
      'LllllllllllXXL',
      'LLLLLLLLLLLXXL',
      'LAAAAAAAAAAAAL',
      'LAAwwwAAAAAAAL',
      'LAwwwwwAAAAAAL',
      'LAAAAAAAAAAHHL',
      'LAAAAAAHHHHHHL',
      'LAAHHHHHHHHHHL',
      'LHHHHHHHHHHhhL',
      'LhhHHHHHhhhhhL',
      'LLLLLLLLLLLLLL'
    ],
    car: [
      '............',
      '............',
      '....kkkkk...',
      '...krrcckk..',
      '.kkrrrcccrk.',
      'krrrrrrrrrrk',
      'kyrrrwwrrrRk',
      'kRRRRRRRRRRk',
      '.kGGkkkkGGk.',
      '.kGgk..kGgk.',
      '..kk....kk..',
      '............'
    ],
    microscope: [
      '....kk......',
      '...kggk.....',
      '...kgGk.....',
      '....kgk.....',
      '....kgkk....',
      '...kggGGk...',
      '...kkkkgk...',
      '.......kgk..',
      '..kkkkkkgk..',
      '..kGGGGGGk..',
      '.kGGGGGGGGk.',
      '.kkkkkkkkkk.'
    ],
    school: [
      '.....kk.....',
      '.....kyk....',
      '.....k......',
      '...kkkkkk...',
      '..krrrrrrk..',
      '.krrrrrrrrk.',
      'kkkkkkkkkkkk',
      'kwwkwwwwkwwk',
      'kwckwwwwkcwk',
      'kwwkwmmwkwwk',
      'kwwkwmmwkwwk',
      'kkkkkkkkkkkk'
    ],
    plane: [
      '............',
      '.....kk.....',
      '....kwwk....',
      '....kwck....',
      '..kkkwwkkk..',
      '.kwwwwwwwwk.',
      'kwwrwwwwrwwk',
      '.kkkkwwkkkk.',
      '....kwwk....',
      '...kkwwkk...',
      '...kwrrwk...',
      '...kkkkkk...'
    ],
    cap: [
      '............',
      '............',
      '.....kk.....',
      '...kkGGkk...',
      '.kkGGGGGGkk.',
      'kGGGGGGGGGGk',
      '.kkGGGGGGkky',
      '...kkGGkk.ky',
      '...kGGGGk.ky',
      '...kGGGGk.yy',
      '....kkkk..yy',
      '............'
    ],
    flag: [
      '.m..........',
      '.mkkkkkkkkk.',
      '.mkwwkkwwkk.',
      '.mkwwkkwwkk.',
      '.mkkkwwkkwk.',
      '.mkkkwwkkwk.',
      '.mkwwkkwwkk.',
      '.mkkkkkkkkk.',
      '.m..........',
      '.m..........',
      '.m..........',
      'kmk.........'
    ],
    helmet: [
      '............',
      '...kkkkkk...',
      '..kDDDDDDk..',
      '.kDDwwDDDDk.',
      '.kDDDDDDDDDk',
      'kDDDDkkkkkkk',
      'kDDDkccccwck',
      'kDDDkcccccck',
      'kyyyykkkkkkk',
      'kDddddddddk.',
      '.kkkkkkkkk..',
      '............'
    ],
    bacillus: [
      'BBBBBBBBBBBB',
      'BBPPBBBBBBBB',
      'BBBPPBBnnnnB',
      'BBBBBBBnBPnB',
      'BBBBBBBnBPnB',
      'BPBBBBBnnnnB',
      'BPBBBBBBBBBB',
      'BPBBBPPPBBBB',
      'BBBBBBBBBBPB',
      'BBBBBBBBBPBB',
      'BBPPBBBBPBBB',
      'BBBBBBBBBBBB'
    ],
    coin: [
      '....kkkk....',
      '..kkyyyykk..',
      '.kyyyykyyyk.',
      '.kyykkkkkyk.',
      'kyyykykyyyyk',
      'kyyykkkkkyyk',
      'kyyyyykykyyk',
      'kyyykkkkkyyk',
      '.kyyyykyyYk.',
      '.kyyyyyyyYk.',
      '..kkYYYYkk..',
      '....kkkk....'
    ],
    globe: [
      '....kkkk....',
      '..kkbbbbkk..',
      '.kbbnnbbbbk.',
      '.kbnnnbbnbk.',
      'kbbnnbbbnnbk',
      'kbbbnbbbnnbk',
      'kbbbbbbbnbbk',
      'kbbnnbbbbbbk',
      '.kbnnnbbbbk.',
      '.kbbnnbbbbk.',
      '..kkbbbbkk..',
      '....kkkk....'
    ],
    hotel: [
      '...kkkkkk...',
      '...kWWWWk...',
      '..kkkkkkkk..',
      '..kcwcwcwk..',
      '..kwwwwwwk..',
      '..kcwcwcwk..',
      '..kwwwwwwk..',
      '..kcwcwcwk..',
      '..kwwwwwwk..',
      '..kcwmmcwk..',
      '..kwwmmwwk..',
      'kkkkkkkkkkkk'
    ],
    plate: [
      '............',
      'g.g.kkkk...g',
      'g.gkwwwwk.gg',
      'gggwwWWwwkgg',
      '.gkwWwwWwkgg',
      '.gkwWwwWwk.g',
      '.gkwwWWwwk.g',
      '.g.kwwwwk..g',
      '.g..kkkk...g',
      '.g.........g',
      '.g.........g',
      '............'
    ],
    graph: [
      'yy..........',
      'yyoooooo.yy.',
      'o.......oyy.',
      'o........o..',
      'o.........o.',
      'yy........o.',
      'yyo.......o.',
      '...ooo...yy.',
      '......oooyy.',
      '.........o..',
      '....yyoooo..',
      '....yy......'
    ],
    pin: [
      '....kkkk....',
      '...krrrrk...',
      '..krrwwrrk..',
      '..krwwwwrk..',
      '..krwwwwrk..',
      '..krrwwrrk..',
      '...krrrrk...',
      '...krrrrk...',
      '....krrk....',
      '....krrk....',
      '.....kk.....',
      '..GGGGGGGG..'
    ],
    bird: [
      '............',
      '....kkkkk...',
      '..kkyyywwk..',
      '.kyyyyywkwk.',
      'kwwwyyywkwk.',
      'kwwwwyyywwk.',
      'kkwwwyyykkkk',
      '.kyyyykrrrrk',
      '..kyyyykkkk.',
      '...kkkkk....',
      '............',
      '............'
    ],
    trophy: [
      '..kkkkkkkk..',
      'kkkyyyyyykkk',
      'kykyywyyykyk',
      'kykywyyyykyk',
      '.kkyyyyyykk.',
      '...kyyyyk...',
      '....kyyk....',
      '.....kk.....',
      '....kYYk....',
      '...kkkkkk...',
      '..kmmmmmmk..',
      '..kkkkkkkk..'
    ]
  };

  function svg(name, scale) {
    const rows = S[name];
    if (!rows) return '';
    const h = rows.length, w = rows[0].length;
    let rects = '';
    rows.forEach((row, y) => {
      let x = 0;
      while (x < w) {
        const ch = row[x];
        if (ch === '.' || !PAL[ch]) { x++; continue; }
        let run = 1;
        while (x + run < w && row[x + run] === ch) run++;
        rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${PAL[ch]}"/>`;
        x += run;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }

  window.PixelSprites = { svg, names: Object.keys(S) };
  document.querySelectorAll('[data-sprite]').forEach((el) => {
    el.innerHTML = svg(el.dataset.sprite, Number(el.dataset.scale || 4));
  });
})();
