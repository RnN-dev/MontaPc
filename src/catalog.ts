import { marketGpus } from './gpus.ts'
import type { Memory, PartFor, Platform, Slot } from './workbench.ts'

const intel = 'https://www.intel.com/content/www/us/en/support/articles/000006035/processors.html'
const amd = 'https://www.amd.com/en/products/processors/desktops/ryzen.html'
const amdCoolers = 'https://www.amd.com/en/products/processors/ecosystem/cpu-cooler-solutions.html'
type CpuRow = [model: string, family: string, socket: Platform, watts: number, video: boolean, stock?: string]
const intelCpus: CpuRow[] = [
  ['Core 2 Duo E8400','Core 2','LGA775',65,false], ['Core 2 Quad Q9550','Core 2','LGA775',95,false],
  ['Core i3-2100','2ª','LGA1155',65,true,'stock-115x'], ['Core i5-2400','2ª','LGA1155',95,true,'stock-115x'], ['Core i7-2600K','2ª','LGA1155',95,true],
  ['Core i3-3220','3ª','LGA1155',55,true,'stock-115x'], ['Core i5-3470','3ª','LGA1155',77,true,'stock-115x'], ['Core i5-3570K','3ª','LGA1155',77,true], ['Core i7-3770','3ª','LGA1155',77,true,'stock-115x'],
  ['Core i3-4130','4ª','LGA1150',54,true,'stock-115x'], ['Core i5-4460','4ª','LGA1150',84,true,'stock-115x'], ['Core i7-4790K','4ª','LGA1150',88,true],
  ['Core i5-5675C','5ª','LGA1150',65,true],
  ['Core i3-6100','6ª','LGA1151',51,true,'stock-115x'], ['Core i5-6500','6ª','LGA1151',65,true,'stock-115x'], ['Core i7-6700K','6ª','LGA1151',91,true],
  ['Core i5-7400','7ª','LGA1151',65,true,'stock-115x'], ['Core i7-7700K','7ª','LGA1151',91,true],
  ['Core i3-8100','8ª','LGA1151',65,true,'stock-115x'], ['Core i5-8400','8ª','LGA1151',65,true,'stock-115x'], ['Core i7-8700K','8ª','LGA1151',95,true],
  ['Core i3-9100F','9ª','LGA1151',65,false,'stock-115x'], ['Core i5-9400F','9ª','LGA1151',65,false,'stock-115x'], ['Core i9-9900K','9ª','LGA1151',95,true],
  ['Core i3-10100F','10ª','LGA1200',65,false,'stock-115x'], ['Core i5-10400F','10ª','LGA1200',65,false,'stock-115x'], ['Core i7-10700K','10ª','LGA1200',125,true],
  ['Core i5-11400','11ª','LGA1200',65,true,'stock-115x'], ['Core i7-11700K','11ª','LGA1200',125,true], ['Core i9-11900K','11ª','LGA1200',125,true],
  ['Core i3-12100F','12ª','LGA1700',89,false,'stock-rm1'], ['Core i5-12400','12ª','LGA1700',117,true,'stock-rm1'], ['Core i5-12400F','12ª','LGA1700',117,false,'stock-rm1'],
  ['Core i5-12600K','12ª','LGA1700',150,true], ['Core i7-12700K','12ª','LGA1700',190,true], ['Core i9-12900K','12ª','LGA1700',241,true],
  ['Core i3-13100F','13ª','LGA1700',89,false,'stock-rm1'], ['Core i5-13400F','13ª','LGA1700',148,false,'stock-rm1'], ['Core i5-13600K','13ª','LGA1700',181,true],
  ['Core i7-13700K','13ª','LGA1700',253,true], ['Core i9-13900K','13ª','LGA1700',253,true],
  ['Core i3-14100','14ª','LGA1700',110,true,'stock-rm1'], ['Core i5-14400F','14ª','LGA1700',148,false,'stock-rm1'], ['Core i5-14600K','14ª','LGA1700',181,true],
  ['Core i7-14700K','14ª','LGA1700',253,true], ['Core i9-14900K','14ª','LGA1700',253,true],
  ['Core Ultra 5 225F','Ultra 200','LGA1851',121,false], ['Core Ultra 5 245K','Ultra 200','LGA1851',159,true],
  ['Core Ultra 5 245KF','Ultra 200','LGA1851',159,false], ['Core Ultra 5 250K Plus','Ultra 200','LGA1851',159,true],
  ['Core Ultra 7 265K','Ultra 200','LGA1851',250,true], ['Core Ultra 7 265KF','Ultra 200','LGA1851',250,false],
  ['Core Ultra 7 270K Plus','Ultra 200','LGA1851',250,true], ['Core Ultra 9 285K','Ultra 200','LGA1851',250,true],
  ['Core i7-5820K','Haswell-E','LGA2011-3',140,false], ['Core i7-6800K','Broadwell-E','LGA2011-3',140,false],
  ['Core i9-7900X','Skylake-X','LGA2066',140,false], ['Core i9-10980XE','Cascade Lake-X','LGA2066',165,false],
]
const amdCpus: CpuRow[] = [
  ['FX-6300','FX','AM3+',95,false], ['FX-8320','FX','AM3+',125,false], ['FX-8350','FX','AM3+',125,false],
  ['A8-7600','Kaveri','FM2+',65,true], ['A10-7850K','Kaveri','FM2+',95,true],
  ['Ryzen 3 1200','Ryzen 1000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 5 1600','Ryzen 1000','AM4',65,false,'stock-spire-am4'], ['Ryzen 7 1700','Ryzen 1000','AM4',65,false,'stock-spire-am4'],
  ['Ryzen 3 2200G','Ryzen 2000G','AM4',65,true,'stock-stealth-am4'], ['Ryzen 5 2400G','Ryzen 2000G','AM4',65,true,'stock-stealth-am4'],
  ['Ryzen 5 2600','Ryzen 2000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 7 2700X','Ryzen 2000','AM4',105,false,'stock-prism-am4'],
  ['Ryzen 3 3200G','Ryzen 3000G','AM4',65,true,'stock-stealth-am4'], ['Ryzen 5 3400G','Ryzen 3000G','AM4',65,true,'stock-spire-am4'],
  ['Ryzen 3 3100','Ryzen 3000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 5 3600','Ryzen 3000','AM4',65,false,'stock-stealth-am4'],
  ['Ryzen 7 3700X','Ryzen 3000','AM4',65,false,'stock-prism-am4'], ['Ryzen 9 3900X','Ryzen 3000','AM4',105,false,'stock-prism-am4'], ['Ryzen 9 3950X','Ryzen 3000','AM4',105,false],
  ['Ryzen 5 4500','Ryzen 4000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 5 4600G','Ryzen 4000G','AM4',65,true,'stock-stealth-am4'],
  ['Ryzen 5 5500','Ryzen 5000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 5 5500GT','Ryzen 5000G','AM4',65,true,'stock-stealth-am4'],
  ['Ryzen 5 5600','Ryzen 5000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 5 5600G','Ryzen 5000G','AM4',65,true,'stock-stealth-am4'],
  ['Ryzen 5 5600X','Ryzen 5000','AM4',65,false,'stock-stealth-am4'], ['Ryzen 7 5700G','Ryzen 5000G','AM4',65,true,'stock-stealth-am4'],
  ['Ryzen 7 5700X','Ryzen 5000','AM4',65,false], ['Ryzen 7 5700X3D','Ryzen 5000','AM4',105,false],
  ['Ryzen 7 5800X','Ryzen 5000','AM4',105,false], ['Ryzen 7 5800X3D','Ryzen 5000','AM4',105,false],
  ['Ryzen 9 5900X','Ryzen 5000','AM4',105,false], ['Ryzen 9 5950X','Ryzen 5000','AM4',105,false],
  ['Ryzen 5 7500F','Ryzen 7000','AM5',65,false], ['Ryzen 5 7600','Ryzen 7000','AM5',65,true,'stock-stealth-am5'],
  ['Ryzen 5 7600X','Ryzen 7000','AM5',105,true], ['Ryzen 7 7700','Ryzen 7000','AM5',65,true,'stock-prism-am5'],
  ['Ryzen 7 7700X','Ryzen 7000','AM5',105,true], ['Ryzen 7 7800X3D','Ryzen 7000','AM5',120,true],
  ['Ryzen 9 7900','Ryzen 7000','AM5',65,true,'stock-prism-am5'], ['Ryzen 9 7900X','Ryzen 7000','AM5',170,true],
  ['Ryzen 9 7950X','Ryzen 7000','AM5',170,true], ['Ryzen 9 7950X3D','Ryzen 7000','AM5',120,true],
  ['Ryzen 5 8400F','Ryzen 8000','AM5',65,false,'stock-stealth-am5'], ['Ryzen 5 8500G','Ryzen 8000','AM5',65,true,'stock-stealth-am5'],
  ['Ryzen 5 8600G','Ryzen 8000','AM5',65,true,'stock-stealth-am5'], ['Ryzen 7 8700G','Ryzen 8000','AM5',65,true,'stock-spire-am5'],
  ['Ryzen 5 9600X','Ryzen 9000','AM5',65,true], ['Ryzen 7 9700X','Ryzen 9000','AM5',65,true],
  ['Ryzen 7 9800X3D','Ryzen 9000','AM5',120,true], ['Ryzen 9 9900X','Ryzen 9000','AM5',120,true],
  ['Ryzen 9 9950X','Ryzen 9000','AM5',170,true], ['Ryzen 9 9950X3D','Ryzen 9000','AM5',170,true],
  ['Threadripper 1950X','TR 1000','TR4',180,false], ['Threadripper 2990WX','TR 2000','TR4',250,false],
  ['Threadripper 3960X','TR 3000','sTRX4',280,false], ['Threadripper 7970X','TR 7000','sTR5',350,false],
]
const key = (value: string) => value.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')
const cpuId = (name: string) => key(name.replace(/^(Core (i[3579]-)?|Ryzen [3579] )/, name.startsWith('Ryzen') ? `r${name[6]}-` : name.startsWith('Core i') ? `i${name[6]}-` : ''))
const cpus: PartFor<'cpu'>[] = [
  ...intelCpus.map(row => ({ row, brand:'Intel', source:intel })),
  ...amdCpus.map(row => ({ row, brand:'AMD', source:amd })),
].map(({ row:[name,family,socket,watts,video,stock], brand, source }) => ({
  kind:'cpu', id:cpuId(name), brand, name, family, socket, watts, video, stock, source,
  price:Math.round(((socket === 'AM5' || socket === 'LGA1851' ? 630 : 230) + watts * 5) / 10) * 10,
  label:`${socket} · ${family} · ${watts} W · ${video ? 'vídeo integrado' : 'sem vídeo integrado'}`,
}))

type BoardRow = [id: string, brand: string, name: string, chipset: string, socket: Platform, ram: Memory, format: PartFor<'board'>['format'], m2: PartFor<'board'>['m2'], families?: string[], dimms?: number]
const early = ['2ª','3ª']
const lga1700 = ['12ª','13ª','14ª']
const boards: BoardRow[] = [
  ['asus-p5q','ASUS','P5Q','P45','LGA775','DDR2','ATX','none',['Core 2']],
  ['asus-p8h61-m','ASUS','P8H61-M LX3 R2.0','H61','LGA1155','DDR3','mATX','none',early,2],
  ['ga-b75m','Gigabyte','GA-B75M-D3H','B75','LGA1155','DDR3','mATX','none',early],
  ['asus-p8z77','ASUS','P8Z77-V','Z77','LGA1155','DDR3','ATX','none',early],
  ['asus-h81m','ASUS','H81M-K','H81','LGA1150','DDR3','mATX','none',['4ª'],2],
  ['msi-z97','MSI','Z97 GAMING 5','Z97','LGA1150','DDR3','ATX','both',['4ª','5ª']],
  ['asus-h110m','ASUS','H110M-K','H110','LGA1151','DDR4','mATX','none',['6ª','7ª'],2],
  ['asus-z270','ASUS','PRIME Z270-A','Z270','LGA1151','DDR4','ATX','both',['6ª','7ª']],
  ['asus-h310m','ASUS','PRIME H310M-E R2.0','H310','LGA1151','DDR4','mATX','both',['8ª','9ª'],2],
  ['msi-b360','MSI','B360M MORTAR','B360','LGA1151','DDR4','mATX','both',['8ª','9ª']],
  ['ga-z390','Gigabyte','Z390 AORUS PRO','Z390','LGA1151','DDR4','ATX','both',['8ª','9ª']],
  ['asus-b460','ASUS','TUF GAMING B460M-PLUS','B460','LGA1200','DDR4','mATX','both',['10ª']],
  ['msi-b560','MSI','MAG B560M MORTAR','B560','LGA1200','DDR4','mATX','both',['10ª','11ª']],
  ['asus-z590','ASUS','PRIME Z590-A','Z590','LGA1200','DDR4','ATX','both',['10ª','11ª']],
  ['asus-h610','ASUS','PRIME H610M-K D4','H610','LGA1700','DDR4','mATX','NVMe',lga1700,2],
  ['msi-b660','MSI','PRO B660M-A DDR4','B660','LGA1700','DDR4','mATX','NVMe',lga1700],
  ['ga-b760','Gigabyte','B760M DS3H DDR4','B760','LGA1700','DDR4','mATX','NVMe',lga1700],
  ['msi-b760-ddr5','MSI','PRO B760M-A WIFI','B760','LGA1700','DDR5','mATX','NVMe',lga1700],
  ['asus-z690','ASUS','ROG STRIX Z690-A GAMING WIFI D4','Z690','LGA1700','DDR4','ATX','NVMe',lga1700],
  ['asus-z790','ASUS','TUF GAMING Z790-PLUS WIFI','Z790','LGA1700','DDR5','ATX','NVMe',lga1700],
  ['asus-b860','ASUS','PRIME B860M-A WIFI','B860','LGA1851','DDR5','mATX','NVMe',['Ultra 200']],
  ['msi-z890','MSI','MAG Z890 TOMAHAWK WIFI','Z890','LGA1851','DDR5','ATX','NVMe',['Ultra 200']],
  ['asus-x99','ASUS','X99-A II','X99','LGA2011-3','DDR4','ATX','NVMe',['Haswell-E','Broadwell-E'],8],
  ['asus-x299','ASUS','PRIME X299-A II','X299','LGA2066','DDR4','ATX','both',['Skylake-X','Cascade Lake-X'],8],
  ['ga-970','Gigabyte','GA-970A-DS3P','AMD 970','AM3+','DDR3','ATX','none',['FX']],
  ['asus-a88','ASUS','A88XM-A','A88X','FM2+','DDR3','mATX','none',['Kaveri']],
  ['ga-a320','Gigabyte','GA-A320M-S2H','A320','AM4','DDR4','mATX','both',undefined,2],
  ['asus-b350','ASUS','PRIME B350-PLUS','B350','AM4','DDR4','ATX','both'],
  ['msi-b450','MSI','B450 TOMAHAWK MAX','B450','AM4','DDR4','ATX','both'],
  ['ga-a520','Gigabyte','A520M DS3H','A520','AM4','DDR4','mATX','both',['Ryzen 3000','Ryzen 4000','Ryzen 4000G','Ryzen 5000','Ryzen 5000G']],
  ['msi-b550m-pro-vdh','MSI','B550M PRO-VDH WIFI','B550','AM4','DDR4','mATX','both',['Ryzen 3000','Ryzen 4000','Ryzen 4000G','Ryzen 5000','Ryzen 5000G']],
  ['asus-x570','ASUS','TUF GAMING X570-PLUS','X570','AM4','DDR4','ATX','both'],
  ['asrock-a620','ASRock','A620M-HDV/M.2','A620','AM5','DDR5','mATX','NVMe',undefined,2],
  ['msi-b650m','MSI','PRO B650M-A WIFI','B650','AM5','DDR5','mATX','NVMe'],
  ['asrock-b650i','ASRock','B650I Lightning WiFi','B650','AM5','DDR5','ITX','NVMe',undefined,2],
  ['asus-x670e','ASUS','TUF GAMING X670E-PLUS WIFI','X670E','AM5','DDR5','ATX','NVMe'],
  ['ga-b850','Gigabyte','B850 AORUS ELITE WIFI7','B850','AM5','DDR5','ATX','NVMe'],
  ['msi-x870','MSI','MAG X870 TOMAHAWK WIFI','X870','AM5','DDR5','ATX','NVMe'],
  ['asus-x399','ASUS','PRIME X399-A','X399','TR4','DDR4','E-ATX','NVMe',['TR 1000','TR 2000'],8],
  ['asus-trx40','ASUS','ROG STRIX TRX40-E GAMING','TRX40','sTRX4','DDR4','ATX','NVMe',['TR 3000'],8],
  ['asrock-trx50','ASRock','TRX50 WS','TRX50','sTR5','DDR5','E-ATX','NVMe',['TR 7000']],
]
const boardSites: Record<string,string> = { ASUS:'https://www.asus.com/motherboards-components/motherboards/', MSI:'https://www.msi.com/Motherboards', Gigabyte:'https://www.gigabyte.com/Motherboard', ASRock:'https://www.asrock.com/mb/' }

type MemoryRow = [brand: string, series: string, ram: Memory, gb: number, speed: number, sticks: number, source: string]
const hyper = 'https://media.kingston.com/pdfs/HyperX_FURY_DDR3_EN.pdf'
const fury = 'https://www.kingston.com/en/memory/gaming'
const corsair = 'https://www.corsair.com/us/en/c/memory'
const crucial = 'https://www.crucial.com/store/memory'
const gskill = 'https://www.gskill.com/product'
const rams: MemoryRow[] = [
  ['HyperX','FURY','DDR3',8,1600,2,hyper], ['HyperX','FURY','DDR3',16,1866,2,hyper], ['HyperX','FURY','DDR4',16,3200,2,fury],
  ['Kingston','FURY Beast','DDR4',16,3200,2,fury], ['Kingston','FURY Beast','DDR4',32,3200,2,fury],
  ['Kingston','FURY Beast','DDR5',16,5200,2,fury], ['Kingston','FURY Beast','DDR5',32,6000,2,fury], ['Kingston','FURY Renegade','DDR5',64,6400,2,fury],
  ['Corsair','Vengeance LPX','DDR4',16,3200,2,corsair], ['Corsair','Vengeance LPX','DDR4',32,3600,2,corsair], ['Corsair','Vengeance','DDR5',32,6000,2,corsair], ['Corsair','Dominator Titanium','DDR5',64,6600,2,corsair],
  ['Crucial','Ballistix','DDR4',16,3200,2,crucial], ['Crucial','Pro','DDR4',32,3200,2,crucial], ['Crucial','Pro','DDR5',32,5600,2,crucial], ['Crucial','Pro','DDR5',64,5600,2,crucial],
  ['G.Skill','Ripjaws V','DDR4',16,3600,2,gskill], ['G.Skill','Trident Z RGB','DDR4',32,3200,4,gskill], ['G.Skill','Flare X5','DDR5',32,6000,2,gskill], ['G.Skill','Trident Z5 Neo','DDR5',64,6000,2,gskill],
  ['Kingston','ValueRAM KVR800D2N6/2G','DDR2',2,800,1,'https://www.kingston.com/datasheets/KVR800D2N6_2G.pdf'],
]

const pcieLegacy = 'https://seasonic.com/wp-content/uploads/2024/04/FOCUS-GX-FX.pdf'
const seasonic = 'https://seasonic.com/power-supplies/'
const corsairPsu = 'https://www.corsair.com/us/en/c/psu'
type PsuRow = [brand: string, model: string, watts: number, plugs: number, depth: number, sixteen: boolean, source: string, form?: 'SFX']
const psus: PsuRow[] = [
  ['MSI','MAG A550BN',550,2,140,false,'https://www.msi.com/Power-Supply/MAG-A550BN/Specification'],
  ['MSI','MAG A650BN',650,2,140,false,'https://www.msi.com/Power-Supply/MAG-A650BN/Specification'],
  ['MSI','MAG A750GL PCIE5',750,3,140,true,'https://www.msi.com/Power-Supply/MAG-A750GL-PCIE5/Specification'],
  ['MSI','MAG A850GL PCIE5',850,4,140,true,'https://www.msi.com/Power-Supply/MAG-A850GL-PCIE5/Specification'],
  ['MSI','MPG A1000G PCIE5',1000,6,150,true,'https://www.msi.com/Power-Supply/MPG-A1000G-PCIE5/Specification'],
  ['Corsair','CX450',450,1,140,false,corsairPsu], ['Corsair','CX550',550,2,125,false,corsairPsu],
  ['Corsair','CX650',650,2,125,false,corsairPsu], ['Corsair','CX750',750,2,125,false,corsairPsu],
  ['Corsair','RM650x',650,4,160,false,corsairPsu], ['Corsair','RM750x ATX 3.1',750,3,160,true,corsairPsu],
  ['Corsair','RM850x ATX 3.1',850,3,160,true,corsairPsu], ['Corsair','RM1000x ATX 3.1',1000,4,180,true,corsairPsu],
  ['Corsair','RM750e ATX 3.1',750,3,140,true,corsairPsu], ['Corsair','RM850e ATX 3.1',850,3,140,true,corsairPsu],
  ['Corsair','RM1000e ATX 3.1',1000,4,140,true,corsairPsu],
  ['Corsair','SF750 (2024)',750,3,100,true,corsairPsu,'SFX'], ['Corsair','SF850 (2024)',850,3,100,true,corsairPsu,'SFX'], ['Corsair','SF1000 (2024)',1000,4,100,true,corsairPsu,'SFX'],
  ['Seasonic','FOCUS GX-550',550,2,140,false,pcieLegacy], ['Seasonic','FOCUS GX-650',650,4,140,false,pcieLegacy],
  ['Seasonic','FOCUS GX-750',750,4,140,false,pcieLegacy], ['Seasonic','FOCUS GX-850',850,6,140,false,pcieLegacy],
  ['Seasonic','FOCUS GX-1000',1000,6,140,false,pcieLegacy],
  ['Seasonic','CORE GX-650 ATX 3.1',650,2,140,true,seasonic], ['Seasonic','CORE GX-750 ATX 3.1',750,2,140,true,seasonic],
  ['Seasonic','CORE GX-850 ATX 3.1',850,3,140,true,seasonic], ['Seasonic','CORE GX-1000 ATX 3.1',1000,3,140,true,seasonic],
  ['Seasonic','VERTEX GX-1000 ATX 3.1',1000,3,160,true,seasonic], ['Seasonic','VERTEX GX-1200 ATX 3.1',1200,3,160,true,seasonic],
]

type CoolerRow = [id: string, brand: string, name: string, sockets: Platform[], capacity: number, height: number, source: string, radiator?: number, boxed?: boolean]
const intelMounts: Platform[] = ['LGA1155','LGA1150','LGA1151','LGA1200']
const commonMounts: Platform[] = [...intelMounts,'LGA1700','LGA1851','AM4','AM5']
const noctua = 'https://ncc.noctua.at/'
const arctic = 'https://www.arctic.de/en/Liquid-Freezer-III/'
const stockIntel = 'https://www.intel.com/content/www/us/en/support/articles/000089190/processors.html'
const coolers: CoolerRow[] = [
  ['stock-115x','Intel','Intel Box 115x/1200',intelMounts,115,60,intel,0,true],
  ['stock-rm1','Intel','Intel Laminar RM1',['LGA1700'],155,47,stockIntel,0,true],
  ['stock-stealth-am4','AMD','Wraith Stealth AM4',['AM4'],90,54,amdCoolers,0,true],
  ['stock-stealth-am5','AMD','Wraith Stealth AM5',['AM5'],90,54,amdCoolers,0,true],
  ['stock-spire-am4','AMD','Wraith Spire AM4',['AM4'],110,69,amdCoolers,0,true],
  ['stock-spire-am5','AMD','Wraith Spire AM5',['AM5'],110,69,amdCoolers,0,true],
  ['stock-prism-am4','AMD','Wraith Prism AM4',['AM4'],155,96,amdCoolers,0,true],
  ['stock-prism-am5','AMD','Wraith Prism AM5',['AM5'],155,96,amdCoolers,0,true],
  ['noctua-nhd15','Noctua','NH-D15',commonMounts,235,165,noctua],
  ['noctua-nhu12s','Noctua','NH-U12S',commonMounts,180,158,noctua],
  ['noctua-l9a','Noctua','NH-L9a-AM5',['AM5'],95,37,noctua],
  ['noctua-u14s-tr4','Noctua','NH-U14S TR4-SP3',['TR4','sTRX4'],340,165,noctua],
  ['noctua-u14s-tr5','Noctua','NH-U14S TR5-SP6',['sTR5'],400,165,noctua],
  ['noctua-d9l','Noctua','NH-D9L',['LGA775',...commonMounts,'LGA2011-3','LGA2066'],145,110,noctua],
  ['cm-hyper212','Cooler Master','Hyper 212 Black',commonMounts,175,152,'https://www.coolermaster.com/en-global/products/hyper-212-black/'],
  ['deepcool-ak400','DeepCool','AK400',commonMounts,185,155,'https://www.deepcool.com/products/Cooling/cpuaircoolers/AK400/2022/15222.shtml'],
  ['thermalright-pa120','Thermalright','Peerless Assassin 120 SE',commonMounts,215,155,'https://www.thermalright.com/product/peerless-assassin-120-se/'],
  ['arctic-freezer36','ARCTIC','Freezer 36',['LGA1700','LGA1851','AM4','AM5'],190,159,'https://www.arctic.de/en/Freezer-36/'],
  ['arctic-lf3-240','ARCTIC','Liquid Freezer III 240',['LGA1700','LGA1851','AM4','AM5'],265,55,arctic,240],
  ['arctic-lf3-280','ARCTIC','Liquid Freezer III 280',['LGA1700','LGA1851','AM4','AM5'],285,55,arctic,280],
  ['arctic-lf3-360','ARCTIC','Liquid Freezer III 360',['LGA1700','LGA1851','AM4','AM5'],315,55,arctic,360],
  ['corsair-h100i','Corsair','iCUE H100i ELITE CAPELLIX XT',commonMounts,245,55,'https://www.corsair.com/us/en/c/cpu-coolers',240],
  ['corsair-h150i','Corsair','iCUE H150i ELITE CAPELLIX XT',commonMounts,295,55,'https://www.corsair.com/us/en/c/cpu-coolers',360],
  ['nzxt-kraken-240','NZXT','Kraken 240',commonMounts,240,56,'https://nzxt.com/collection/kraken',240],
  ['nzxt-kraken-360','NZXT','Kraken 360',commonMounts,285,56,'https://nzxt.com/collection/kraken',360],
  ['amd-legacy-bracket','Cooler Master','Hyper TX3 EVO',['AM3+','FM2+','LGA775',...intelMounts],140,136,'https://www.coolermaster.com/'],
]

type DriveRow = [id:string, brand:string, name:string, gb:number, interfaceType:'SATA'|'NVMe', form:NonNullable<PartFor<'storage'>['form']>, source:string]
const samsung = 'https://semiconductor.samsung.com/consumer-storage/'
const wd = 'https://www.westerndigital.com/products/internal-drives'
const seagate = 'https://www.seagate.com/products/hard-drives/barracuda-hard-drive/'
const drives: DriveRow[] = [
  ['kingston-a400','Kingston','A400',480,'SATA','2.5"','https://www.kingston.com/en/ssd/a400-solid-state-drive'],
  ['kingston-nv2','Kingston','NV2',1000,'NVMe','M.2','https://www.kingston.com/en/ssd/nv2-nvme-pcie-ssd'],
  ['kingston-nv3','Kingston','NV3',1000,'NVMe','M.2','https://www.kingston.com/en/ssd/nv3-nvme-pcie-ssd'],
  ['kingston-kc3000','Kingston','KC3000',2000,'NVMe','M.2','https://www.kingston.com/en/ssd/kc3000-nvme-m2-solid-state-drive'],
  ['samsung-870-evo','Samsung','870 EVO',1000,'SATA','2.5"',samsung],
  ['samsung-970-evo','Samsung','970 EVO Plus',1000,'NVMe','M.2',samsung],
  ['samsung-980-pro','Samsung','980 PRO',1000,'NVMe','M.2',samsung],
  ['samsung-990-pro','Samsung','990 PRO',2000,'NVMe','M.2',samsung],
  ['samsung-9100-pro','Samsung','9100 PRO',2000,'NVMe','M.2',samsung],
  ['wd-sn580','WD','Blue SN580',1000,'NVMe','M.2',wd], ['wd-sn770','WD','Black SN770',1000,'NVMe','M.2',wd], ['wd-sn850x','WD','Black SN850X',2000,'NVMe','M.2',wd],
  ['wd-blue-sa510','WD','Blue SA510',500,'SATA','2.5"',wd], ['wd-blue-m2','WD','Blue 3D NAND M.2',500,'SATA','M.2',wd],
  ['wd-blue-hdd','WD','Blue HDD WD10EZEX',1000,'SATA','3.5"',wd], ['wd-black-hdd','WD','Black HDD WD2003FZEX',2000,'SATA','3.5"',wd],
  ['seagate-barracuda-2tb','Seagate','BarraCuda ST2000DM008',2000,'SATA','3.5"',seagate],
  ['seagate-barracuda-4tb','Seagate','BarraCuda ST4000DM004',4000,'SATA','3.5"',seagate],
  ['crucial-mx500','Crucial','MX500',1000,'SATA','2.5"','https://www.crucial.com/ssd/mx500/ct1000mx500ssd1'],
  ['crucial-p3-plus','Crucial','P3 Plus',1000,'NVMe','M.2','https://www.crucial.com/ssd/p3-plus/ct1000p3pssd8'],
  ['crucial-t500','Crucial','T500',2000,'NVMe','M.2','https://www.crucial.com/ssd/t500/ct2000t500ssd8'],
  ['crucial-t700','Crucial','T700',2000,'NVMe','M.2','https://www.crucial.com/ssd/t700/ct2000t700ssd3'],
]

export const marketCatalog: { [S in Slot]: PartFor<S>[] } = {
  cpu:cpus, gpu:marketGpus,
  board:boards.map(([id,brand,name,chipset,socket,ram,format,m2,families,dimms = 4]) => ({
    kind:'board', id, brand, name:`${brand} ${name}`, chipset, socket, ram, format, m2, families, dimms, source:boardSites[brand],
    label:`${chipset} · ${socket} · ${ram} · ${format}`, price: ram === 'DDR5' ? 1050 : ram === 'DDR4' ? 640 : 340,
  })),
  memory:rams.map(([brand,series,ram,gb,speed,sticks,source]) => ({
    kind:'memory', id:key(`${brand} ${series} ${ram} ${gb} ${speed}`), brand, name:`${brand} ${series} ${gb} GB`,
    ram, gb, speed:`${speed} MT/s`, sticks, source, price:Math.round(gb * (ram === 'DDR5' ? 17 : 12)),
    label:`${ram} · ${sticks} × ${gb / sticks} GB · ${speed} MT/s`,
  })),
  psu:psus.map<PartFor<'psu'>>(([brand,model,watts,plugs,depth,sixteen,source,form]) => ({
    kind:'psu', id:key(`${brand} ${model}`), brand, name:`${brand} ${model}`, watts, plugs, depth, sixteen, form:form ?? 'ATX', source, price:Math.round(watts * (sixteen ? .86 : .61)),
    label:`${watts} W · ${form ?? 'ATX'} · ${depth} mm${sixteen ? ' · 16 pinos' : ''}`,
  })),
  cooler:coolers.map(([id,brand,name,sockets,capacity,height,source,radiator,boxed]) => ({
    kind:'cooler', id, brand, name:boxed ? name : `${brand} ${name}`, sockets, capacity, height, source, radiator, boxed,
    label:`${radiator ? `Water cooler · ${radiator} mm` : boxed ? 'Cooler de caixa' : `Air cooler · ${height} mm`} · ${sockets.slice(0, 2).join(' / ')}${sockets.length > 2 ? ' +' : ''}`,
    price:boxed ? 0 : radiator ? Math.round(radiator * 1.9) : Math.round(height * 1.8),
  })),
  storage:drives.map(([id,brand,model,gb,interfaceType,form,source]) => ({
    kind:'storage', id, brand, name:`${brand} ${model} ${gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`}`, gb, interface:interfaceType, form, source,
    label:`${form === '3.5"' ? 'HD' : 'SSD'} · ${form} · ${interfaceType}`, price:Math.round(120 + gb * (form === '3.5"' ? .09 : .19)),
  })),
}
