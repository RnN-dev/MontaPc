import type { Build } from './workbench.ts'
import { assemblyState, cases, partById } from './workbench.ts'

export type Profile = 'idle' | 'normal' | 'benchmark'
export type Reading = { cpu:number; gpu?:number; watts:number }
export const profiles = {
  idle:{ name:'Repouso', cpu:.11, gpu:.08 },
  normal:{ name:'Uso normal', cpu:.38, gpu:.31 },
  benchmark:{ name:'Benchmark', cpu:1, gpu:.98 },
}

export function thermalTarget(build: Build, profile: Profile, ambient: number): Reading {
  const settings = profiles[profile]
  const cpu = partById('cpu', build.parts.cpu)
  const gpu = partById('gpu', build.parts.gpu)
  const cooler = partById('cooler', build.parts.cooler)
  const airflow = cases[build.enclosure].airflow
  const state = assemblyState(build)
  const cpuPower = (cpu?.watts ?? 0) * settings.cpu
  const gpuPower = (gpu?.watts ?? 0) * settings.gpu
  const capacity = state.paste && build.cables.cpuFan && (!cooler?.radiator || build.cables.pump)
    ? (cooler?.capacity ?? 50) : 30
  const gpuPenalty = gpu?.rebar && !state.rebar ? .86 : 1
  const ceiling = cpu?.limit ?? (cpu?.socket === 'AM5' ? 95 : 100)
  return {
    cpu:Math.min(ceiling + 3, ambient + 4 + 58 * cpuPower / capacity / airflow + gpuPower * .026),
    gpu:gpu ? Math.min(99, ambient + 7 + (gpuPower * .19 + cpuPower * .032) / airflow) : undefined,
    watts:Math.round(28 + cpuPower + gpuPower * gpuPenalty),
  }
}

export function advanceTemperature(current: Reading, target: Reading, seconds: number): Reading {
  const amount = 1 - Math.exp(-seconds / 5)
  return {
    cpu: current.cpu + (target.cpu - current.cpu) * amount,
    gpu: target.gpu === undefined ? undefined : (current.gpu ?? current.cpu) + (target.gpu - (current.gpu ?? current.cpu)) * amount,
    watts: target.watts,
  }
}
