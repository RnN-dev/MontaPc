import type { PartFor } from './workbench.ts'

const nvidia = 'https://www.nvidia.com/en-us/geforce/graphics-cards/compare/'
const amd = 'https://www.amd.com/en/products/specifications/graphics.html'
const intel = 'https://www.intel.com/content/www/us/en/ark/products/series/227960/intel-arc-dedicated-graphics-family.html'
type GpuRow = [model: string, gb: number, watts: number, plugs: number, length?: number, connector?: '16-pin']
const geforce: GpuRow[] = [
  ['GT 1030 DDR4',2,20,0], ['GT 1030 GDDR5',2,30,0], ['GTX 1050',2,75,0], ['GTX 1050 3 GB',3,75,0],
  ['GTX 1050 Ti',4,75,0], ['GTX 1060 3 GB',3,120,1], ['GTX 1060 5 GB',5,120,1], ['GTX 1060 6 GB',6,120,1,250],
  ['GTX 1070',8,150,1,267], ['GTX 1070 Ti',8,180,1,267], ['GTX 1080',8,180,1,267], ['GTX 1080 Ti',11,250,2,267],
  ['RTX 3050 6 GB',6,70,0], ['RTX 3050 8 GB',8,130,1], ['RTX 3060 8 GB',8,170,1],
  ['RTX 3060 12 GB',12,170,1], ['RTX 3060 Ti',8,200,1,242], ['RTX 3060 Ti GDDR6X',8,225,2],
  ['RTX 3070',8,220,1,242], ['RTX 3070 Ti',8,290,2,267], ['RTX 3080 10 GB',10,320,2,285],
  ['RTX 3080 12 GB',12,350,2], ['RTX 3080 Ti',12,350,2,285], ['RTX 3090',24,350,2,313], ['RTX 3090 Ti',24,450,3,313],
  ['RTX 4060',8,115,1], ['RTX 4060 Ti 8 GB',8,160,1,244], ['RTX 4060 Ti 16 GB',16,165,1],
  ['RTX 4070',12,200,1,244,'16-pin'], ['RTX 4070 GDDR6',12,200,1], ['RTX 4070 SUPER',12,220,1,244,'16-pin'],
  ['RTX 4070 Ti',12,285,1,undefined,'16-pin'], ['RTX 4070 Ti SUPER',16,285,1,undefined,'16-pin'],
  ['RTX 4080',16,320,1,304,'16-pin'], ['RTX 4080 SUPER',16,320,1,304,'16-pin'], ['RTX 4090',24,450,1,304,'16-pin'], ['RTX 4090 D',24,425,1,undefined,'16-pin'],
  ['RTX 5050',8,130,1], ['RTX 5060',8,145,1], ['RTX 5060 Ti 8 GB',8,180,1], ['RTX 5060 Ti 16 GB',16,180,1],
  ['RTX 5070',12,250,1,242,'16-pin'], ['RTX 5070 Ti',16,300,1,undefined,'16-pin'],
  ['RTX 5080',16,360,1,304,'16-pin'], ['RTX 5090',32,575,1,304,'16-pin'],
  ['RTX 5090 D',32,575,1,undefined,'16-pin'], ['RTX 5090 D V2',24,575,1,undefined,'16-pin'],
]
const radeon: GpuRow[] = [
  ['RX 460',2,75,0], ['RX 470',4,120,1], ['RX 480',8,150,1],
  ['RX 550',4,50,0], ['RX 560',4,80,1], ['RX 570',4,150,1], ['RX 580',8,185,1], ['RX 590',8,225,1],
  ['RX Vega 56',8,210,2], ['RX Vega 64',8,295,2], ['Radeon VII',16,300,2],
  ['RX 5300',3,100,1], ['RX 5500',4,150,1], ['RX 5500 XT 4 GB',4,130,1], ['RX 5500 XT 8 GB',8,130,1],
  ['RX 5600',6,150,1], ['RX 5600 XT',6,150,1], ['RX 5700',8,180,2,272], ['RX 5700 XT',8,225,2,272], ['RX 5700 XT 50th Anniversary',8,235,2,272],
  ['RX 6300',2,32,0], ['RX 6400',4,53,0], ['RX 6500 XT 4 GB',4,107,1], ['RX 6500 XT 8 GB',8,113,1],
  ['RX 6600',8,132,1], ['RX 6600 XT',8,160,1], ['RX 6650 XT',8,176,1], ['RX 6700',10,175,1], ['RX 6700 XT',12,230,2,267],
  ['RX 6750 XT',12,250,2,267], ['RX 6750 GRE 10 GB',10,170,1], ['RX 6750 GRE 12 GB',12,230,2],
  ['RX 6800',16,250,2,267], ['RX 6800 XT',16,300,2,267], ['RX 6900 XT',16,300,2,267], ['RX 6950 XT',16,335,2,267],
  ['RX 7400',8,55,0,167], ['RX 7600',8,165,1,204], ['RX 7600 XT',16,190,2], ['RX 7650 GRE',8,170,1], ['RX 7700',16,263,2], ['RX 7700 XT',12,245,2,267], ['RX 7800 XT',16,263,2,267],
  ['RX 7900 GRE',16,260,2], ['RX 7900 XT',20,315,2,276], ['RX 7900 XTX',24,355,2,287],
  ['RX 9060',8,132,1], ['RX 9060 XT 8 GB',8,150,1], ['RX 9060 XT 16 GB',16,160,1],
  ['RX 9060 XT LP',16,140,1], ['RX 9070 GRE',12,220,2], ['RX 9070',16,220,2], ['RX 9070 XT',16,304,2],
]
const arc: GpuRow[] = [
  ['A310',4,75,0], ['A380',6,75,0], ['A580',8,185,2], ['A750',8,225,2,267], ['A770 8 GB',8,225,2],
  ['A770 16 GB',16,225,2,267], ['B570',10,150,1], ['B580',12,190,1,272],
]
const groups = [
  { brand:'NVIDIA', prefix:'GeForce', source:nvidia, rows:geforce },
  { brand:'AMD', prefix:'Radeon', source:amd, rows:radeon },
  { brand:'Intel', prefix:'Arc', source:intel, rows:arc },
]

export const marketGpus: PartFor<'gpu'>[] = groups.flatMap(({ brand, prefix, source, rows }) => rows.map(row => {
  const [model, gb, watts, plugs, length, special] = row
  const charger = special ?? '8-pin'
  const modelName = model.startsWith(prefix) ? model : `${prefix} ${model}`
  return {
    id:`${brand}-${model}`.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'), kind:'gpu', brand,
    name:modelName, source:model.startsWith('GT 1030') ? 'https://www.nvidia.com/en-us/geforce/graphics-cards/gt-1030/specifications/'
      : /RTX (4090|5090) D/.test(model) ? 'https://www.nvidia.cn/geforce/graphics-cards/50-series/rtx-5090-d-v2/' : source,
    gb, watts, plugs, length, connector:charger, rebar:brand === 'Intel',
    price:Math.round((watts * 7 + gb * 68) / 10) * 10,
    label:`${gb} GB · ${watts} W · ${plugs ? `${plugs}× ${charger}` : 'energia pelo slot'}${length ? ` · ${length} mm ref.` : ''}`,
  }
}))
