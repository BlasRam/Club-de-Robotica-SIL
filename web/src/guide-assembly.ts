const esc = (value: string) => value.replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[c]!));

type Callout = 'columns' | 'resistor' | 'polarity' | 'check' | 'upload';
type Stage = { title: string; caption: string; note: string; resistor: boolean; led: boolean; wires: boolean; callout: Callout };

const stages: Stage[] = [
  { title: 'Ubica las columnas en la protoboard', caption: 'Busca las columnas 16, 18 y 20. Los cinco agujeros A–E de cada columna están conectados entre sí.', note: 'Mantén el Arduino desconectado del USB durante todo el montaje.', resistor: false, led: false, wires: false, callout: 'columns' },
  { title: 'Pon la resistencia entre dos columnas', caption: 'Coloca una pata de la resistencia en E16 y la otra en E18. Debe unir dos columnas distintas.', note: 'Usa una resistencia de 220 Ω. No tiene polaridad.', resistor: true, led: false, wires: false, callout: 'resistor' },
  { title: 'Añade el LED y conecta D9 y GND', caption: 'Pata larga del LED en C18 y pata corta en C20. Une D9 con A16 y GND con E20.', note: 'El recorrido queda: D9 → resistencia → pata larga (+) → pata corta (−) → GND.', resistor: true, led: true, wires: true, callout: 'polarity' },
  { title: 'Comprueba cada unión', caption: 'Revisa que la resistencia una E16–E18, el LED esté en C18–C20 y los cables lleguen a D9 y GND.', note: 'Corrige cualquier conexión con el USB desconectado.', resistor: true, led: true, wires: true, callout: 'check' },
  { title: 'Conecta el USB y carga el programa', caption: 'Cuando el montaje coincida con el dibujo, conecta el USB y sube el código de prueba desde Arduino IDE.', note: 'El LED parpadeará: medio segundo encendido y medio segundo apagado.', resistor: true, led: true, wires: true, callout: 'upload' },
];

const columnX = (column: number) => 83 + (column - 1) * 20.5;
const rowY = { J: 229, I: 256, H: 283, G: 310, F: 337, E: 390, D: 417, C: 444, B: 471, A: 498 };
const hole = (x: number, y: number, highlight = false) => `<circle cx="${x}" cy="${y + 1}" r="5.1" fill="#cbd4d5"/><circle cx="${x}" cy="${y}" r="4.25" fill="${highlight ? '#fff1ba' : '#e5ecea'}" stroke="${highlight ? '#da9f22' : '#b6c3c3'}" stroke-width="1.1"/>`;
const text = (x: number, y: number, value: string, size = 11, color = '#425668', weight = 600, anchor = 'start') => `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(value)}</text>`;

function arduinoIllustration(usbConnected: boolean): string {
  return `<g filter="url(#shadow)">
    <rect x="28" y="20" width="704" height="104" rx="20" fill="#fff" stroke="#dce5e4"/>
    <rect x="46" y="38" width="160" height="68" rx="14" fill="#117c74"/>
    <rect x="46" y="59" width="12" height="27" rx="4" fill="#d4e5e1"/><rect x="180" y="46" width="17" height="15" rx="3" fill="#d4e5e1"/>
    <rect x="87" y="48" width="53" height="43" rx="6" fill="#193a45"/><path d="M96 58h35m-35 8h35m-35 8h35m-35 8h35" stroke="#82c1b6" stroke-width="2"/>
    <circle cx="162" cy="76" r="10" fill="#f0bb49"/><circle cx="162" cy="76" r="4" fill="#fff4cc"/>
    ${text(126,102,'UNO',11,'#fff',800,'middle')}
    ${text(231,51,'ARDUINO UNO',13,'#173f4c',800)}
    ${text(231,75,'Pin 9: salida digital',12,'#596d78',600)}
    <circle cx="235" cy="98" r="5" fill="#e34f57"/>${text(247,102,'D9',11,'#87343b',700)}
    <circle cx="290" cy="98" r="5" fill="#344d62"/>${text(302,102,'GND',11,'#344d62',700)}
    <rect x="523" y="49" width="186" height="45" rx="14" fill="${usbConnected ? '#e5f5ed' : '#fff4d9'}" stroke="${usbConnected ? '#a9d6bd' : '#ead59d'}"/>
    <circle cx="544" cy="71.5" r="6" fill="${usbConnected ? '#3b9b6a' : '#d7a638'}"/>
    ${text(560,76,usbConnected ? 'USB conectado' : 'USB desconectado',11,usbConnected ? '#246547' : '#74591d',700)}
  </g>`;
}

function breadboard(highlightColumns: number[]): string {
  const rowsTop = ['J','I','H','G','F'] as const;
  const rowsBottom = ['E','D','C','B','A'] as const;
  const holes: string[] = [];
  for (let col = 1; col <= 30; col++) {
    for (const row of [...rowsTop, ...rowsBottom]) holes.push(hole(columnX(col), rowY[row], highlightColumns.includes(col)));
  }
  const labels = Array.from({ length: 30 }, (_, i) => i + 1).filter(n => n === 1 || n % 5 === 0).map(n => text(columnX(n), 212, String(n), 9, '#596d78', 700, 'middle')).join('');
  const letters = [...rowsTop.map((r, i) => text(58, rowY[r] + 4, r, 10, '#657b85', 700, 'middle')),
    ...rowsBottom.map(r => text(58, rowY[r] + 4, r, 10, '#657b85', 700, 'middle'))].join('');
  const rails = [176, 193, 548, 565].map((y, i) => `<rect x="67" y="${y}" width="634" height="6" rx="3" fill="${i % 2 === 0 ? '#fae0df' : '#dcebf4'}"/><circle cx="76" cy="${y + 3}" r="3" fill="${i % 2 === 0 ? '#e57c7e' : '#6fa8ca'}"/>`).join('');
  const numberedGroups = Array.from({ length: 6 }, (_, i) => `<rect x="${columnX(1 + i * 5) - 8}" y="218" width="94" height="294" rx="12" fill="none" stroke="#e8eeec" stroke-width="1"/>`).join('');
  return `<g filter="url(#shadow)">
    <rect x="25" y="143" width="710" height="440" rx="22" fill="#fff" stroke="#d8e2e0"/>
    <rect x="36" y="153" width="688" height="420" rx="17" fill="#f7faf8"/>
    <rect x="43" y="198" width="672" height="320" rx="13" fill="#fff" stroke="#e5ece9"/>
    ${rails}${numberedGroups}${labels}${letters}${holes.join('')}
    <rect x="47" y="356" width="666" height="23" rx="8" fill="#e7ecea"/><rect x="52" y="361" width="656" height="13" rx="6" fill="#f8faf9"/>
    ${text(380,169,'+  POWER RAILS',8,'#bb6568',800,'middle')}
    ${text(380,542,'−  GROUND RAIL',8,'#6288a1',800,'middle')}
    ${text(380,564,'PROTOBOARD  ·  VISTA SUPERIOR',9,'#87969a',700,'middle')}
  </g>`;
}

function resistorGraphic(c16: number, c18: number, y: number): string {
  const cx = (c16 + c18) / 2;
  return `<path d="M${c16} ${y} H${cx - 16} M${cx + 16} ${y} H${c18}" stroke="#b77b43" stroke-width="4" stroke-linecap="round"/>
    <rect x="${cx - 17}" y="${y - 9}" width="34" height="18" rx="8" fill="#efc17e" stroke="#a8753f" stroke-width="2"/>
    <path d="M${cx - 9} ${y - 8}v16m8-16v16m8-16v16" stroke="#8e4d3f" stroke-width="3"/>`;
}

function ledGraphic(c18: number, c20: number, y: number): string {
  const cx = (c18 + c20) / 2;
  return `<path d="M${c18} ${y}H${cx - 14} M${cx + 14} ${y}H${c20}" stroke="#657685" stroke-width="4" stroke-linecap="round"/>
    <path d="M${cx - 12} ${y - 10} Q${cx} ${y - 16} ${cx + 12} ${y - 10} V${y + 8} Q${cx} ${y + 15} ${cx - 12} ${y + 8} Z" fill="#ed5961" stroke="#a73443" stroke-width="2"/>
    <path d="M${cx - 12} ${y + 5}h24" stroke="#fff" stroke-width="2"/><path d="M${cx - 6} ${y - 13}l-8-10m20 10 8-10" stroke="#f5c65f" stroke-width="2.5" stroke-linecap="round"/>`;
}

function wirePaths(c16: number, c20: number): string {
  const d9 = `M235 98 V135 H38 V${rowY.A} H${c16}`;
  const gnd = `M290 98 V135 H722 V${rowY.E} H${c20}`;
  return `<path d="${d9}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${d9}" fill="none" stroke="#e34c55" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${gnd}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${gnd}" fill="none" stroke="#344d62" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function callout(stage: Stage, c16: number, c18: number, c20: number): string {
  const chip = (x: number, y: number, w: number, label: string, bg: string, fg: string) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="${bg}" stroke="#fff" stroke-width="2"/>${text(x + w / 2, y + 16, label, 9, fg, 800, 'middle')}`;
  if (stage.callout === 'columns') return `<path d="M${columnX(16)} 205v-7m${columnX(18)} 205v-7m${columnX(20)} 205v-7" stroke="#d5a232" stroke-width="2"/>${[16,18,20].map(c => `<circle cx="${columnX(c)}" cy="205" r="12" fill="#fff2bd" stroke="#d5a232" stroke-width="2"/>${text(columnX(c),209,String(c),9,'#70571d',800,'middle')}`).join('')}${chip(474,157,226,'LOCALIZA 16 · 18 · 20','#fff3d4','#70571d')}`;
  if (stage.callout === 'resistor') return `${resistorGraphic(c16,c18,rowY.E)}${chip(475,148,225,'220 Ω · COLOCA ENTRE E16 Y E18','#fff0d8','#794f28')}`;
  if (stage.callout === 'polarity') return `${ledGraphic(c18,c20,rowY.C)}${text(508,522,'+ ÁNODO · pata larga',9,'#963b46',800)}${text(508,540,'− CÁTODO · pata corta',9,'#344d62',800)}`;
  if (stage.callout === 'check') return `<rect x="54" y="594" width="652" height="48" rx="16" fill="#e6f5ec" stroke="#b7dbc5"/><circle cx="80" cy="618" r="12" fill="#329b69"/>${text(80,623,'✓',13,'#fff',800,'middle')}${text(103,622,'RECORRIDO CORRECTO: D9 → RESISTENCIA → LED → GND',11,'#256341',800)}`;
  return `<rect x="54" y="594" width="652" height="48" rx="16" fill="#e9f3fb" stroke="#c4dcec"/><rect x="74" y="608" width="25" height="20" rx="5" fill="#fff" stroke="#98b9d0"/><path d="M82 608v-5a5 5 0 0 1 10 0v5" fill="none" stroke="#6388a2" stroke-width="2"/>${text(113,623,'LISTO PARA SUBIR EL PROGRAMA EN ARDUINO IDE',11,'#205983',800)}`;
}

function renderStage(stage: Stage, index: number): string {
  const c16 = columnX(16), c18 = columnX(18), c20 = columnX(20);
  const highlight = [16,18,20];
  const wires = stage.wires ? wirePaths(c16,c20) : '';
  const resistor = stage.resistor ? resistorGraphic(c16,c18,rowY.E) : '';
  const led = stage.led ? ledGraphic(c18,c20,rowY.C) : '';
  const terminals = stage.callout === 'resistor'
    ? [[c16,rowY.E,'#d19b28'],[c18,rowY.E,'#d19b28']]
    : stage.wires
      ? [[c16,rowY.A,'#e34c55'],[c16,rowY.E,'#d19b28'],[c18,rowY.E,'#d19b28'],[c18,rowY.C,'#e34c55'],[c20,rowY.C,'#344d62'],[c20,rowY.E,'#344d62']]
      : [];
  const terminalMarkers = terminals.map(([x,y,color]) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${color}" stroke-width="2.5"/>`).join('');
  const columnNumberMarkers = stage.callout === 'columns' ? '' : [16,18,20].map(c => `<path d="M${columnX(c)} 219v-5" stroke="#d5a232" stroke-width="1.5"/><circle cx="${columnX(c)}" cy="205" r="10" fill="#fff2bd" stroke="#d5a232" stroke-width="1.5"/>${text(columnX(c),208,String(c),8,'#70571d',800,'middle')}`).join('');
  const busy = stage.callout !== 'columns' && stage.callout !== 'check' && stage.callout !== 'upload';
  return `<figure class="gl-assembly-step"><div class="gl-assembly-heading"><span>PASO ${index + 1} DE ${stages.length}</span><h4>${esc(stage.title)}</h4></div>
    <div class="gl-assembly-canvas"><svg viewBox="0 0 760 660" role="img" aria-label="${esc(stage.caption)}">
      <defs><linearGradient id="paper-${index}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5f8f5"/><stop offset="1" stop-color="#edf3f3"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#173b48" flood-opacity=".12"/></filter></defs>
      <rect width="760" height="660" rx="24" fill="url(#paper-${index})"/>
      ${arduinoIllustration(stage.callout === 'upload')}
      ${breadboard(highlight)}
      ${columnNumberMarkers}${wires}${resistor}${led}${terminalMarkers}
      ${callout(stage,c16,c18,c20)}
      ${busy ? `<rect x="544" y="604" width="150" height="24" rx="12" fill="#fff" stroke="#dce5e4"/>${text(619,620,'USB DESCONECTADO',8,'#6e7879',800,'middle')}` : ''}
    </svg></div><p>${esc(stage.caption)}</p><small>${esc(stage.note)}</small></figure>`;
}

export function assemblyStepMarkup(guideId: string, index: number): string {
  if (guideId !== 'led-intermitente' || !Number.isInteger(index) || index < 0 || index >= stages.length) return '';
  return renderStage(stages[index], index);
}
