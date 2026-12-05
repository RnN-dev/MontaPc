import { ArrowRight, Cable as CableIcon, Check, Circle, Plug, Unplug } from 'lucide-react'
import type { Build, Cable } from './workbench'
import { connectionAvailable } from './workbench'
import { cableGuide, missingCableParts } from './wiring'

export function CableGuide({ build, required, selected, onSelect, onConnect }: {
  build: Build; required: Cable[]; selected: Cable
  onSelect: (cable: Cable) => void; onConnect: (cable: Cable) => void
}) {
  const guide = cableGuide(build, selected)
  const connected = build.cables[selected] && connectionAvailable(build, selected)
  const available = connectionAvailable(build, selected)
  const progress = required.filter(cable => build.cables[cable] && connectionAvailable(build, cable)).length
  const pending = required.filter(cable => !build.cables[cable])
  const next = pending.find(cable => cable !== selected && connectionAvailable(build, cable)) ?? pending.find(cable => cable !== selected)

  return <section className="wire-guide" aria-labelledby="wire-guide-title">
    <div className="wire-guide-header">
      <h3 id="wire-guide-title"><CableIcon size={16}/> Guia de cabos</h3>
      <output className="wire-progress">{progress}/{required.length} conectados</output>
    </div>
    <div className="wire-menu" aria-label="Escolher cabo">
      {required.map(cable => <button key={cable} type="button" aria-pressed={selected === cable}
        className={build.cables[cable] ? 'cable-done' : ''} onClick={() => onSelect(cable)}>
        {build.cables[cable] ? <Check size={13}/> : <Circle size={10}/>}
        {cableGuide(build, cable).name}
      </button>)}
    </div>
    <div className="wire-instruction">
      <div className="wire-endpoints">
        <p><b className="wire-letter source">A</b><span><small>Origem</small><strong>{guide.source}</strong></span></p>
        <ArrowRight size={16} className="wire-direction" aria-hidden="true"/>
        <p><b className="wire-letter destination">B</b><span><small>Destino</small><strong>{guide.destination}</strong></span></p>
      </div>
      <p className="wire-purpose">{guide.purpose}</p>
      <div className="wire-action">
        <p role="status">{connected ? 'Cabo conectado.' : available ? 'Clique no ponto B do gabinete para conectar.' : missingCableParts(build, selected)}</p>
        <div>
          {connected && next && <button className="action-btn" onClick={() => onSelect(next)}>Próximo cabo <ArrowRight size={14}/></button>}
          <button className={connected ? 'action-btn' : 'primary'} disabled={!available}
            onClick={() => onConnect(selected)}>{connected ? <><Unplug size={15}/> Desconectar</> : <><Plug size={15}/> Conectar cabo</>}</button>
        </div>
      </div>
    </div>
  </section>
}
