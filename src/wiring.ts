import type { Build, Cable } from './workbench'
import { assemblyState, partById } from './workbench'

type Point = [number, number]
type Route = {
  name: string
  source: string
  destination: string
  purpose: string
  points: Point[]
}

const routes: Record<Cable, Route> = {
  atx: { name:'ATX 24 pinos', source:'Fonte · cabo de 24 pinos', destination:'Placa-mãe · ATX_PWR',
    purpose:'Alimenta a placa-mãe. O encaixe fica na lateral direita, perto da RAM.',
    points:[[42,85],[81,85],[81,37],[76.5,37]] },
  eps: { name:'EPS da CPU', source:'Fonte · cabo CPU/EPS', destination:'Placa-mãe · CPU_PWR',
    purpose:'Alimenta a CPU. Procure o conector no canto superior da placa. O cabo vem da fonte, e o plug da GPU encaixa em outro lugar.',
    points:[[40,83],[10,83],[10,14],[27.5,14]] },
  cpuFan: { name:'CPU_FAN', source:'Ventoinha do cooler', destination:'Placa-mãe · CPU_FAN',
    purpose:'Leva energia e controle de rotação à ventoinha do cooler.',
    points:[[47,31],[47,20],[54.5,20]] },
  frontPanel: { name:'Botão de ligar', source:'Gabinete · fio do botão de ligar', destination:'Placa-mãe · F_PANEL (PWR SW)',
    purpose:'Conecta o botão do gabinete aos pinos PWR SW. O encaixe fica perto da borda inferior da placa.',
    points:[[86,6],[94,6],[94,74],[78,74]] },
  pcie: { name:'Energia da GPU', source:'Fonte · cabo PCIe', destination:'Placa de vídeo · entrada de energia',
    purpose:'Alimenta a placa de vídeo pela entrada na lateral da GPU.',
    points:[[42,86],[82,86],[82,63],[72,63]] },
  pump: { name:'Bomba do AIO', source:'Bloco do water cooler · cabo da bomba', destination:'Placa-mãe · AIO_PUMP',
    purpose:'Alimenta a bomba que circula o líquido do water cooler.',
    points:[[49,29],[49,13],[64.5,13]] },
  sataPower: { name:'Energia SATA', source:'Fonte · cabo SATA de 15 pinos', destination:'HD ou SSD · entrada larga',
    purpose:'Alimenta o disco na baia. Use o conector SATA mais largo do disco.',
    points:[[43,88],[57,88],[57,82],[85,82],[85,88]] },
  sataData: { name:'Dados SATA', source:'Placa-mãe · porta SATA', destination:'HD ou SSD · entrada estreita',
    purpose:'Liga o disco da baia à placa-mãe para transferir dados. O conector é o mais estreito do disco.',
    points:[[75,70],[80,70],[80,89],[91,89]] },
}

export function cableGuide(build: Build, cable: Cable): Route {
  const route = routes[cable]
  if (cable !== 'pcie') return route
  const gpu = partById('gpu', build.parts.gpu)
  if (!gpu?.plugs) return route
  const plug = gpu.connector === '16-pin' ? '16 pinos' : `${gpu.plugs} × 6+2 pinos`
  return { ...route, source:`Fonte · PCIe ${plug}`, destination:`${gpu.name} · entrada de energia` }
}

export function missingCableParts(build: Build, cable: Cable) {
  const state = assemblyState(build)
  const needBoard = !build.parts.board ? 'Instale a placa-mãe.' : !state.standoffs ? 'Aperte os parafusos da placa-mãe.' : ''
  const needPsu = !build.parts.psu ? 'Instale a fonte.' : !state.psuLocked ? 'Aperte os parafusos da fonte.' : ''
  if (cable === 'atx' || cable === 'eps') return needPsu || needBoard
  if (cable === 'frontPanel' || cable === 'sataData') return needBoard
  if (cable === 'pcie' || cable === 'sataPower') return needPsu
  if (!build.parts.cooler) return 'Instale o cooler antes de ligar este cabo.'
  return needBoard
}
