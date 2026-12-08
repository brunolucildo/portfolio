# Créditos e direitos das imagens

Origem, autoria e direitos de uso de cada grupo de imagens do site (SPEC-011).
Conferido em 2026-11-08. Os ícones de tecnologias têm o detalhe por arquivo em
[`technologies/LICENSES.md`](./technologies/LICENSES.md).

| Grupo | Arquivos | Origem e direitos | Data |
|---|---|---|---|
| Fotografia do Hero | `hero/bruno-lucildo-portrait.png` | Retrato do próprio Bruno Lucildo. Uso autorizado por ele, que também decidiu versioná-la no repositório. | 2026-11-07 |
| Telas e demonstração do Reelix | `projects/reelix-*.png`, `projects/reelix-*.jpg`, `projects/reelix-demo.gif` | Capturas do aplicativo Reelix (commit `1ae29c4` do repositório `brunolucildo/reelix`), de autoria do Bruno, feitas em 2026-12-01 no build web do app (Expo web, 430 × 900 px, escala 2) pelo roteiro de captura do próprio repositório (`mobile/scripts/screens/`), em uma cópia fora do repositório com escala e altura próprias, com a sessão e a API **simuladas** (conta, títulos e comentários fictícios; nenhum dado real, nenhuma conta real e nenhuma chamada a backend). Os pôsteres e as imagens de fundo são desenhados pelo roteiro; não há arte do TMDB nas telas. O app usa o TMDB; a legenda da página informa o crédito e que o produto não é endossado pelo TMDB (termos: https://www.themoviedb.org/api-terms-of-use). O GIF (`reelix-demo.gif`, 360 × 753 px, 10,4 s) e o quadro estático (`reelix-demo-poster.jpg`, o primeiro quadro) foram gerados dos mesmos quadros por um roteiro de navegação (Home, busca, título, listas), codificados fora do repositório com `gifenc` e `pngjs` (nada entra no `package.json`). | 2026-12-01 |
| Telas do Rondo | `projects/rondo-*.png` | Capturas do app Rondo (`apps/app`), de autoria do Bruno, geradas pelo roteiro `e2e/docs-screenshots.spec.ts` do repositório do Rondo em desenvolvimento local, com os modelos de IA roteirizados e dados criados só para a captura. Nenhum dado real. Os personagens dos especialistas são fictícios e os avatares em pixel art, a marca (logo e paleta) e os textos das telas são do próprio projeto. | 2026-11-18 |
| Capturas dos experimentos DoodleMind e Invencible AI | `ai-lab/doodle-mind-*.jpg`, `ai-lab/invencible-*.jpg` | Capturas dos aplicativos DoodleMind (`brunolucildo/doodle-mind`) e Invencible AI (`brunolucildo/invencible-ai`), de autoria do Bruno, feitas em 2026-12-08 com o Chromium sem interface, a 1440 px, pelo mouse (sem webcam), em cópias locais fora do repositório; convertidas para JPEG (qualidade 0,86) e cortadas em 1440 × 900 quando eram mais altas. Sem dado pessoal. A interface dos apps é em português e mostra percentuais, e as legendas da página dizem isso. As capturas do Invencible vêm de uma execução de treino separada e mais curta (geração 20), não da rodada de 240 s cujos números a página publica. | 2026-12-08 |
| Telas do FintaLab | `projects/fintalab-*.png` | Capturas do protótipo estático do FintaLab, de autoria do Bruno. Pessoas, clubes e números são fictícios. | 2026-11-07 |
| Ícones de tecnologias | `technologies/*.svg` | devicon 2.18.0 (licença MIT) e Simple Icons (CC0). Os logotipos são marcas dos respectivos donos; o site não afirma aprovação nem parceria. Ver `technologies/LICENSES.md`. | 2026-11-08 |
| Ícone do site | gerado por código (`src/app/icon.tsx`, `apple-icon.tsx` e `favicon.ico/route.ts`) | Monograma tipográfico "BL" do projeto, em fonte Geist (SIL OFL, incluída no Next.js) com as cores do site. Não é um logotipo registrado. | 2026-11-08 |
| Imagem de compartilhamento | gerada por código (`src/app/[locale]/opengraph-image.tsx`) | Cartão tipográfico do projeto, com o texto do Hero e as cores do site. Sem fotografia. | 2026-11-08 |

## Regras para novas imagens

- Só entram imagens do próprio Bruno, capturas dos projetos dele ou arquivos com licença que permita o uso (registrar a licença aqui).
- Nenhuma imagem pode conter dado pessoal real, credencial ou metadados embutidos (EXIF, localização). O teste `e2e/assets.spec.ts` confere os metadados.
- Limites de peso: fotografia até 600 KB, cada tela de projeto até 300 KB e cada SVG até 15 KB. O GIF de demonstração do Reelix tem até 2 MB e o seu quadro estático, até 150 KB (SPEC-015).
