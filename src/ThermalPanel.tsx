import { Timer, Thermometer, Gauge } from 'lucide-react'
import type { Reading, Profile } from './thermal'
import { profiles } from './thermal'

export function ThermalPanel({ ambient, setAmbient, profile, setProfile, samples, running }: {
  ambient:number; setAmbient:(value:number)=>void; profile:Profile; setProfile:(value:Profile)=>void
  samples:Reading[]; running:boolean
}) {
  const last = samples.at(-1)
  const average = (key: 'cpu' | 'gpu') => {
    const values = samples.flatMap(sample => sample[key] !== undefined ? [sample[key]] : [])
    return values.length ? `${Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)} °C` : '—'
  }
  return <section className="panel thermal">
    <div className="panel-head"><div><h2>Temperatura</h2><span>LEITURAS SIMULADAS</span></div><Thermometer size={19}/></div>
    <div className="thermal-body">
      <label>Ambiente <b>{ambient} °C</b><input type="range" min={15} max={38} value={ambient} onChange={event => setAmbient(Number(event.target.value))}/></label>
      <div className="thermal-profiles" aria-label="Perfil de carga">
        {(Object.keys(profiles) as Profile[]).map(key => <button key={key} type="button" disabled={!running}
          aria-pressed={key === profile} onClick={() => setProfile(key)}>{profiles[key].name}</button>)}
      </div>
      <dl className="thermal-readings">
        <div><dt>CPU <b>{last ? `${Math.round(last.cpu)} °C` : '—'}</b></dt><dd>Média {average('cpu')}</dd></div>
        <div><dt>GPU <b>{last?.gpu !== undefined ? `${Math.round(last.gpu)} °C` : '—'}</b></dt><dd>Média {average('gpu')}</dd></div>
      </dl>
      <p>{running ? <><Gauge size={13}/> {last?.watts ?? 0} W de carga simulada · média de até 30 s</> : <><Timer size={13}/> Conclua o boot para medir a carga simulada.</>}</p>
    </div>
  </section>
}
