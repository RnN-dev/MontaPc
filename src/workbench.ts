export const slots = ['board', 'cpu', 'cooler', 'memory', 'gpu', 'storage', 'psu'] as const
export type Slot = typeof slots[number]
export type Cable = 'atx' | 'eps' | 'pcie' | 'cpuFan' | 'pump' | 'frontPanel' | 'sataPower' | 'sataData'
export type Platform = 'AM3+' | 'FM2+' | 'AM4' | 'AM5' | 'LGA775' | 'LGA1155' | 'LGA1150' | 'LGA1151' | 'LGA1200' | 'LGA1700' | 'LGA1851' | 'LGA2011-3' | 'LGA2066' | 'TR4' | 'sTRX4' | 'sTR5'
export type Memory = 'DDR2' | 'DDR3' | 'DDR4' | 'DDR5'

type Specs = {
  board: { socket: Platform; ram: Memory; format: 'mATX' | 'ATX' | 'ITX' | 'E-ATX'; m2: 'NVMe' | 'both' | 'none'; chipset?: string; families?: string[]; dimms?: number }
  cpu: { socket: Platform; watts: number; video: boolean; family?: string; stock?: string; limit?: number }
  cooler: { sockets: Platform[]; capacity: number; height: number; radiator?: number; boxed?: boolean }
  memory: { ram: Memory; gb: number; speed: string; sticks?: number }
  gpu: { length?: number; watts: number; plugs: number; gb: number; connector?: '8-pin' | '16-pin'; rebar?: boolean }
  storage: { interface: 'NVMe' | 'SATA'; gb: number; form?: 'M.2' | '2.5"' | '3.5"' }
  psu: { watts: number; plugs: number; depth: number; sixteen?: boolean; form?: 'ATX' | 'SFX' }
}
export type PartFor<S extends Slot> = { id: string; kind: S; name: string; label: string; price: number; brand?: string; source?: string } & Specs[S]
export type Part = { [S in Slot]: PartFor<S> }[Slot]
export const catalog: { [S in Slot]: PartFor<S>[] } = {
  board: [
    ...marketCatalog.board,
    { kind:'board', id:'atlas', name:'Atlas B550M', label:'AM4 · DDR4 · mATX', price:610, socket:'AM4', ram:'DDR4', format:'mATX', m2:'NVMe' },
    { kind:'board', id:'vector', name:'Vector B650M', label:'AM5 · DDR5 · mATX', price:950, socket:'AM5', ram:'DDR5', format:'mATX', m2:'NVMe' },
    { kind:'board', id:'orbit', name:'Orbit B760', label:'LGA1700 · DDR5 · ATX', price:990, socket:'LGA1700', ram:'DDR5', format:'ATX', m2:'NVMe' },
  ],
  cpu: [
    ...marketCatalog.cpu,
    { kind:'cpu', id:'pulse', name:'Pulse 5600', label:'AM4 · 65 W · sem vídeo integrado', price:730, socket:'AM4', watts:65, video:false },
    { kind:'cpu', id:'flare', name:'Flare 7600', label:'AM5 · 65 W · vídeo integrado', price:1250, socket:'AM5', watts:65, video:true },
    { kind:'cpu', id:'ion', name:'Ion 14600', label:'LGA1700 · 160 W · vídeo integrado', price:1610, socket:'LGA1700', watts:160, video:true },
  ],
  cooler: [
    ...marketCatalog.cooler,
    { kind:'cooler', id:'air', name:'Air 92', label:'AM4 · até 95 W · 124 mm', price:110, sockets:['AM4'], capacity:95, height:124 },
    { kind:'cooler', id:'tower', name:'Tower 120', label:'Multissoquete · até 180 W · 154 mm', price:240, sockets:['AM4','AM5','LGA1700'], capacity:180, height:154 },
    { kind:'cooler', id:'summit', name:'Summit Duo', label:'Multissoquete · até 240 W · 166 mm', price:360, sockets:['AM4','AM5','LGA1700'], capacity:240, height:166 },
  ],
  memory: [
    ...marketCatalog.memory,
    { kind:'memory', id:'d4', name:'Core DDR4 16 GB', label:'Kit 2 × 8 GB · 3200 MT/s', price:225, ram:'DDR4', gb:16, speed:'3200 MT/s' },
    { kind:'memory', id:'d5', name:'Core DDR5 16 GB', label:'Kit 2 × 8 GB · 5200 MT/s', price:355, ram:'DDR5', gb:16, speed:'5200 MT/s' },
    { kind:'memory', id:'d5pro', name:'Core DDR5 32 GB', label:'Kit 2 × 16 GB · 6000 MT/s', price:540, ram:'DDR5', gb:32, speed:'6000 MT/s' },
  ],
  gpu: [
    ...marketCatalog.gpu,
    { kind:'gpu', id:'spark', name:'Spark 6600', label:'8 GB · 240 mm · 1 × cabo PCIe', price:1250, length:240, watts:132, plugs:1, gb:8 },
    { kind:'gpu', id:'nova', name:'Nova 7700', label:'12 GB · 292 mm · 2 × cabos PCIe', price:2180, length:292, watts:245, plugs:2, gb:12 },
    { kind:'gpu', id:'titan', name:'Titan X', label:'16 GB · 340 mm · 3 × cabos PCIe', price:3300, length:340, watts:355, plugs:3, gb:16 },
  ],
  storage: [
    ...marketCatalog.storage,
    { kind:'storage', id:'dash', name:'Dash NVMe 500 GB', label:'M.2 NVMe · 500 GB', price:210, interface:'NVMe', gb:500 },
    { kind:'storage', id:'dashpro', name:'Dash NVMe 1 TB', label:'M.2 NVMe · 1 TB', price:325, interface:'NVMe', gb:1000 },
    { kind:'storage', id:'legacy', name:'Legacy M.2 1 TB', label:'M.2 SATA · 1 TB', price:295, interface:'SATA', gb:1000 },
  ],
  psu: [
    ...marketCatalog.psu,
    { kind:'psu', id:'volt450', name:'Volt 450', label:'450 W · 1 PCIe · 140 mm', price:285, watts:450, plugs:1, depth:140 },
    { kind:'psu', id:'volt650', name:'Volt 650', label:'650 W · 2 PCIe · 150 mm', price:410, watts:650, plugs:2, depth:150 },
    { kind:'psu', id:'volt850', name:'Volt 850', label:'850 W · 3 PCIe · 170 mm', price:560, watts:850, plugs:3, depth:170 },
  ],
}

export const slotNames: Record<Slot, string> = {
  board:'Placa-mãe', cpu:'Processador', cooler:'Cooler', memory:'Memória RAM',
  gpu:'Placa de vídeo', storage:'Armazenamento', psu:'Fonte',
}
export const cableNames: Record<Cable, string> = {
  atx:'ATX 24 pinos', eps:'EPS da CPU', pcie:'Energia da GPU', cpuFan:'CPU_FAN',
  pump:'AIO_PUMP', frontPanel:'PWR SW · painel frontal', sataPower:'SATA · alimentação', sataData:'SATA · dados',
}
export const cables = Object.keys(cableNames) as Cable[]
export const cases = {
  mini: { name:'Núcleo M2', format:'mATX', gpu:280, cooler:155, psu:150, price:285, radiator:[120,240], airflow:.85 },
  mid: { name:'Núcleo T4', format:'ATX', gpu:330, cooler:170, psu:180, price:360, radiator:[120,240,280], airflow:1 },
  tower: { name:'Núcleo X6', format:'E-ATX', gpu:380, cooler:185, psu:220, price:490, radiator:[120,240,280,360], airflow:1.14 },
} as const
export type CaseId = keyof typeof cases
export const assemblyControls = {
  standoffs:{ slot:'board', label:'Fixar a placa-mãe nos espaçadores', done:'Placa-mãe fixada' },
  socketOpen:{ slot:'cpu', label:'Abrir a alavanca do soquete', done:'Alavanca aberta · fechar' },
  paste:{ slot:'cooler', label:'Preparar pasta térmica', done:'Interface térmica pronta' },
  ramOpen:{ slot:'memory', label:'Abrir as travas DIMM', done:'Travas abertas · fechar' },
  gpuLocked:{ slot:'gpu', label:'Fixar a GPU no gabinete', done:'GPU fixada' },
  driveLocked:{ slot:'storage', label:'Fixar o armazenamento', done:'Armazenamento fixado' },
  psuLocked:{ slot:'psu', label:'Parafusar a fonte', done:'Fonte fixada' },
  radiator:{ slot:'cooler', label:'Fixar radiador no gabinete', done:'Radiador fixado' },
  adapter:{ slot:'psu', label:'Instalar suporte SFX → ATX', done:'Suporte SFX instalado' },
  rebar:{ slot:'gpu', label:'Habilitar Resizable BAR na BIOS', done:'Resizable BAR habilitado' },
} as const satisfies Record<string, { slot: Slot; label: string; done: string }>
export type AssemblyStep = keyof typeof assemblyControls
export const fastenerPoints = {
  standoffs:['superior esquerdo','superior direito','inferior esquerdo','inferior direito'],
  ramOpen:['superior','inferior'],
  gpuLocked:['superior','inferior'],
  driveLocked:['de retenção'],
  psuLocked:['superior esquerdo','superior direito','inferior esquerdo','inferior direito'],
  radiator:['superior esquerdo','superior direito','inferior esquerdo','inferior direito'],
} as const satisfies Partial<Record<AssemblyStep, readonly string[]>>
export type FastenerStep = keyof typeof fastenerPoints
export type Build = { enclosure: CaseId; parts: Partial<Record<Slot, string>>; cables: Record<Cable, boolean>; assembly?: Partial<Record<AssemblyStep, boolean>>; fasteners?: Partial<Record<FastenerStep, number>> }
export type Check = { label: string; reason: string; slot?: Slot; cable?: Cable }
const disconnected: Record<Cable, boolean> = { atx:false, eps:false, pcie:false, cpuFan:false, pump:false, frontPanel:false, sataPower:false, sataData:false }
export const emptyBuild: Build = { enclosure:'mid', parts:{}, cables:disconnected }
export const benchBuild: Build = { ...emptyBuild, parts:{ board:'msi-b550m-pro-vdh' }, assembly:{ standoffs:true } }
export const budgetBuild: Build = {
  enclosure:'mini', parts:{ board:'msi-b550m-pro-vdh', cpu:'r5-5600', cooler:'stock-stealth-am4', memory:'hyperx-fury-ddr4-16-3200', gpu:'amd-rx-6600', storage:'kingston-nv2', psu:'msi-mag-a550bn' },
  cables:{ ...disconnected, atx:true, eps:true, pcie:true, cpuFan:true, frontPanel:true },
}
export const integratedBuild: Build = {
  enclosure:'mid', parts:{ board:'msi-b650m', cpu:'r5-7600', cooler:'stock-stealth-am5', memory:'kingston-fury-beast-ddr5-16-5200', storage:'kingston-nv3', psu:'msi-mag-a550bn' },
  cables:{ ...disconnected, atx:true, eps:true, cpuFan:true, frontPanel:true },
}
export const scenarios = [
  { id:'budget', name:'Bancada econômica', brief:'Monte e dê boot com até R$ 4.000 em peças simuladas.', build:benchBuild, target:4000 },
  { id:'compact', name:'Gabinete compacto', brief:'Dê boot usando o gabinete Núcleo M2 e uma GPU dedicada.', build:{ ...benchBuild, enclosure:'mini' as const } },
  { id:'repair', name:'O computador não liga', brief:'A montagem chegou pronta. Descubra o que impede o boot sem trocar as peças.', build:{ ...budgetBuild, cables:{ ...budgetBuild.cables, eps:false } } },
  { id:'legacy', name:'Reviver o LGA1155', brief:'Monte um PC LGA1155 com memória DDR3 e HD SATA. Teste o boot.', build:{ ...emptyBuild, parts:{ board:'asus-p8h61-m' }, assembly:{ standoffs:true } } },
  { id:'liquid', name:'Montar o AIO', brief:'Dê boot com water cooler e rode o perfil de benchmark por 8 segundos.', build:{ ...integratedBuild, enclosure:'tower' as const, parts:{ ...integratedBuild.parts, cooler:undefined } } },
]

export function partById<S extends Slot>(slot: S, id?: string): PartFor<S> | undefined {
  const group: PartFor<S>[] = catalog[slot]
  return group.find(part => part.id === id)
}

export function setPart(build: Build, slot: Slot, id?: string): Build {
  const parts = { ...build.parts }
  if (id) parts[slot] = id
  else delete parts[slot]

  const wires = { ...build.cables }
  if (slot === 'psu' || slot === 'board') {
    wires.atx = false
    wires.eps = false
  }
  if (slot === 'psu' || slot === 'gpu') wires.pcie = false
  if (slot === 'board') {
    wires.cpuFan = false
    wires.pump = false
    wires.frontPanel = false
  }
  if (slot === 'cooler') {
    wires.cpuFan = false
    wires.pump = false
  }
  if (slot === 'storage' || slot === 'psu') wires.sataPower = false
  if (slot === 'storage' || slot === 'board') wires.sataData = false
  return { ...build, parts, cables:wires }
}

function baseAssembly(build: Build): Record<AssemblyStep, boolean> {
  const { assembly, parts } = build
  return {
    standoffs:assembly?.standoffs ?? Boolean(parts.board),
    socketOpen:assembly?.socketOpen ?? false,
    paste:assembly?.paste ?? Boolean(parts.cooler),
    ramOpen:assembly?.ramOpen ?? false,
    gpuLocked:assembly?.gpuLocked ?? Boolean(parts.gpu),
    driveLocked:assembly?.driveLocked ?? Boolean(parts.storage),
    psuLocked:assembly?.psuLocked ?? Boolean(parts.psu),
    radiator:assembly?.radiator ?? Boolean(partById('cooler', parts.cooler)?.radiator),
    adapter:assembly?.adapter ?? false,
    rebar:assembly?.rebar ?? false,
  }
}

export function isFastener(step: AssemblyStep): step is FastenerStep {
  return Object.hasOwn(fastenerPoints, step)
}

const fullMask = (step: FastenerStep) => (1 << fastenerPoints[step].length) - 1

export function fastenerMask(build: Build, step: FastenerStep) {
  return build.fasteners?.[step] ?? (baseAssembly(build)[step] ? fullMask(step) : 0)
}

export function assemblyState(build: Build): Record<AssemblyStep, boolean> {
  const state = baseAssembly(build)
  for (const step of Object.keys(fastenerPoints) as FastenerStep[]) {
    if (build.fasteners?.[step] !== undefined) state[step] = build.fasteners[step] === fullMask(step)
  }
  return state
}

export function toggleAssemblyPoint(build: Build, step: AssemblyStep, index = 0): Build {
  if (!stepAvailable(build, step)) return build
  if (!isFastener(step)) return { ...build, assembly:{ ...build.assembly, [step]:!assemblyState(build)[step] } }
  if (!Number.isInteger(index) || index < 0 || index >= fastenerPoints[step].length) return build
  return { ...build, fasteners:{ ...build.fasteners, [step]:fastenerMask(build, step) ^ (1 << index) } }
}

export function installationBlock(build: Build, slot: Slot, id: string) {
  const state = assemblyState(build)
  if (slot === 'board' && build.parts.board && slots.some(mounted => mounted !== 'board' && mounted !== 'psu' && build.parts[mounted])) {
    return 'Retire as peças da placa-mãe antes de trocar a placa.'
  }
  if (slot !== 'board' && slot !== 'psu' && !state.standoffs) return 'Instale e fixe a placa-mãe nos espaçadores.'
  if (slot === 'cpu' && build.parts.cooler) return 'Remova o cooler antes de trocar o processador.'
  if (slot === 'cpu' && !state.socketOpen) return 'Abra a alavanca do soquete primeiro. Confira o triângulo de alinhamento.'
  if (slot === 'memory' && !state.ramOpen) return 'Abra as travas do DIMM antes de encaixar o kit.'
  if (slot === 'cooler') {
    if (!build.parts.cpu) return 'Instale o processador antes do cooler.'
    if (state.socketOpen) return 'Feche a alavanca do soquete antes de instalar o cooler.'
    if (!state.paste) return 'Prepare a pasta térmica ou confira a pasta pré-aplicada.'
    const cooler = partById('cooler', id)
    if (cooler?.boxed && partById('cpu', build.parts.cpu)?.stock !== id) return 'Esse cooler de caixa pertence a outro processador do catálogo.'
  }
  return undefined
}

export function placePart(build: Build, slot: Slot, id: string): Build {
  const next = setPart(build, slot, id)
  const assembly = assemblyState(build)
  const fasteners = { ...build.fasteners }
  for (const step of Object.keys(fastenerPoints) as FastenerStep[]) {
    if (assemblyControls[step].slot === slot || (slot === 'board' && step === 'ramOpen')) delete fasteners[step]
  }
  if (slot === 'board') { assembly.standoffs = false; assembly.socketOpen = false; assembly.ramOpen = false; assembly.rebar = false }
  if (slot === 'cpu') assembly.paste = false
  if (slot === 'cooler') assembly.radiator = false
  if (slot === 'gpu') assembly.gpuLocked = false
  if (slot === 'storage') assembly.driveLocked = false
  if (slot === 'psu') { assembly.psuLocked = false; assembly.adapter = false }
  return { ...next, assembly, fasteners }
}

export function stepAvailable(build: Build, step: AssemblyStep) {
  const state = assemblyState(build)
  switch (step) {
    case 'standoffs': return Boolean(build.parts.board)
    case 'socketOpen': return state.standoffs && !build.parts.cooler
    case 'paste': return Boolean(build.parts.cpu && !state.socketOpen && !build.parts.cooler)
    case 'ramOpen': return state.standoffs
    case 'adapter': return partById('psu', build.parts.psu)?.form === 'SFX'
    case 'radiator': return Boolean(partById('cooler', build.parts.cooler)?.radiator)
    case 'rebar': return Boolean(build.parts.board && partById('gpu', build.parts.gpu)?.rebar)
    default: return Boolean(build.parts[assemblyControls[step].slot])
  }
}

export function usesSataBay(build: Build) {
  const storage = partById('storage', build.parts.storage)
  return Boolean(storage?.interface === 'SATA' && storage.form !== undefined && storage.form !== 'M.2')
}

export function connectionAvailable(build: Build, cable: Cable) {
  const state = assemblyState(build)
  switch (cable) {
    case 'cpuFan': return Boolean(state.standoffs && build.parts.cooler)
    case 'pump': return Boolean(state.standoffs && partById('cooler', build.parts.cooler)?.radiator)
    case 'frontPanel': return Boolean(build.parts.board && state.standoffs)
    case 'sataPower': return Boolean(usesSataBay(build) && build.parts.psu && state.psuLocked)
    case 'sataData': return Boolean(usesSataBay(build) && state.standoffs)
    case 'pcie': return Boolean(build.parts.psu && state.psuLocked && partById('gpu', build.parts.gpu)?.plugs)
    default: return Boolean(build.parts.psu && state.psuLocked && state.standoffs)
  }
}

export function evaluate(build: Build) {
  const { parts } = build
  const enclosure = cases[build.enclosure]
  const board = partById('board', parts.board)
  const cpu = partById('cpu', parts.cpu)
  const cooler = partById('cooler', parts.cooler)
  const memory = partById('memory', parts.memory)
  const gpu = partById('gpu', parts.gpu)
  const storage = partById('storage', parts.storage)
  const psu = partById('psu', parts.psu)
  const cost = enclosure.price + slots.reduce((sum, slot) => sum + (partById(slot, parts[slot])?.price ?? 0), 0)
  const load = (cpu?.watts ?? 0) + (gpu?.watts ?? 0) + 45
  const recommended = Math.ceil(load * 1.25 / 50) * 50
  const conflicts: Check[] = []
  const sizes = ['ITX','mATX','ATX','E-ATX']
  if (board && sizes.indexOf(board.format) > sizes.indexOf(enclosure.format)) conflicts.push({ slot:'board', label:'Formato da placa-mãe', reason:`${board.format} não cabe neste gabinete. Ele aceita até ${enclosure.format}.` })
  if (cpu && board && cpu.socket !== board.socket) conflicts.push({ slot:'cpu', label:'Soquete incompatível', reason:`${cpu.name} usa ${cpu.socket} e a placa-mãe usa ${board.socket}.` })
  if (cpu && board && cpu.socket === board.socket && cpu.family && board.families && !board.families.includes(cpu.family)) conflicts.push({ slot:'cpu', label:'Chipset e geração', reason:`O chipset ${board.chipset} não está cadastrado para a geração ${cpu.family} nesta placa.` })
  if (memory && board && memory.ram !== board.ram) conflicts.push({ slot:'memory', label:'Geração da RAM', reason:`A placa-mãe aceita ${board.ram}, mas o kit selecionado é ${memory.ram}.` })
  if (memory?.sticks && board?.dimms && memory.sticks > board.dimms) conflicts.push({ slot:'memory', label:'Quantidade de módulos', reason:`O kit tem ${memory.sticks} módulos e a placa tem ${board.dimms} encaixes DIMM.` })
  if (cooler && cpu && !cooler.sockets.includes(cpu.socket)) conflicts.push({ slot:'cooler', label:'Suporte do cooler', reason:`O suporte desse cooler não encaixa no soquete ${cpu.socket}.` })
  if (cooler && cpu && cooler.capacity < cpu.watts) conflicts.push({ slot:'cooler', label:'Capacidade do cooler', reason:`O cooler simula ${cooler.capacity} W de capacidade para uma CPU de ${cpu.watts} W.` })
  if (cooler && cooler.height > enclosure.cooler) conflicts.push({ slot:'cooler', label:'Altura do cooler', reason:`O cooler tem ${cooler.height} mm. O gabinete aceita até ${enclosure.cooler} mm.` })
  if (cooler?.radiator && !(enclosure.radiator as readonly number[]).includes(cooler.radiator)) conflicts.push({ slot:'cooler', label:'Espaço para o radiador', reason:`O radiador tem ${cooler.radiator} mm. Este gabinete aceita ${enclosure.radiator.join(', ')} mm.` })
  const maxGpu = enclosure.gpu - (cooler?.radiator ? 25 : 0)
  if (gpu?.length && gpu.length > maxGpu) conflicts.push({ slot:'gpu', label:'Comprimento da GPU', reason:`A placa de referência mede ${gpu.length} mm. O espaço disponível na simulação é ${maxGpu} mm.` })
  const bay = usesSataBay(build)
  if (board && storage && !bay && (board.m2 === 'none' || (board.m2 !== 'both' && storage.interface !== board.m2))) conflicts.push({ slot:'storage', label:'Interface do SSD', reason:board.m2 === 'none' ? 'Esta placa não tem M.2. Use um disco na baia SATA.' : 'O slot M.2 desta placa usa NVMe. O SSD selecionado é M.2 SATA.' })
  if (psu && psu.depth > enclosure.psu) conflicts.push({ slot:'psu', label:'Profundidade da fonte', reason:`A fonte ocupa ${psu.depth} mm. O gabinete tem espaço para ${enclosure.psu} mm.` })
  if (psu && gpu?.connector === '16-pin' && !psu.sixteen) conflicts.push({ slot:'psu', label:'Conector PCIe de 16 pinos', reason:'Use uma fonte com cabo nativo de 16 pinos nesta bancada. Adaptadores de GPU ficam fora da simulação.' })
  if (psu && gpu && gpu.connector !== '16-pin' && psu.plugs < gpu.plugs) conflicts.push({ slot:'psu', label:'Conectores da GPU', reason:`A GPU precisa de ${gpu.plugs} conexões PCIe. A fonte oferece ${psu.plugs}.` })
  if (psu && psu.watts < load) conflicts.push({ slot:'psu', label:'Potência insuficiente na simulação', reason:`A carga prevista é ${load} W e a fonte é de ${psu.watts} W.` })

  const requiredSlots = slots.filter(slot => slot !== 'storage' && (slot !== 'gpu' || (cpu && !cpu.video)))
  const missing: Check[] = requiredSlots.filter(slot => !parts[slot]).map(slot => ({
    slot, label:slotNames[slot], reason:'Instale a peça neste encaixe.',
  }))
  const state = assemblyState(build)
  const assemblyTasks: [boolean, Slot, string][] = [
    [Boolean(board) && !state.standoffs, 'board', 'Fixar placa-mãe nos espaçadores'],
    [Boolean(cpu) && state.socketOpen, 'cpu', 'Fechar alavanca do soquete'],
    [Boolean(cpu) && !state.paste, 'cooler', 'Preparar pasta térmica'],
    [Boolean(memory) && fastenerMask(build, 'ramOpen') > 0, 'memory', 'Fechar travas da RAM'],
    [Boolean(gpu) && !state.gpuLocked, 'gpu', 'Fixar GPU'],
    [Boolean(storage) && !state.driveLocked, 'storage', 'Fixar armazenamento'],
    [Boolean(psu) && !state.psuLocked, 'psu', 'Parafusar fonte'],
    [Boolean(cooler?.radiator) && !state.radiator, 'cooler', 'Fixar radiador'],
    [psu?.form === 'SFX' && !state.adapter, 'psu', 'Colocar suporte de fonte SFX'],
  ]
  const assemblyPending: Check[] = assemblyTasks.filter(([pending]) => pending).map(([,slot,label]) => ({ slot,label,reason:'Clique no ponto indicado dentro do gabinete.' }))
  const requiredCables: Cable[] = ['atx', 'eps', 'cpuFan', 'frontPanel']
  if (gpu?.plugs) requiredCables.push('pcie')
  if (cooler?.radiator) requiredCables.push('pump')
  if (bay) requiredCables.push('sataPower', 'sataData')
  const pendingCables: Check[] = requiredCables.filter(cable => !build.cables[cable] || !connectionAvailable(build, cable))
    .map(cable => ({ cable, label:cableNames[cable], reason:'Conecte o cabo na porta indicada.' }))

  const hardwareConflicts = conflicts.filter(check => check.slot !== 'storage')
  const canPost = hardwareConflicts.length + missing.length + pendingCables.filter(check => check.cable !== 'sataData' && check.cable !== 'sataPower').length
    + assemblyPending.filter(check => check.slot !== 'storage').length === 0
  const canBoot = canPost && Boolean(storage) && state.driveLocked && !conflicts.some(check => check.slot === 'storage')
    && !pendingCables.some(check => check.cable === 'sataData' || check.cable === 'sataPower')
  const notes: string[] = []
  if (gpu && !gpu.length) notes.push('A medida da GPU varia por fabricante. Confira o comprimento da edição real.')
  if (gpu?.rebar && !state.rebar) notes.push('Intel Arc: habilite Resizable BAR na BIOS para evitar a perda de desempenho simulada.')
  if (board?.chipset && cpu?.family && !conflicts.some(check => check.slot === 'cpu')) notes.push('Confira a lista de CPUs e a versão mínima de BIOS para a revisão real da placa.')
  return { cost, load, recommended, conflicts, missing, pendingCables, assemblyPending, requiredCables, notes, canPost, canBoot,
    lowMargin: Boolean(psu && psu.watts >= load && psu.watts < recommended) }
}

export function decodeBuild(raw: unknown): Build {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Escolha um arquivo de montagem do MontaPC.')
  const input = raw as Partial<Build>
  if (typeof input.enclosure !== 'string' || !Object.hasOwn(cases, input.enclosure) ||
      !input.parts || typeof input.parts !== 'object' || Array.isArray(input.parts) ||
      !input.cables || typeof input.cables !== 'object' || Array.isArray(input.cables)) {
    throw new Error('A montagem está incompleta ou em formato desconhecido.')
  }
  const result: Build = { enclosure:input.enclosure, parts:{}, cables:{ ...disconnected } }
  for (const slot of slots) {
    const id = input.parts[slot]
    if (id === undefined) continue
    if (!partById(slot, id)) throw new Error(`Peça desconhecida no encaixe ${slotNames[slot]}.`)
    result.parts[slot] = id
  }
  if (!result.parts.board && slots.some(slot => slot !== 'psu' && result.parts[slot])) {
    throw new Error('A montagem tem componentes encaixados sem uma placa-mãe.')
  }
  if (!result.parts.cpu && result.parts.cooler) throw new Error('O cooler precisa de um processador instalado.')
  if (input.assembly !== undefined) {
    if (!input.assembly || typeof input.assembly !== 'object' || Array.isArray(input.assembly)) throw new Error('Estado de montagem inválido.')
    result.assembly = {}
    for (const step of Object.keys(assemblyControls) as AssemblyStep[]) {
      const value = input.assembly[step]
      if (value === undefined) continue
      if (typeof value !== 'boolean') throw new Error('Estado de montagem inválido.')
      result.assembly[step] = value
    }
  }
  if (input.fasteners !== undefined) {
    if (!input.fasteners || typeof input.fasteners !== 'object' || Array.isArray(input.fasteners)) throw new Error('Estado dos parafusos e travas inválido.')
    result.fasteners = {}
    for (const step of Object.keys(fastenerPoints) as FastenerStep[]) {
      const mask = input.fasteners[step]
      if (mask === undefined) continue
      if (!Number.isInteger(mask) || mask < 0 || mask > fullMask(step)) throw new Error('Estado dos parafusos e travas inválido.')
      result.fasteners[step] = mask
    }
  }
  for (const cable of cables) {
    const value = input.cables[cable]
    if (value !== undefined && typeof value !== 'boolean') throw new Error('Estado de cabo inválido.')
    const legacy = value === undefined && (cable === 'cpuFan' || cable === 'frontPanel')
    result.cables[cable] = Boolean((value || legacy) && connectionAvailable(result, cable))
  }
  return result
}

export const money = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL', maximumFractionDigits:0, minimumFractionDigits:0 })
import { marketCatalog } from './catalog.ts'

