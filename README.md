# MontaPC

Uma bancada pra montar um PC no navegador. Escolha as peças, ligue os cabos da fonte e use o botão **Ligar PC** pra testar a montagem.

## Rodar no Windows

Com Node.js 24, abra o PowerShell na pasta do projeto e rode:

```powershell
npm.cmd ci
npm.cmd run dev -- --port 3000
```

Abra [localhost:3000](http://localhost:3000). Clique nos parafusos, nas travas DIMM e na alavanca do soquete direto no gabinete. Pra testar um caso completo, abra **Montagens → Econômico com GPU** e ligue o PC. Em **Desafios → Reviver o LGA1155**, monte um computador com DDR3 e ligue os dois cabos de um HD SATA. Em **Montar o AIO**, prepare o cooler líquido e selecione **Benchmark** depois do boot.

## Como foi feito

- [catalog.ts](src/catalog.ts) e [gpus.ts](src/gpus.ts) guardam os modelos de mercado e os links de referência.
- [workbench.ts](src/workbench.ts) cuida dos encaixes, da ordem de montagem e das regras de compatibilidade e boot.
- [thermal.ts](src/thermal.ts) modela a resposta à carga e à temperatura ambiente.
- [App.tsx](src/App.tsx) conecta as regras à bancada, ao diagnóstico e aos controles.
- [motion.css](src/motion.css) reúne as animações e respeita a preferência de movimento reduzido do navegador.

O catálogo inclui modelos de mercado e mantém as peças fictícias antigas para abrir montagens salvas. Preços, temperaturas, desempenho do cooler e recomendação de fonte são valores da simulação. As dimensões e os conectores de uma GPU podem variar conforme a edição, e a BIOS da placa pode exigir atualização. Consulte a ficha do fabricante para montar um PC real. As montagens ficam no navegador e podem ser compartilhadas por link ou arquivo JSON.

Rode `npm.cmd test` pra checar as regras.

## Publicar

No Netlify, importe o repositório do GitHub. O `netlify.toml` define o comando `npm run build` e a pasta `dist`. Na Vercel, use o preset **Vite** com o mesmo comando e pasta. O site roda sem banco de dados ou API externa.
