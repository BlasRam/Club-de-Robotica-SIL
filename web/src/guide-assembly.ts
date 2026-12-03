const esc = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

type Stage = {
  title: string;
  caption: string;
  note: string;
  resistor: boolean;
  led: boolean;
  wires: boolean;
  callout: 'columns' | 'resistor' | 'polarity' | 'check' | 'upload';
};

const stages: Stage[] = [
  { title: 'Ubica las columnas en la protoboard', caption: 'Busca las columnas 16, 18 y 20. Los cinco agujeros A–E de cada columna están conectados entre sí.', note: 'Mantén el Arduino desconectado del USB durante todo el montaje.', resistor: false, led: false, wires: false, callout: 'columns' },
  { title: 'Pon la resistencia entre dos columnas', caption: 'Coloca una pata de la resistencia en E16 y la otra en E18. Debe unir dos columnas distintas.', note: 'Usa una resistencia de 220 Ω. No tiene polaridad.', resistor: true, led: false, wires: false, callout: 'resistor' },
  { title: 'Añade el LED y conecta D9 y GND', caption: 'Pata larga del LED en C18 y pata corta en C20. Une D9 con A16 y GND con E20.', note: 'El recorrido queda: D9 → resistencia → pata larga (+) → pata corta (−) → GND.', resistor: true, led: true, wires: true, callout: 'polarity' },
  { title: 'Comprueba cada unión', caption: 'Revisa que la resistencia una E16–E18, el LED esté en C18–C20 y los cables lleguen a D9 y GND.', note: 'Corrige cualquier conexión con el USB desconectado.', resistor: true, led: true, wires: true, callout: 'check' },
  { title: 'Conecta el USB y carga el programa', caption: 'Cuando el montaje coincida con el dibujo, conecta el USB y sube el código de prueba desde Arduino IDE.', note: 'El LED parpadeará: medio segundo encendido y medio segundo apagado.', resistor: true, led: true, wires: true, callout: 'upload' },
];

const board = { x: 30, y: 150, width: 700, height: 657 * 700 / 975 };
const boardScale = board.width / 975;
const columnX = (column: number) => board.x + (124 + (column - 1) * 27.55) * boardScale;
const rowY = { A: board.y + 552 * boardScale, B: board.y + 523 * boardScale, C: board.y + 494 * boardScale, D: board.y + 465 * boardScale, E: board.y + 436 * boardScale };

function marker(x: number, y: number, color: string, radius = 9): string {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="#fff" fill-opacity=".85" stroke="${color}" stroke-width="3"/>`;
}

function renderBoardStage(stage: Stage, index: number): string {
  const c16 = columnX(16);
  const c18 = columnX(18);
  const c20 = columnX(20);
  const rCenter = (c16 + c18) / 2;
  const ledCenter = (c18 + c20) / 2;
  const columnGuides = stage.callout === 'columns'
    ? [16, 18, 20].map(n => `<rect x="${columnX(n) - 8}" y="${rowY.A - 9}" width="16" height="${rowY.E - rowY.A + 18}" rx="8" fill="#f2bd42" fill-opacity=".22" stroke="#d7a12a" stroke-width="2"/>`).join('')
    : '';
  const contactMarkers = stage.callout === 'resistor'
    ? `${marker(c16, rowY.E, '#d19b28')}${marker(c18, rowY.E, '#d19b28')}`
    : stage.wires
      ? `${marker(c16, rowY.A, '#c9464c', 7)}${marker(c18, rowY.C, '#c9464c', 7)}${marker(c20, rowY.C, '#344d62', 7)}${marker(c20, rowY.E, '#344d62', 7)}`
      : '';
  const d9Wire = stage.wires
    ? `<path d="M306 91 H12 V${rowY.A} H${c16}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M306 91 H12 V${rowY.A} H${c16}" fill="none" stroke="#ce424b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
    : '';
  const groundWire = stage.wires
    ? `<path d="M484 91 H748 V${rowY.E} H${c20}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M484 91 H748 V${rowY.E} H${c20}" fill="none" stroke="#344d62" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
    : '';
  const resistor = stage.resistor
    ? `<path d="M${c16} ${rowY.E} H${rCenter - 18} M${rCenter + 18} ${rowY.E} H${c18}" stroke="#a76e37" stroke-width="3"/><image href="/components/resistencia.png" x="${rCenter - 10}" y="${rowY.E - 21}" width="20" height="42" preserveAspectRatio="none" transform="rotate(90 ${rCenter} ${rowY.E})"/>`
    : '';
  const led = stage.led
    ? `<path d="M${c18} ${rowY.C} H${ledCenter - 14} M${ledCenter + 14} ${rowY.C} H${c20}" stroke="#657685" stroke-width="3"/><path d="M${ledCenter + 11} ${rowY.C - 11} V${rowY.C + 11} Q${ledCenter - 13} ${rowY.C + 11} ${ledCenter - 13} ${rowY.C} Q${ledCenter - 13} ${rowY.C - 11} ${ledCenter + 11} ${rowY.C} Z" fill="#d64252" stroke="#962c3a" stroke-width="2"/><path d="M${ledCenter - 7} ${rowY.C - 6} Q${ledCenter - 2} ${rowY.C - 10} ${ledCenter + 2} ${rowY.C - 6}" fill="none" stroke="#ffb2b8" stroke-width="2" stroke-linecap="round"/><path d="M${ledCenter + 11} ${rowY.C - 11} V${rowY.C + 11}" stroke="#fff2f3" stroke-width="2"/>`
    : '';
  const notes = stage.callout === 'columns'
    ? `<rect x="510" y="163" width="199" height="26" rx="13" fill="#fff8e6" stroke="#e2bc58"/><text x="609" y="180" text-anchor="middle" fill="#6d511b" font-family="Arial,sans-serif" font-size="11" font-weight="700">COLUMNAS 16 · 18 · 20</text>`
    : stage.callout === 'resistor'
      ? `<rect x="${rCenter - 51}" y="${rowY.E + 13}" width="102" height="23" rx="11" fill="#fff8e6" stroke="#e2bc58"/><text x="${rCenter}" y="${rowY.E + 28}" text-anchor="middle" fill="#6d511b" font-family="Arial,sans-serif" font-size="10" font-weight="700">220 Ω · E16 → E18</text>`
      : stage.callout === 'polarity'
        ? `<rect x="${ledCenter - 47}" y="${rowY.C - 37}" width="94" height="20" rx="10" fill="#fff" stroke="#f0d1d2"/><text x="${ledCenter}" y="${rowY.C - 23}" text-anchor="middle" fill="#9a303a" font-family="Arial,sans-serif" font-size="9" font-weight="700">+ ÁNODO · pata larga</text><rect x="${ledCenter - 50}" y="${rowY.C + 22}" width="100" height="20" rx="10" fill="#fff" stroke="#d9e1e7"/><text x="${ledCenter}" y="${rowY.C + 36}" text-anchor="middle" fill="#344d62" font-family="Arial,sans-serif" font-size="9" font-weight="700">− CÁTODO · pata corta</text>`
        : `<rect x="20" y="638" width="720" height="36" rx="12" fill="${stage.callout === 'check' ? '#e7f4ec' : '#eaf3fb'}" stroke="${stage.callout === 'check' ? '#b5d8c2' : '#c0d8eb'}"/><text x="380" y="661" text-anchor="middle" fill="${stage.callout === 'check' ? '#256341' : '#205983'}" font-family="Arial,sans-serif" font-size="13" font-weight="700">${stage.callout === 'check' ? '✓ Revisa: D9 → resistencia → LED → GND · USB todavía desconectado' : 'USB conectado · Sube el programa desde Arduino IDE'}</text>`;

  return `<figure class="gl-assembly-step"><div class="gl-assembly-heading"><span>MONTAJE ${index + 1} / ${stages.length}</span><h4>${esc(stage.title)}</h4></div><div class="gl-assembly-canvas"><svg viewBox="0 0 760 690" role="img" aria-label="${esc(stage.caption)}"><defs><filter id="shadow-${index}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#1a354a" flood-opacity=".13"/></filter></defs><rect width="760" height="690" rx="18" fill="#f2f6f9"/><rect x="20" y="20" width="720" height="106" rx="15" fill="#fff" stroke="#dbe4ea" filter="url(#shadow-${index})"/><image href="/components/arduino.png" x="34" y="34" width="152" height="76" preserveAspectRatio="xMidYMid meet"/><rect x="208" y="46" width="148" height="42" rx="11" fill="#fff3f2" stroke="#f0ceca"/><circle cx="226" cy="67" r="6" fill="#ce424b"/><text x="240" y="72" fill="#85333b" font-family="Arial,sans-serif" font-size="13" font-weight="700">D9 · salida</text><rect x="384" y="46" width="148" height="42" rx="11" fill="#f0f3f6" stroke="#d9e0e5"/><circle cx="402" cy="67" r="6" fill="#344d62"/><text x="416" y="72" fill="#344d62" font-family="Arial,sans-serif" font-size="13" font-weight="700">GND · tierra</text><rect x="560" y="46" width="160" height="42" rx="11" fill="${stage.wires && stage.callout === 'upload' ? '#e7f4ec' : '#fff8e6'}" stroke="${stage.wires && stage.callout === 'upload' ? '#b5d8c2' : '#e7d39a'}"/><text x="640" y="72" text-anchor="middle" fill="${stage.wires && stage.callout === 'upload' ? '#256341' : '#70571d'}" font-family="Arial,sans-serif" font-size="11" font-weight="700">${stage.callout === 'upload' ? 'USB conectado' : 'USB desconectado'}</text><rect x="22" y="142" width="716" height="${board.height + 16}" rx="13" fill="#fff" stroke="#d6e0e7" filter="url(#shadow-${index})"/><image href="/components/protoboard.png" x="${board.x}" y="${board.y}" width="${board.width}" height="${board.height}" preserveAspectRatio="none"/>${columnGuides}${d9Wire}${groundWire}${resistor}${led}${contactMarkers}${notes}</svg></div><p>${esc(stage.caption)}</p><small>${esc(stage.note)}</small></figure>`;
}

export function assemblyStepMarkup(guideId: string, index: number): string {
  if (guideId !== 'led-intermitente' || !Number.isInteger(index) || index < 0 || index >= stages.length) return '';
  return renderBoardStage(stages[index], index);
}
