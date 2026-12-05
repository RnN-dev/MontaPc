import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, CSSProperties, ReactNode } from 'react'
import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpFromLine, Cable as CableIcon,
  Check, ChevronDown, ChevronRight, CircuitBoard, Cpu, Fan, FolderOpen, Gauge,
  Gpu, HardDrive, Info, Link, ListChecks, Maximize, MemoryStick, Move, Plus,
  Power, RotateCcw, Save, Search, Target, Trash2, Undo2, X, Zap, Wrench,
} from 'lucide-react'
import {
  assemblyControls, assemblyState, budgetBuild, cableNames, cases, catalog, connectionAvailable, decodeBuild,
  emptyBuild, evaluate, fastenerMask, fastenerPoints, installationBlock, integratedBuild, isFastener, money, partById, placePart, scenarios, setPart, slotNames, slots, stepAvailable, toggleAssemblyPoint, usesSataBay,
} from './workbench'
import type { AssemblyStep, Build, Cable, CaseId, Check as BuildCheck, Slot } from './workbench'
import { advanceTemperature, thermalTarget } from './thermal'
import type { Profile, Reading } from './thermal'
import { ThermalPanel } from './ThermalPanel'
import { CableGuide } from './CableGuide'
import { cableGuide } from './wiring'
import './App.css'
import './motion.css'

const icons = { board:CircuitBoard, cpu:Cpu, cooler:Fan, memory:MemoryStick, gpu:Gpu, storage:HardDrive, psu:Zap }
const requiredLabels = { board:'Espaçadores', cpu:'Soquete', cooler:'Dissipador', memory:'DIMM', gpu:'PCIe ×16', storage:'M.2 / SATA', psu:'Alimentação' }
const allSteps = Object.keys(assemblyControls) as AssemblyStep[]
const slotGuide: Record<Slot, string> = {
  board:'Clique nos quatro parafusos da placa-mãe para fixá-la nos espaçadores. Clique de novo para soltar.',
  cpu:'Clique na alavanca ao lado do soquete para abrir. Alinhe o triângulo da CPU, encaixe e clique na alavanca para fechar.',
  cooler:'Clique no centro da CPU para aplicar a pasta térmica. Num AIO, aperte os quatro parafusos do radiador e conecte a bomba.',
  memory:'Clique nas duas travas nas pontas do DIMM. Alinhe o entalhe do kit, encaixe e clique nas travas para fechar.',
  gpu:'Encaixe no PCIe ×16 e fixe o espelho no gabinete. Ligue o cabo da fonte quando a GPU exigir.',
  storage:'Parafuse um M.2 na placa. Para SSD ou HD na baia, conecte dados SATA na placa e energia SATA na fonte.',
  psu:'Parafuse a fonte e ligue os cabos corretos. ATX alimenta a placa, EPS alimenta a CPU.',
}
const stageNumbers = { board:1, cpu:2, cooler:3, memory:4, gpu:5, storage:6, psu:7 }
const storageKey = 'montapc.workspace.v1'
const normalize = (text: string) => text.normalize('NFD').replaceAll(/\p{Diacritic}/gu, '').toLowerCase().trim()
type Mode = 'challenges' | 'library' | 'help' | 'reset'
type Boot = 'off' | 'checking' | 'failure' | 'post' | 'boot'
type Saved = { name: string; build: Build }
type PointTarget = `point-${AssemblyStep}-${number}`
type CameraTarget = Slot | 'bay' | Cable | PointTarget
type CameraShot = { target: CameraTarget; action: 'inspect' | 'install' | 'remove' | 'adjust' | 'connect'; label: string; id: number; removed?: string }
const motherboardSlots = new Set<Slot>(['cpu', 'cooler', 'memory', 'gpu', 'storage'])
const pointPositions: Record<AssemblyStep, readonly [number, number][]> = {
  standoffs:[[12,13],[76,13],[12,71],[75,71]],
  socketOpen:[[55,39]], paste:[[45,34]], ramOpen:[[69,19],[69,50]],
  gpuLocked:[[18,61],[18,71]], driveLocked:[[76,56]],
  psuLocked:[[13,82],[41,82],[13,90],[41,90]],
  radiator:[[85,15],[93,15],[85,59],[93,59]], adapter:[[28,88]], rebar:[[26,47]],
}
const fastenerNames = {
  standoffs:'parafuso da placa-mãe', ramOpen:'trava DIMM', gpuLocked:'parafuso da GPU',
  driveLocked:'parafuso do armazenamento', psuLocked:'parafuso da fonte', radiator:'parafuso do radiador',
} as const

function pointLabel(step: AssemblyStep, index: number, engaged: boolean) {
  if (!isFastener(step)) {
    if (step === 'socketOpen') return engaged ? 'Fechar a alavanca do soquete' : 'Abrir a alavanca do soquete'
    if (step === 'paste') return engaged ? 'Limpar a pasta térmica' : 'Aplicar a pasta térmica'
    return engaged ? assemblyControls[step].done : assemblyControls[step].label
  }
  const action = step === 'ramOpen' ? engaged ? 'Fechar' : 'Abrir' : engaged ? 'Soltar' : 'Apertar'
  return `${action} ${fastenerNames[step]} ${fastenerPoints[step][index]}`
}

function initialWorkspace(): { build: Build; message?: string; shared?: boolean } {
  const shared = new URLSearchParams(window.location.hash.slice(1)).get('build')
  try {
    if (shared) return { build:decodeBuild(JSON.parse(shared)), message:'Montagem do link carregada.', shared:true }
    const cached = localStorage.getItem(storageKey)
    if (cached) return { build:decodeBuild(JSON.parse(cached)) }
  } catch {
    return { build:emptyBuild, message:'Não foi possível abrir a montagem anterior. A bancada está vazia.' }
  }
  return { build:emptyBuild }
}

function initialSaved(): Saved[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey + '.saved') ?? '[]')
    if (!Array.isArray(data)) return []
    return data.slice(0, 12).flatMap(entry => {
      if (typeof entry?.name !== 'string') return []
      try { return [{ name:entry.name.slice(0, 50), build:decodeBuild(entry.build) }] } catch { return [] }
    })
  } catch { return [] }
}

function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onClose={onClose} aria-labelledby="dialog-title">
    <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-btn" aria-label="Fechar" onClick={onClose}><X size={19}/></button></div>
    {children}
  </dialog>
}

function FanGraphic({ type }: { type: string }) {
  return <span className={`fan fan-${type}`}><i className="fan-rim"/><i className="fan-rotor"/><i className="fan-hub"/><i className="fan-lit"/></span>
}

function ComponentArt({ slot }: { slot: Slot }) {
  return <span className={`component-art art-${slot}`} aria-hidden="true">
    {slot === 'cooler' && <FanGraphic type="cooler"/>}
    {slot === 'gpu' && <><FanGraphic type="card"/><FanGraphic type="card"/><span className="pcb-edge"/></>}
    {slot === 'memory' && <><i/><i/><i/><i/></>}
    {slot === 'psu' && <><FanGraphic type="psu"/><b>VOLT</b></>}
    {slot === 'cpu' && <b>CPU</b>}
    {slot === 'storage' && <><i/><i/><i/></>}
  </span>
}

function Chassis({ build, active, view, boot, dragging, shot, selectedCable, onSelect, onDrop, onCable, onOverview, onPoint }: {
  build: Build; active: Slot; view: 'parts' | 'wiring'; boot: Boot; dragging: Slot | null; shot?: CameraShot; selectedCable: Cable
  onSelect: (slot: Slot, target?: CameraTarget) => void; onDrop: (slot: Slot, id: string, bay?: boolean) => void
  onCable: (cable: Cable) => void
  onOverview: () => void
  onPoint: (step: AssemblyStep, index: number) => void
}) {
  const running = boot === 'post' || boot === 'boot'
  const state = assemblyState(build)
  const board = partById('board', build.parts.board)
  const boardArt = board ?? partById('board', shot?.target === 'board' ? shot.removed : undefined)
  const guide = view === 'wiring' ? cableGuide(build, selectedCable) : undefined
  const camera = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const node = camera.current
    const scene = frame.current
    if (!node || !scene) return
    function position() {
      if (!node || !scene) return
      const anchor = shot ? scene.querySelector<HTMLElement>(`[data-camera-anchor="${shot.target}"]`) : null
      const scale = anchor && shot ? /^point-(standoffs|psuLocked|radiator)-/.test(shot.target) ? 1.085
        : shot.target.startsWith('point-') ? 1.27 : shot.target === 'board' ? 1.16 : shot.target === 'gpu' ? 1.37 : 1.68 : 1
      const pan = (center: number, size: number) => `${Math.min(0, Math.max(size * (1 - scale), size / 2 - center * scale))}px`
      node.style.setProperty('--camera-scale', String(scale))
      node.style.setProperty('--camera-x', anchor ? pan(anchor.offsetLeft + anchor.offsetWidth / 2, scene.clientWidth) : '0px')
      node.style.setProperty('--camera-y', anchor ? pan(anchor.offsetTop + anchor.offsetHeight / 2, scene.clientHeight) : '0px')
    }
    position()
    if (!('ResizeObserver' in window)) return
    const observer = new ResizeObserver(position)
    observer.observe(scene)
    return () => observer.disconnect()
  }, [shot, view])

  return <div className={`chassis-wrap ${running ? 'is-running' : ''} ${boot === 'checking' ? 'is-checking' : ''} ${boot === 'failure' ? 'is-fault' : ''} view-${view}`}>
    <div className="camera-window" data-camera-action={shot?.action} data-camera-target={shot?.target}
      onFocusCapture={event => {
        if (shot && event.target instanceof HTMLElement && event.target.matches(':focus-visible') && event.target.dataset.cameraAnchor !== shot.target) onOverview()
      }}>
    <div className="camera-track" ref={camera}>
    <div className="chassis" ref={frame} aria-label="Gabinete interativo">
      <div className="case-lip" aria-hidden="true"><i/><i/><i/><span/><span/><span/></div>
      <div className="case-inner" aria-hidden="true">
        <div className="case-back"/><div className="case-floor"/><div className="case-vents"/>
        <div className="case-fans"><FanGraphic type="rear"/><FanGraphic type="front"/><FanGraphic type="front-aux"/></div>
        {boardArt && <div key={boardArt.id} className={`board-surface ${board ? '' : 'board-exit'}`} data-board-format={boardArt.format} data-board-socket={boardArt.socket}>
          <i className="board-trace"/><i className="board-trace"/><i className="chipset"/><i className="io-shield"/><i className="board-capacitors"/><i className="board-rails"/>
          <i className="board-label">{boardArt.chipset ?? boardArt.socket} / {boardArt.format}<small>{boardArt.name}</small></i>
          <i className="vrm-bank"/><i className="dimm-rails"/><i className="m2-rail"/><i className="atx-header"/><i className="eps-header"/><i className="mount-hole"/><i className="mount-hole end"/>
        </div>}
        {!boardArt && <div className="bare-tray"><i/><i/><i/><i/></div>}
        <div className="case-screws"><i/><i/><i/><i/></div>
        <div className="case-led"/><div className="case-scan"/>
        <div className="feet"><i/><i/></div>
      </div>
      {guide && <div className={`wire-path ${build.cables[selectedCable] ? 'connected' : ''}`} aria-hidden="true">
        {guide.points.slice(1).map(([x,y], index) => {
          const [fromX,fromY] = guide.points[index]
          return <span key={index} className={fromY === y ? 'horizontal' : 'vertical'} style={{
            left:`${Math.min(x,fromX)}%`, top:`${Math.min(y,fromY)}%`,
            width:`${Math.abs(x-fromX)}%`, height:`${Math.abs(y-fromY)}%`,
          }}/>
        })}
      </div>}
      {guide && <span className="wire-letter source wire-origin" aria-hidden="true"
        style={{ left:`${guide.points[0][0]}%`, top:`${guide.points[0][1]}%` }}>A</span>}
      {guide && <button type="button" className="cable-port wire-letter destination" data-camera-anchor={selectedCable}
        data-camera-focal={shot?.target === selectedCable || undefined}
        style={{ left:`${guide.points.at(-1)![0]}%`, top:`${guide.points.at(-1)![1]}%` }}
        disabled={!connectionAvailable(build, selectedCable)}
        aria-label={`Ponto B: ${build.cables[selectedCable] ? 'desconectar' : 'conectar'} ${guide.name}`} title={guide.destination}
        aria-pressed={build.cables[selectedCable]} onClick={() => onCable(selectedCable)}>B</button>}
      {partById('cooler', build.parts.cooler)?.radiator &&
        <span className={`radiator-graphic ${state.radiator ? '' : 'radiator-loose'}`} aria-hidden="true"><FanGraphic type="front"/><FanGraphic type="front-aux"/><i/><i/></span>}
      {slots.filter(slot => Boolean(board) || !motherboardSlots.has(slot)).map(slot => {
        const part = slot === 'storage' && usesSataBay(build) ? undefined : partById(slot, build.parts[slot])
        const leaving = !part && shot?.target === slot && Boolean(shot.removed)
        const Icon = icons[slot]
        const name = slot === 'storage' ? 'SSD M.2' : slotNames[slot]
        return <button key={slot} type="button" disabled={view === 'wiring'} aria-pressed={active === slot} data-camera-anchor={slot} data-camera-focal={shot?.target === slot || undefined}
          aria-label={`Encaixe: ${name}${part ? `, ${part.name} instalada` : ', vazio'}`}
          className={`slot slot-${slot} ${part ? 'installed' : 'vacant'} ${active === slot ? 'selected' : ''} ${dragging === slot ? 'drop-ready' : ''} ${(slot === 'cpu' && state.socketOpen) || (slot === 'memory' && state.ramOpen) ? 'socket-open' : ''}`}
          onClick={() => onSelect(slot)}
          onDragOver={event => { if (dragging) event.preventDefault() }}
          onDrop={event => { event.preventDefault(); onDrop(slot, event.dataTransfer.getData('text/plain'), slot === 'storage' ? false : undefined) }}>
          {(part || leaving) && slot !== 'board' && <ComponentArt key={part?.id ?? shot?.removed} slot={slot}/>}
          <span className="slot-caption">{part ? <Check size={12}/> : <Icon size={13}/>}<span>{slot === 'board' && !part ? 'Instalar placa-mãe' : name}</span></span>
        </button>
      })}
      <button type="button" disabled={view === 'wiring'} aria-label="Baia SATA do gabinete" data-camera-anchor="bay" data-camera-focal={shot?.target === 'bay' || undefined} className={`slot slot-bay ${usesSataBay(build) ? 'installed' : 'vacant'} ${dragging === 'storage' ? 'drop-ready' : ''}`}
        onClick={() => onSelect('storage', 'bay')} onDragOver={event => { if (dragging) event.preventDefault() }}
        onDrop={event => { event.preventDefault(); onDrop('storage', event.dataTransfer.getData('text/plain'), true) }}>
        {(usesSataBay(build) || (shot?.target === 'bay' && shot.removed)) && <ComponentArt key={build.parts.storage ?? shot?.removed} slot="storage"/>}<span className="slot-caption"><HardDrive size={13}/> Baia SATA</span>
      </button>
      {view === 'parts' && allSteps.filter(step => stepAvailable(build, step)).flatMap(step => {
        const points = step === 'driveLocked' && usesSataBay(build) ? [[90,87]] : pointPositions[step]
        return points.map(([x,y], index) => {
          const engaged = isFastener(step) ? Boolean(fastenerMask(build, step) & (1 << index)) : state[step]
          const target: PointTarget = `point-${step}-${index}`
          const label = pointLabel(step, index, engaged)
          const kind = step === 'socketOpen' || step === 'ramOpen' ? 'latch' : isFastener(step) ? 'screw' : step === 'paste' ? 'paste' : 'option'
          return <button key={target} type="button" className={`physical-point point-${kind} ${assemblyControls[step].slot === active ? 'point-active' : ''}`}
            style={{ '--point-x':`${x}%`, '--point-y':`${y}%` } as CSSProperties}
            aria-label={label} title={label} aria-pressed={engaged} data-camera-anchor={target}
            data-camera-focal={shot?.target === target || undefined} onClick={() => onPoint(step, index)}>
            <span aria-hidden="true">{kind === 'paste' ? '●' : kind === 'option' ? <Wrench size={12}/> : null}</span>
          </button>
        })
      })}
    </div>
    </div>
    </div>
    {shot && <span className="camera-label" key={shot.id}><Maximize size={12}/>{shot.label}</span>}
  </div>
}

function App() {
  const [initial] = useState(initialWorkspace)
  const [build, setBuild] = useState(initial.build)
  const [history, setHistory] = useState<Build[]>([])
  const [saved, setSaved] = useState(initialSaved)
  const [active, setActive] = useState<Slot>(initial.build.parts.board ? 'cpu' : 'board')
  const [view, setView] = useState<'parts' | 'wiring'>('parts')
  const [chosenCable, setChosenCable] = useState<Cable>()
  const [boot, setBoot] = useState<Boot>('off')
  const [mode, setMode] = useState<Mode>()
  const [mission, setMission] = useState<string>()
  const [dragging, setDragging] = useState<Slot | null>(null)
  const [shot, setShot] = useState<CameraShot>()
  const shotId = useRef(0)
  const [notice, setNotice] = useState(initial.message ? { text:initial.message, type:'info', count:1 } : undefined)
  const [details, setDetails] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [storageReady, setStorageReady] = useState(true)
  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('')
  const [fitOnly, setFitOnly] = useState(false)
  const [ambient, setAmbient] = useState(24)
  const [profile, setProfile] = useState<Profile>('idle')
  const [samples, setSamples] = useState<Reading[]>([])
  const input = useRef<HTMLInputElement>(null)
  const bench = useRef<HTMLDivElement>(null)
  const inventory = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const reading = useRef<Reading>(undefined)
  const [benchVisible, setBenchVisible] = useState(true)
  const timer = useRef<number>(undefined)
  const analysis = evaluate(build)
  const selectedCable = (chosenCable && analysis.requiredCables.includes(chosenCable) ? chosenCable : undefined)
    ?? analysis.requiredCables.find(cable => !build.cables[cable] && connectionAvailable(build, cable))
    ?? analysis.requiredCables.find(cable => !build.cables[cable]) ?? analysis.requiredCables[0]
  const assembly = assemblyState(build)
  const selectedPart = partById(active, build.parts[active])
  const selectedCpu = partById('cpu', build.parts.cpu)
  const searchQuery = normalize(search)
  const brands = [...new Set(catalog[active].flatMap(part => part.brand ? [part.brand] : []))].sort()
  const listing = useMemo(() => catalog[active]
    .filter(part => part.brand || build.parts[active] === part.id)
    .filter(part => (!brand || part.brand === brand) && (!('boxed' in part) || !part.boxed || part.id === partById('cpu', build.parts.cpu)?.stock))
    .filter(part => {
      if (!searchQuery) return true
      const searchable = normalize(`${part.brand ?? ''} ${part.name} ${part.label}`)
      return searchQuery.split(/\s+/).every(word => searchable.includes(word))
    })
    .map(part => ({ part, conflict:evaluate(setPart(build, active, part.id)).conflicts.find(issue => issue.slot === active || issue.slot === 'cpu' && active === 'board') }))
    .filter(item => !fitOnly || !item.conflict)
    .sort((a, b) => Number(Boolean(b.part.brand)) - Number(Boolean(a.part.brand)) || Number(Boolean(a.conflict)) - Number(Boolean(b.conflict))),
  [active,brand,build,fitOnly,searchQuery])
  const CurrentIcon = icons[active]
  const challenge = scenarios.find(item => item.id === mission)
  const complete = slots.filter(slot => build.parts[slot]).length
  const booted = boot === 'boot' || boot === 'post'
  const missionPassed = boot === 'boot' && challenge && (
    challenge.target ? analysis.cost <= challenge.target :
    challenge.id === 'compact' ? build.enclosure === 'mini' && Boolean(build.parts.gpu) :
    challenge.id === 'legacy' ? selectedCpu?.socket === 'LGA1155' && partById('memory', build.parts.memory)?.ram === 'DDR3' && partById('storage', build.parts.storage)?.form === '3.5"' :
    challenge.id === 'liquid' ? Boolean(partById('cooler', build.parts.cooler)?.radiator) && profile === 'benchmark' && samples.length >= 9 :
    slots.every(slot => build.parts[slot] === budgetBuild.parts[slot]) && build.enclosure === budgetBuild.enclosure
  )

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(build))
    } catch {
      const warning = window.setTimeout(() => setStorageReady(false), 0)
      return () => window.clearTimeout(warning)
    }
  }, [build])
  useEffect(() => {
    try {
      localStorage.setItem(storageKey + '.saved', JSON.stringify(saved))
    } catch {
      const warning = window.setTimeout(() => setStorageReady(false), 0)
      return () => window.clearTimeout(warning)
    }
  }, [saved])
  useEffect(() => {
    if (initial.shared) window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [initial.shared])
  useEffect(() => {
    const node = viewport.current
    if (!node || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setBenchVisible(entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (!shot) return
    const timerId = window.setTimeout(() => setShot(undefined), shot.action === 'inspect' ? 1850 : 2350)
    return () => window.clearTimeout(timerId)
  }, [shot])
  useEffect(() => {
    if (!shot) return
    function closeDetail(event: KeyboardEvent) {
      if (event.key === 'Escape') setShot(undefined)
    }
    window.addEventListener('keydown', closeDetail)
    return () => window.removeEventListener('keydown', closeDetail)
  }, [shot])
  useEffect(() => {
    if (boot !== 'boot') return
    const target = thermalTarget(build, profile, ambient)
    const tick = (seconds: number) => {
      const next = advanceTemperature(reading.current ?? { cpu:ambient, watts:0 }, target, seconds)
      reading.current = next
      setSamples(previous => [...previous.slice(-29), next])
    }
    tick(0)
    const interval = window.setInterval(() => { if (!document.hidden) tick(1) }, 1000)
    return () => window.clearInterval(interval)
  }, [ambient,boot,build,profile])
  useEffect(() => {
    if (!notice) return
    const expiry = window.setTimeout(() => setNotice(undefined), 3300)
    return () => window.clearTimeout(expiry)
  }, [notice])
  useEffect(() => {
    if (!expanded) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setExpanded(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [expanded])

  function announce(text: string, type = 'info') {
    setNotice(previous => ({ text, type, count:(previous?.count ?? 0) + 1 }))
  }

  function focusCamera(target: CameraTarget, action: CameraShot['action'], label: string, removed?: string) {
    setShot({ target, action, label, removed, id:++shotId.current })
    if ((action === 'install' || action === 'remove') && window.matchMedia('(max-width: 690px)').matches) {
      viewport.current?.scrollIntoView({ block:'nearest', behavior:'instant' })
    }
  }

  function targetFor(slot: Slot, current: Build): CameraTarget {
    return slot === 'storage' && usesSataBay(current) ? 'bay' : slot
  }

  function apply(next: Build) {
    window.clearTimeout(timer.current)
    setHistory(previous => [...previous.slice(-29), build])
    setBuild(next)
    setBoot('off')
    setSamples([])
    reading.current = undefined
  }

  function select(slot: Slot, target?: CameraTarget, preview = true) {
    if (slot !== active) {
      setSearch('')
      setBrand('')
    }
    setActive(slot)
    setDetails(false)
    if (preview) {
      if (!build.parts.board && motherboardSlots.has(slot) && target !== 'bay') {
        focusCamera('board', 'inspect', 'Primeiro instale a placa-mãe')
      } else {
        focusCamera(target ?? targetFor(slot, build), 'inspect', slotNames[slot])
      }
    }
  }

  function selectFromChassis(slot: Slot, target?: CameraTarget) {
    select(slot, target)
    setView('parts')
    if (!expanded && window.matchMedia('(max-width: 690px)').matches) {
      const needsStep = slot === 'cpu' && !assembly.socketOpen ||
        slot === 'memory' && !assembly.ramOpen || slot === 'cooler' && (!assembly.paste || assembly.socketOpen)
      const target = needsStep ? bench.current : inventory.current
      target?.scrollIntoView({ block:'start', behavior:'instant' })
    }
  }

  function install(slot: Slot, id: string) {
    const part = partById(slot, id)
    if (!part || build.parts[slot] === id) return
    const blocked = installationBlock(build, slot, id)
    if (blocked) {
      announce(blocked, 'error')
      return
    }
    const next = placePart(build, slot, id)
    const problem = evaluate(next).conflicts.find(issue => issue.slot === slot || (slot === 'board' && issue.slot === 'cpu'))
    if (problem) {
      announce(problem.reason, 'error')
      return
    }
    apply(next)
    setView('parts')
    focusCamera(targetFor(slot, next), 'install', part.name)
    announce(`${part.name} instalado.`, 'success')
  }

  function removePart() {
    if (active === 'board' && slots.some(slot => slot !== 'board' && slot !== 'psu' && build.parts[slot])) {
      announce('Retire os componentes da placa antes de removê-la.', 'error')
      return
    }
    if (active === 'cpu' && (build.parts.cooler || !assembly.socketOpen)) {
      announce('Retire o cooler e abra a alavanca antes de remover a CPU.', 'error')
      return
    }
    if (active === 'memory' && !assembly.ramOpen) {
      announce('Abra as travas DIMM antes de remover a RAM.', 'error')
      return
    }
    const attached = allSteps.find(step => isFastener(step) && step !== 'ramOpen'
      && assemblyControls[step].slot === active && fastenerMask(build, step) !== 0)
    if (attached) {
      announce('Solte os parafusos da peça no gabinete antes de remover.', 'error')
      focusCamera(`point-${attached}-0`, 'inspect', 'Solte os parafusos')
      return
    }
    let next = setPart(build, active)
    if (active === 'board') {
      for (const slot of slots) if (slot !== 'psu') next = setPart(next, slot)
      next.assembly = { psuLocked:assembly.psuLocked, adapter:assembly.adapter }
      next.fasteners = build.fasteners?.psuLocked === undefined ? undefined : { psuLocked:build.fasteners.psuLocked }
    }
    if (active === 'cpu') {
      next = setPart(next, 'cooler')
      next.assembly = { ...next.assembly, paste:false, radiator:false, socketOpen:true }
    }
    apply(next)
    setView('parts')
    const removed = build.parts[active]
    focusCamera(targetFor(active, build), 'remove', `Removendo ${partById(active, removed)?.name ?? slotNames[active]}`, removed)
    announce(active === 'board' ? 'Placa-mãe e peças ligadas a ela removidas.' : `${slotNames[active]} removido(a).`)
  }

  function undo() {
    const previous = history.at(-1)
    if (!previous) return
    window.clearTimeout(timer.current)
    setBuild(previous)
    setShot(undefined)
    setHistory(history.slice(0, -1))
    setBoot('off')
    setSamples([])
    reading.current = undefined
    announce('Última alteração desfeita.')
  }

  function toggleCable(cable: Cable) {
    if (!connectionAvailable(build, cable)) return
    const connected = !build.cables[cable]
    setChosenCable(cable)
    apply({ ...build, cables:{ ...build.cables, [cable]:connected } })
    focusCamera(cable, 'connect', cableNames[cable])
    announce(`${cableNames[cable]} ${connected ? 'conectado' : 'desconectado'}.`, connected ? 'success' : 'info')
  }

  function chooseCable(cable: Cable) {
    setChosenCable(cable)
    setShot(undefined)
  }

  function toggleStep(step: AssemblyStep, index: number) {
    let next = toggleAssemblyPoint(build, step, index)
    if (next === build) return
    const complete = assemblyState(next)[step]
    const engaged = isFastener(step) ? Boolean(fastenerMask(next, step) & (1 << index)) : complete
    if (!complete && (step === 'standoffs' || step === 'psuLocked')) {
      next = { ...next, cables:{ ...next.cables } }
      for (const cable of analysis.requiredCables) if (!connectionAvailable(next, cable)) next.cables[cable] = false
    }
    apply(next)
    const slot = assemblyControls[step].slot
    select(slot, undefined, false)
    setView('parts')
    const changed = isFastener(step) ? step === 'ramOpen' ? engaged ? 'Trava aberta' : 'Trava fechada'
      : engaged ? 'Parafuso apertado' : 'Parafuso solto' : engaged ? assemblyControls[step].done : pointLabel(step, index, true)
    focusCamera(`point-${step}-${index}`, 'adjust', changed)
    announce(changed, 'success')
  }

  function runBoot() {
    setShot(undefined)
    if (booted) { setBoot('off'); setSamples([]); reading.current = undefined; return }
    setBoot('checking')
    const checks = evaluate(build)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 140 : 900
    timer.current = window.setTimeout(() => {
      const status = checks.canBoot ? 'boot' : checks.canPost ? 'post' : 'failure'
      setBoot(status)
      if (status === 'failure') announce('O PC não ligou. Veja as pendências no diagnóstico.', 'error')
      else announce(status === 'post' ? 'POST concluído. Instale um SSD compatível para simular o boot.' : 'Boot simulado concluído.', 'success')
    }, delay)
  }

  function openBuild(next: Build, id?: string) {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    apply(next)
    setShot(undefined)
    setMode(undefined)
    select(next.parts.board ? 'cpu' : 'board', undefined, false)
    setView('parts')
    setChosenCable(undefined)
    setMission(id)
    announce('Montagem carregada.', 'success')
  }

  function showIssue(issue: BuildCheck) {
    if (issue.slot) { select(issue.slot); setView('parts') }
    if (issue.cable) { setView('wiring'); chooseCable(issue.cable) }
    bench.current?.scrollIntoView({ block:'nearest', behavior:'instant' })
  }

  async function importBuild(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      if (file.size > 100_000) throw new Error('O arquivo é grande demais para uma montagem.')
      openBuild(decodeBuild(JSON.parse(await file.text())))
    } catch (error) {
      announce(error instanceof SyntaxError ? 'O arquivo não é um JSON válido.' : error instanceof Error ? error.message : 'Não foi possível ler o arquivo.', 'error')
    }
  }

  function exportBuild() {
    const blob = new Blob([JSON.stringify(build, null, 2)], { type:'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'montapc-montagem.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    announce('Montagem exportada.', 'success')
  }

  async function share() {
    const url = new URL(window.location.href)
    url.hash = new URLSearchParams({ build:JSON.stringify(build) }).toString()
    try {
      await navigator.clipboard.writeText(url.href)
      announce('Link copiado.', 'success')
    } catch {
      announce('A área de transferência está indisponível. Você pode exportar o JSON.', 'error')
    }
  }

  function saveBuild() {
    const name = saveName.trim()
    if (!name || !storageReady) return
    const existing = saved.findIndex(item => item.name.toLowerCase() === name.toLowerCase())
    const next = { name, build }
    setSaved(existing < 0 ? [next, ...saved].slice(0, 12) : saved.map((item, index) => index === existing ? next : item))
    setSaveName('')
    announce('Montagem salva na biblioteca.', 'success')
  }

  const bootLabel = { off:'Desligado', checking:'Verificando', failure:'Não ligou', post:'POST concluído', boot:'Boot concluído' }[boot]
  const tasks = [...analysis.conflicts, ...analysis.assemblyPending, ...analysis.missing, ...analysis.pendingCables]

  return <div className="app">
    <header className="topbar" inert={expanded}>
      <div className="topbar-inner">
        <a className="brand" href={window.location.pathname} aria-label="MontaPC, página inicial"><img className="brand-mark" src={`${import.meta.env.BASE_URL}favicon.png?v=2`} alt="" width={42} height={42}/><span>Monta<span className="brand-accent">PC</span><small>SIMULADOR</small></span></a>
        <nav aria-label="Menu principal">
          <button className="nav-btn current" aria-current="page" onClick={() => setMode(undefined)}><CircuitBoard size={17}/> Bancada</button>
          <button className="nav-btn" onClick={() => setMode('challenges')}><Target size={17}/> Desafios</button>
          <button className="nav-btn" onClick={() => setMode('library')}><FolderOpen size={17}/> Montagens</button>
        </nav>
        <button className="icon-btn help-button" aria-label="Como usar" onClick={() => setMode('help')}><Info size={19}/></button>
      </div>
    </header>
    <main className="layout">
      <section className="toolbar" aria-labelledby="page-title" inert={expanded}>
        <div><h1 id="page-title">Bancada de montagem</h1><p>Escolha as peças, ligue os cabos e teste seu PC.</p></div>
        <div className="toolbar-actions">
          <button className="icon-btn undo-btn" title="Desfazer" aria-label="Desfazer" disabled={!history.length} onClick={undo}><Undo2 size={17}/></button>
          <button className="action-btn reset-btn" onClick={() => setMode('reset')}><RotateCcw size={16}/> <span>Zerar bancada</span></button>
          <button className={`primary power-btn power-${boot}`} disabled={boot === 'checking'} onClick={runBoot}><Power size={18}/> {boot === 'checking' ? 'Verificando…' : booted ? 'Desligar PC' : 'Ligar PC'}</button>
        </div>
      </section>
      {challenge && <div className={`mission-banner ${missionPassed ? 'mission-success' : ''}`} inert={expanded}><Target size={19}/><div><strong>{missionPassed ? 'Desafio concluído' : challenge.name}</strong><span>{challenge.brief}</span></div><button className="icon-btn" aria-label="Sair do desafio" onClick={() => setMission(undefined)}><X size={17}/></button></div>}
      <div className="workspace">
        <aside className="panel inventory" aria-labelledby="inventory-title" inert={expanded} ref={inventory}>
          <div className="panel-head"><div><h2 id="inventory-title">Componentes</h2><span>CATÁLOGO DA BANCADA</span></div><span className="counter" aria-label={`${complete} de ${slots.length} componentes instalados`}>{complete}<i>/</i>{slots.length}</span></div>
          <div className="slot-menu" aria-label="Tipos de componente">
            {slots.map(slot => { const Icon = icons[slot]; return <button key={slot} className={`slot-nav nav-${slot} ${active === slot ? 'active' : ''}`} aria-pressed={active === slot} onClick={() => select(slot)}>
              <span className="slot-icon"><Icon size={17}/></span><span>{slotNames[slot]}</span>
              {build.parts[slot] && <Check className="installed-check" size={15} aria-label="Peça instalada"/>}
            </button> })}
          </div>
          <section className="parts-area" aria-label={`Opções de ${slotNames[active]}`}>
            <div className="section-label"><CurrentIcon size={14}/><h3>{slotNames[active]}</h3><span>{listing.length} modelos</span></div>
            <div className="catalog-controls">
              <label className="part-search"><Search size={15}/><span className="sr-only">Buscar componente</span><input placeholder="Modelo, marca, soquete…" value={search} onChange={event => setSearch(event.target.value)}/></label>
              <div><select aria-label="Filtrar por marca" value={brand} onChange={event => setBrand(event.target.value)}><option value="">Todas as marcas</option>{brands.map(name => <option key={name}>{name}</option>)}</select>
              <label><input type="checkbox" checked={fitOnly} onChange={event => setFitOnly(event.target.checked)}/> Compatíveis</label></div>
            </div>
            <div className="parts-list" key={active}>
              {listing.map(({ part, conflict }, index) => <button key={part.id}
                className={`part-choice choice-${index} ${selectedPart?.id === part.id ? 'mounted' : ''} ${conflict ? 'part-conflict' : ''}`}
                draggable={selectedPart?.id !== part.id}
                onDragStart={event => { event.dataTransfer.setData('text/plain', part.id); event.dataTransfer.effectAllowed = 'copy'; setDragging(active) }}
                onDragEnd={() => setDragging(null)}
                aria-label={selectedPart?.id === part.id ? `${part.name}, instalado` : `Instalar ${part.name}`}
                onClick={() => install(active, part.id)}>
                <strong>{part.name}</strong>
                <small>{part.label}</small>
                {conflict && <small className="part-warning">{conflict.label}</small>}
                <div className="part-card-footer">
                  <b>{part.price ? money.format(part.price) : 'Incluso na caixa'}</b>
                  <span className="part-action" aria-hidden="true">{selectedPart?.id === part.id ? <><Check size={16}/> Instalada</> : <><Plus size={16}/> Instalar</>}</span>
                </div>
              </button>)}
              {!listing.length && <p className="catalog-empty">Nenhuma peça com esses filtros. Ajuste a busca ou troque a categoria.</p>}
            </div>
            {selectedPart && <button className="text-btn remove-btn" onClick={removePart}><Trash2 size={14}/> Remover peça</button>}
          </section>
        </aside>
        <section className={`panel workbench ${expanded ? 'bench-expanded' : ''}`} aria-labelledby="case-title" ref={bench} role={expanded ? 'dialog' : undefined} aria-modal={expanded || undefined}>
          <div className="panel-head bench-head">
            <div className="bench-title"><span className="bench-icon"><CircuitBoard size={18}/></span><div><h2 id="case-title">Placa-mãe e gabinete</h2><span>ÁREA DE MONTAGEM</span></div></div>
            <label className="case-select"><span className="sr-only">Selecionar gabinete</span><select value={build.enclosure} onChange={event => { apply({ ...build, enclosure:event.target.value as CaseId }); announce('Gabinete trocado.') }}>
              {Object.entries(cases).map(([id, model]) => <option key={id} value={id}>{model.name} · {model.format}</option>)}
            </select><ChevronDown size={14}/></label>
          </div>
          <button className="action-btn catalog-jump" onClick={() => inventory.current?.scrollIntoView({ block:'start' })}><CircuitBoard size={16}/> Ver componentes</button>
          {view === 'parts' && <div className="assembly-controls">
            <p><Wrench size={14}/>{slotGuide[active]}</p>
            {active === 'cooler' && selectedCpu?.stock && <span className="stock-note">Incluído na versão de caixa cadastrada · {partById('cooler', selectedCpu.stock)?.name}</span>}
            <div className="assembly-progress">{allSteps.filter(step => assemblyControls[step].slot === active && stepAvailable(build, step)).map(step => {
              if (!isFastener(step)) return <span key={step}>{assembly[step] ? assemblyControls[step].done : `No gabinete: ${pointLabel(step, 0, false)}`}</span>
              const mask = fastenerMask(build, step)
              const engaged = fastenerPoints[step].filter((_, index) => mask & (1 << index)).length
              return <span key={step}>{engaged}/{fastenerPoints[step].length} {step === 'ramOpen' ? 'travas abertas' : 'parafusos apertados'}</span>
            })}</div>
          </div>}
          <div className="viewport" ref={viewport} data-visible={benchVisible}>
            <div className="viewport-top">
              <div className="view-switch" aria-label="Vista do gabinete">
                <button className={view === 'parts' ? 'on' : ''} aria-pressed={view === 'parts'} onClick={() => { setShot(undefined); setView('parts') }}><CircuitBoard size={15}/> Peças</button>
                <button className={view === 'wiring' ? 'on' : ''} aria-pressed={view === 'wiring'} onClick={() => { setShot(undefined); setView('wiring') }}><CableIcon size={15}/> Cabos</button>
              </div>
              <div className="view-actions"><button className="action-btn overview-btn" onClick={() => setShot(undefined)} disabled={!shot}><RotateCcw size={13}/> Visão geral</button>
              <button className="icon-btn expand-btn" aria-label={expanded ? 'Fechar vista ampliada' : 'Ampliar gabinete'} onClick={() => setExpanded(!expanded)}>{expanded ? <X size={17}/> : <Maximize size={17}/>}</button></div>
            </div>
            {view === 'wiring' && <CableGuide build={build} required={analysis.requiredCables} selected={selectedCable} onSelect={chooseCable} onConnect={toggleCable}/>}
            <Chassis build={build} active={active} view={view} boot={boot} dragging={dragging} shot={shot} selectedCable={selectedCable} onOverview={() => setShot(undefined)} onSelect={selectFromChassis} onCable={toggleCable} onPoint={toggleStep}
              onDrop={(slot, id, bay) => {
                setDragging(null)
                if (!partById(slot, id)) { announce(`Esse encaixe é de ${slotNames[slot]}.`, 'error'); return }
                if (slot === 'storage' && bay !== usesSataBay({ ...build, parts:{ ...build.parts, storage:id } })) {
                  announce(bay ? 'Esse SSD vai no M.2 da placa-mãe.' : 'Esse disco vai na baia SATA.', 'error')
                  return
                }
                select(slot)
                install(slot, id)
              }}/>
            <div className="viewport-foot"><span className={`case-status status-${boot}`} role="status"><i/>{bootLabel}</span>{view === 'parts' && <><span className="desktop-hint"><Move size={13}/> Clique no encaixe ou arraste uma peça</span><span className="touch-hint">Toque num encaixe para escolher</span></>}</div>
          </div>
          <div className="inspector">
            <div className="inspector-main"><span className="inspect-icon"><CurrentIcon size={20}/></span><div><span>ENCAIXE {String(stageNumbers[active]).padStart(2, '0')} · {requiredLabels[active]}</span><h3>{selectedPart?.name ?? slotNames[active]}</h3></div></div>
            {selectedPart ? <button className="text-btn inspect-btn" aria-expanded={details} onClick={() => setDetails(!details)}>Especificações <ChevronDown size={15}/></button> : <span className="empty-slot">Encaixe vazio</span>}
            {selectedPart && details && <dl className="inspect-details"><div><dt>Especificações da peça</dt><dd>{selectedPart.label}</dd></div><div><dt>Preço usado no jogo</dt><dd>{money.format(selectedPart.price)}</dd></div>{selectedPart.source && <div><dt>Fabricante</dt><dd><a href={selectedPart.source} target="_blank" rel="noreferrer">Consultar especificações oficiais</a></dd></div>}</dl>}
          </div>
        </section>
        <aside className="side-stack" aria-label="Estado da montagem" inert={expanded}>
          <section className="panel summary">
            <div className="panel-head"><div><h2>Resumo</h2><span>ESTIMATIVAS DA MONTAGEM</span></div><Gauge size={19}/></div>
            <div className="summary-body">
              <div className="money-line"><span>Total das peças</span><strong key={analysis.cost}>{money.format(analysis.cost)}</strong></div>
              <div className="metric-label"><span>Potência estimada</span><b>{analysis.load} W</b></div>
              <div className="bar power-bar" aria-hidden="true"><i key={analysis.load} style={{ width:`${Math.min(analysis.load / 8.5, 100)}%` }}/></div>
              <p>Fonte sugerida na simulação <b>{analysis.recommended} W</b></p>
              {analysis.lowMargin && <div className="margin-note"><Info size={15}/> Margem de potência abaixo da estimativa.</div>}
            </div>
          </section>
          <section className={`panel diagnostics ${boot === 'failure' ? 'failed' : ''}`}>
            <div className="panel-head"><div><h2>Diagnóstico</h2><span>VERIFICAÇÃO AO VIVO</span></div><Activity size={19}/></div>
            <div className="diagnostics-body">
              <div className={`diag-state ${analysis.conflicts.length ? 'danger' : analysis.canBoot ? 'good' : ''}`}><span/><strong>{analysis.conflicts.length ? `${analysis.conflicts.length} incompatibilidade(s)` : analysis.canBoot ? 'Pronto para ligar' : 'Montagem em andamento'}</strong></div>
              <ul className="checks">
                {tasks.map((issue, index) => <li key={issue.label} className={index < analysis.conflicts.length ? 'issue' : ''}><button onClick={() => showIssue(issue)} title={issue.reason}><span>{index < analysis.conflicts.length ? <X size={14}/> : <i/>}</span><span>{issue.label}{index < analysis.conflicts.length && <small>{issue.reason}</small>}</span><ChevronRight size={14}/></button></li>)}
                {!build.parts.storage && <li><button onClick={() => showIssue({ slot:'storage', label:'Armazenamento', reason:'' })}><span><i/></span><span>Armazenamento para o boot</span><ChevronRight size={14}/></button></li>}
                {analysis.canBoot && <li className="check-passed"><Check size={17}/> Peças e cabos conferidos</li>}
              </ul>
              {!!analysis.notes.length && <div className="diag-notes">{analysis.notes.map(note => <p key={note}><Info size={13}/>{note}</p>)}</div>}
              <button className="text-btn wiring-btn" onClick={() => { setShot(undefined); setView(view === 'wiring' ? 'parts' : 'wiring') }}><CableIcon size={15}/> {view === 'wiring' ? 'Ver encaixes' : 'Ver conexões'} <ArrowRight size={15}/></button>
            </div>
          </section>
          <ThermalPanel ambient={ambient} setAmbient={setAmbient} profile={profile} setProfile={value => { if (value !== profile) { setProfile(value); setSamples([]) } }} samples={samples} running={boot === 'boot'}/>
        </aside>
      </div>
      <footer className="footer" inert={expanded}><span><i/>{storageReady ? 'Salvo neste navegador' : 'Armazenamento local indisponível'}</span><span>Modelos de mercado · preços e medições estimados</span><button className="text-btn" onClick={() => setMode('library')}><Save size={15}/> Salvar ou compartilhar</button></footer>
    </main>
    <div className="toast-region" inert={expanded} role="status">{!mode && notice && <div key={notice.count} className={`toast toast-${notice.type}`}>{notice.type === 'success' ? <Check size={18}/> : <Info size={18}/>}<span>{notice.text}</span><button className="icon-btn" aria-label="Dispensar aviso" onClick={() => setNotice(undefined)}><X size={15}/></button></div>}</div>
    <input type="file" accept=".json,application/json" ref={input} onChange={importBuild} hidden/>
    {mode && <Dialog title={{ challenges:'Desafios', library:'Minhas montagens', help:'Como usar a bancada', reset:'Zerar bancada?' }[mode]} onClose={() => setMode(undefined)}>
      {mode === 'challenges' && <div className="dialog-body mission-list">{scenarios.map(item => <button className={`mission-card mission-${item.id}`} key={item.id} onClick={() => openBuild(item.build, item.id)}><Target size={21}/><span><strong>{item.name}</strong><small>{item.brief}</small></span><ArrowRight size={17}/></button>)}</div>}
      {mode === 'library' && <div className="dialog-body library">
        <form className="save-form" onSubmit={event => { event.preventDefault(); saveBuild() }}><label>Nome da montagem<input placeholder="Ex. PC para estudar e jogar" value={saveName} maxLength={50} onChange={event => setSaveName(event.target.value)}/></label><button className="primary" disabled={!saveName.trim() || !storageReady}><Save size={16}/> Salvar</button></form>
        <div className="share-actions"><button className="action-btn" onClick={share}><Link size={16}/> Copiar link</button><button className="action-btn" onClick={exportBuild}><ArrowDownToLine size={16}/> Exportar JSON</button><button className="action-btn" onClick={() => { setMode(undefined); input.current?.click() }}><ArrowUpFromLine size={16}/> Importar JSON</button></div>
        {notice && <p className={`library-notice toast-${notice.type}`} role="status">{notice.text}</p>}
        <h3>Exemplos prontos</h3>
        <div className="preset-list"><button className="action-btn" onClick={() => openBuild(budgetBuild)}><FolderOpen size={16}/> Econômico com GPU</button><button className="action-btn" onClick={() => openBuild(integratedBuild)}><FolderOpen size={16}/> Vídeo integrado</button></div>
        <h3>Salvas neste navegador</h3>
        {saved.length ? <ul className="saved-list">{saved.map(item => <li className="saved-row" key={item.name}><button className="text-btn" onClick={() => openBuild(item.build)}><FolderOpen size={16}/>{item.name}</button><button className="icon-btn" aria-label={`Excluir montagem ${item.name}`} onClick={() => setSaved(saved.filter(entry => entry.name !== item.name))}><Trash2 size={16}/></button></li>)}</ul> : <p className="empty-library">Você ainda não salvou uma montagem com nome.</p>}
      </div>}
      {mode === 'help' && <div className="dialog-body help-content">
        <p>Selecione a placa-mãe e clique em cada parafuso no gabinete. As travas e a alavanca do soquete também abrem e fecham no clique. Você pode arrastar as peças no desktop.</p>
        <p><CableIcon size={17}/> Em <strong>Cabos</strong>, escolha uma ligação. A origem aparece como A e o destino como B. Clique em B para conectar e siga para o próximo cabo.</p>
        <p><ListChecks size={17}/> O diagnóstico mostra incompatibilidades e peças que faltam. Clique numa pendência para ir ao encaixe ou aos cabos.</p>
        <p><Power size={17}/> Use <strong>Ligar PC</strong> para testar. O POST simula a checagem das peças. O boot pede armazenamento conectado. Depois, você pode alternar os perfis de temperatura.</p>
      </div>}
      {mode === 'reset' && <div className="dialog-body reset-content"><p>Isso tira as peças e os cabos da bancada atual. Você pode desfazer a operação.</p><div><button className="action-btn" onClick={() => setMode(undefined)}>Cancelar</button><button className="primary" onClick={() => openBuild(emptyBuild)}><RotateCcw size={16}/> Zerar bancada</button></div></div>}
    </Dialog>}
  </div>
}

export default App
