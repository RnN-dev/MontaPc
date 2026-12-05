import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  budgetBuild, decodeBuild, emptyBuild, evaluate, integratedBuild, setPart,
} from '../src/workbench.ts'

test('os dois exemplos chegam ao boot simulado', () => {
  assert.equal(evaluate(budgetBuild).canBoot, true)
  assert.equal(evaluate(integratedBuild).canBoot, true)
  assert.ok(evaluate(budgetBuild).cost <= 4000)
})

test('informa a diferença de soquete e de geração de memória', () => {
  const build = setPart(setPart(budgetBuild, 'cpu', 'flare'), 'memory', 'd5')
  const { conflicts, canPost } = evaluate(build)
  assert.equal(canPost, false)
  assert.ok(conflicts.some(check => check.label === 'Soquete incompatível'))
  assert.ok(conflicts.some(check => check.label === 'Geração da RAM'))
})

test('verifica dimensões da GPU e os conectores disponíveis na fonte', () => {
  const build = setPart(setPart(budgetBuild, 'psu', 'volt450'), 'gpu', 'titan')
  const { conflicts } = evaluate(build)
  assert.ok(conflicts.some(check => check.label === 'Comprimento da GPU'))
  assert.ok(conflicts.some(check => check.label === 'Conectores da GPU'))
  assert.ok(conflicts.some(check => check.label === 'Potência insuficiente na simulação'))
  assert.equal(build.cables.pcie, false)
})

test('trocar a fonte exige reconectar os cabos sem modificar a montagem anterior', () => {
  const build = setPart(budgetBuild, 'psu', 'volt650')
  assert.deepEqual(build.cables, { ...budgetBuild.cables, atx:false, eps:false, pcie:false })
  assert.equal(budgetBuild.cables.atx, true)
})

test('um cabo EPS desconectado impede o POST', () => {
  const build = { ...budgetBuild, cables:{ ...budgetBuild.cables, eps:false } }
  assert.equal(evaluate(build).canPost, false)
  assert.deepEqual(evaluate(build).pendingCables.map(check => check.cable), ['eps'])
})

test('diferencia POST sem SSD de boot e identifica SSD incompatível', () => {
  const noDisk = setPart(integratedBuild, 'storage')
  assert.equal(evaluate(noDisk).canPost, true)
  assert.equal(evaluate(noDisk).canBoot, false)
  const wrongDisk = evaluate(setPart(noDisk, 'storage', 'legacy'))
  assert.ok(wrongDisk.conflicts.some(check => check.slot === 'storage'))
  assert.equal(wrongDisk.canPost, true)
  assert.equal(wrongDisk.canBoot, false)
})

test('valida a montagem importada e normaliza conexões impossíveis', () => {
  assert.throws(() => decodeBuild({ ...emptyBuild, enclosure:'desconhecido' }), /formato desconhecido/)
  assert.throws(() => decodeBuild({ ...emptyBuild, parts:{ cpu:'pulse' } }), /sem uma placa-mãe/)
  assert.throws(() => decodeBuild({ ...emptyBuild, parts:{ cpu:'desconhecido' } }), /Peça desconhecida/)
  assert.deepEqual(decodeBuild({ ...emptyBuild, cables:{ ...emptyBuild.cables, atx:true } }), emptyBuild)
  assert.deepEqual(decodeBuild(JSON.parse(JSON.stringify(budgetBuild))), budgetBuild)
})

test('catálogo contém as três famílias de GPU, DDR3 e 25 fontes de mercado', async () => {
  const { catalog } = await import('../src/workbench.ts')
  for (const brand of ['NVIDIA','AMD','Intel']) assert.ok(catalog.gpu.some(part => part.brand === brand))
  assert.ok(catalog.cpu.some(part => part.socket === 'LGA1155'))
  assert.ok(catalog.memory.some(part => part.ram === 'DDR3'))
  assert.ok(catalog.psu.filter(part => part.brand).length >= 25)
  assert.ok(catalog.cpu.filter(part => part.brand === 'AMD').length > 25)
  assert.ok(catalog.cpu.filter(part => part.brand === 'Intel').length > 25)
  for (const parts of Object.values(catalog)) assert.equal(new Set(parts.map(part => part.id)).size, parts.length)
})

test('ordena fixação, instalação da CPU e pasta térmica antes do cooler', async () => {
  const { installationBlock, placePart } = await import('../src/workbench.ts')
  const build = placePart(emptyBuild, 'board', 'msi-b550m-pro-vdh')
  assert.match(installationBlock(build, 'cpu', 'r5-5600'), /fixe a placa/i)
  const fixed = { ...build, assembly:{ ...build.assembly, standoffs:true } }
  assert.match(installationBlock(fixed, 'cpu', 'r5-5600'), /alavanca/i)
  const seated = placePart({ ...fixed, assembly:{ ...fixed.assembly, socketOpen:true } }, 'cpu', 'r5-5600')
  assert.match(installationBlock(seated, 'cooler', 'stock-stealth-am4'), /alavanca/i)
  const locked = { ...seated, assembly:{ ...seated.assembly, socketOpen:false } }
  assert.match(installationBlock(locked, 'cooler', 'stock-stealth-am4'), /pasta térmica/i)
})

test('HDD SATA precisa de alimentação e dados para o boot', () => {
  const build = setPart(budgetBuild, 'storage', 'seagate-barracuda-2tb')
  assert.equal(evaluate(build).canPost, true)
  assert.equal(evaluate(build).canBoot, false)
  const ready = { ...build, cables:{ ...build.cables, sataPower:true, sataData:true } }
  assert.equal(evaluate(ready).canBoot, true)
})

test('distingue chipsets de gerações diferentes no mesmo LGA1151', () => {
  const build = setPart(setPart(emptyBuild, 'board', 'asus-h110m'), 'cpu', 'i5-9400f')
  assert.ok(evaluate(build).conflicts.some(check => check.label === 'Chipset e geração'))
  assert.ok(!evaluate(setPart(build, 'cpu', 'i5-6500')).conflicts.some(check => check.label === 'Chipset e geração'))
})

test('protege contra radiador grande e GPU sem conector compatível', () => {
  const build = setPart(setPart(budgetBuild, 'cooler', 'arctic-lf3-360'), 'gpu', 'nvidia-rtx-5090')
  const labels = evaluate(build).conflicts.map(check => check.label)
  assert.ok(labels.includes('Espaço para o radiador'))
  assert.ok(labels.includes('Conector PCIe de 16 pinos'))
})

test('benchmark aquece gradualmente e temperatura ambiente afeta a leitura', async () => {
  const { thermalTarget, advanceTemperature } = await import('../src/thermal.ts')
  const idle = thermalTarget(budgetBuild, 'idle', 24)
  const stress = thermalTarget(budgetBuild, 'benchmark', 24)
  assert.ok(stress.cpu > idle.cpu && stress.gpu > idle.gpu && stress.watts > idle.watts)
  assert.ok(thermalTarget(budgetBuild, 'normal', 30).cpu > thermalTarget(budgetBuild, 'normal', 18).cpu)
  const after = advanceTemperature(idle, stress, 1)
  assert.ok(after.cpu > idle.cpu && after.cpu < stress.cpu)
})

test('fixa os quatro parafusos de forma independente e restaura a contagem ao importar', async () => {
  const { assemblyState, fastenerMask, installationBlock, placePart, toggleAssemblyPoint } = await import('../src/workbench.ts')
  let build = placePart(emptyBuild, 'board', 'msi-b550m-pro-vdh')
  for (const index of [0, 3, 1]) build = toggleAssemblyPoint(build, 'standoffs', index)
  assert.equal(assemblyState(build).standoffs, false)
  assert.match(installationBlock(build, 'cpu', 'r5-5600'), /fixe a placa/i)
  assert.equal(fastenerMask(decodeBuild(JSON.parse(JSON.stringify(build))), 'standoffs'), 11)
  build = toggleAssemblyPoint(build, 'standoffs', 2)
  assert.equal(assemblyState(build).standoffs, true)
  assert.equal(assemblyState(toggleAssemblyPoint(build, 'standoffs', 1)).standoffs, false)
  assert.throws(() => decodeBuild({ ...build, fasteners:{ standoffs:16 } }), /parafusos e travas inválido/)
})

test('uma trava DIMM aberta já bloqueia o POST, mesmo com a memória encaixada', async () => {
  const { assemblyState, toggleAssemblyPoint } = await import('../src/workbench.ts')
  const build = toggleAssemblyPoint(budgetBuild, 'ramOpen', 0)
  assert.equal(assemblyState(build).ramOpen, false)
  assert.equal(evaluate(build).canPost, false)
  assert.equal(evaluate(toggleAssemblyPoint(build, 'ramOpen', 0)).canPost, true)
})
