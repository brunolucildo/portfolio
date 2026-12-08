# SPEC-017 — AI Lab: DoodleMind e Invencible AI em destaque, com demonstrações interativas

## 1. Identificação

| Campo | Valor |
|---|---|
| Nome | AI Lab: DoodleMind e Invencible AI em destaque, com demonstrações interativas |
| Identificador | SPEC-017 |
| Slug | `017-ai-lab-doodlemind-invencible` |
| Versão | 0.1.0 |
| Status | Done (2026-12-08): implementada, verificada (seção 14) e aprovada pelo Bruno, inclusive os textos (Q1 e Q2). Divergências na seção 14.3. |
| Data | 2026-12-08 |
| Origem | Pedido do Bruno em 2026-12-08: subir os experimentos `invencible-ai` e `doodle-mind` (pasta `.experiencias`) no AI Lab, reorganizar a seção de experimentos com os dois em destaque, com imagens, experiências e muita interatividade, "no mesmo padrão que já temos". |

Prioridades usadas: **Must** (obrigatório), **Should** (desejável), **Could** (opcional).

## 2. Contexto

O AI Lab tem dez itens (SPEC-006 v0.7.0) e um único destaque, o `rag-grounding` (SPEC-012). Os detalhes têm seis seções de texto e figuras com fonte registrada (SPEC-016): terminal que **reproduz** uma saída, tabelas de contagens, filtros da CNN e diagramas. Duas regras de conceito, porém, impedem o que o Bruno pediu agora: não há imagem raster (AIL-RNF-03), não há gráfico de desempenho (SPEC-006 3.2 e 6.1; SPEC-016 Q7) e nada roda no navegador (SPEC-016, ILU-RF-05).

Os dois experimentos novos são **aplicativos de verdade** (repositórios públicos `brunolucildo/doodle-mind` e `brunolucildo/invencible-ai`), e o que os torna convincentes é poder usá-los: desenhar e ver a rede opinar; assistir a partidas e ver o treino evoluir.

**Objetivo:** publicar os dois com página de detalhe, capturas reais dos aplicativos e **demonstrações interativas alimentadas por artefatos reais** (os pesos treinados e os arquivos de `evidence/`), colocá-los como os dois destaques da lista e manter a honestidade do AI Lab: o que aparece na tela vem de uma fonte registrada, e nenhum resultado é maior do que a evidência.

### 2.1. Decisões do Bruno (2026-12-08)

| Pergunta | Decisão |
|---|---|
| Nível de interatividade | **Demonstrações reais no site**: no DoodleMind a pessoa desenha e a ShapeNet de verdade roda na página; no Invencible há replay de partidas reais e curvas de treino com cursor. |
| Exceções às regras do AI Lab | **Imagens raster**, **gráficos de dados reais** e **execução do modelo no navegador**, só para estes dois experimentos. |
| Layout | **Dois destaques no topo**; o `rag-grounding` volta a ser card normal; os dois entram como **Experiments** (provas de conceito), em `EXP / 001` e `EXP / 002`. |

### 2.2. Conflitos com decisões anteriores e como esta SPEC os trata

| Origem | Texto anterior | Tratamento |
|---|---|---|
| SPEC-006 AIL-RNF-03 | Sem imagem raster, sem chamada de rede em runtime. | **Exceção aprovada** para imagens destes dois experimentos (capturas dos próprios apps). A rede continua proibida, com **uma** exceção: o arquivo de pesos do DoodleMind (`/models/doodlemind-shapenet.json`, mesmo domínio, 275 KB), buscado só quando a demonstração entra na janela. |
| SPEC-006 3.2/6.1; SPEC-016 Q7 | Sem gráficos de desempenho. | **Exceção aprovada** para curvas, matriz de confusão e barras destes dois, sempre desenhadas dos arquivos de `evidence/`, com tabela equivalente em texto. |
| SPEC-016 ILU-RF-05 | O terminal não executa nada. | Continua valendo para o terminal. **Exceção aprovada** apenas para a inferência da ShapeNet (LAB-RF-04): ela roda a rede com os pesos reais, sem treinar e sem chamar modelo externo. |
| SPEC-006 AIL-RF-07/12 | Nenhum percentual (`%`); resultados são contagens "X de Y". | **Mantida.** Acertos viram contagens; probabilidades e curvas aparecem como número de 0 a 1 (`0,87`). O texto das páginas não tem `%`. As capturas do app mostram `%` porque são imagens do app, e a legenda diz isso. |
| SPEC-006 AIL-RNF-04 | Movimento só em `transform` e `opacity`; desligado abaixo de 1024 px. | As demonstrações respondem a gestos e controles; o único movimento automático é o replay, que o usuário inicia, e respeita `prefers-reduced-motion` (LAB-RNF-05). |
| `CLAUDE.md` (6) | Evitar elementos de terminal decorativos e cards idênticos. | Os blocos são editoriais e cada um tem função; os dois destaques têm composição própria, com imagem. |
| SPEC-006 AIL-RF-19 | Experimento com repositório próprio não mostra "Parte de". | Seguido: só "Repositório", em `repositoryUrl`. |

## 3. Escopo

### 3.1. Dentro do escopo

1. Dois experimentos com detalhe (`doodle-mind`, `invencible-ai`), com os seis campos de AIL-RF-04, em `en` e `pt-BR`.
2. Reorganização da lista: os dois como destaques lado a lado, ordem e grade ajustadas para doze itens (seção 6.1).
3. Capturas reais dos apps (`public/images/ai-lab/`), com créditos em `CREDITS.md`.
4. **Laboratório do DoodleMind**: lousa em que o usuário desenha (mouse, toque ou caneta), a ShapeNet opina ao vivo, "o que a rede vê" (28 × 28), mapas de ativação e um explorador de "desenho incompleto".
5. **Replay do Invencible**: partidas reais gravadas, com tabuleiro, lista de lances, controles e teclado.
6. **Gráficos de dados reais**: curvas de treino (os dois), matriz de confusão e acerto por completude (DoodleMind), placar contra os bots (Invencible).
7. Terminais com saída gravada (`training-log.txt` e `run-output.txt`, SPEC-016) e diagramas do método (SPEC-016).
8. Testes, documentação e atualização das contagens de páginas.

### 3.2. Fora do escopo

- Hand tracking e webcam no site (MediaPipe pesa 9 MB e a câmera exige permissão): a captura do app mostra a webcam; a lousa do site aceita mouse, toque e caneta.
- Treinar no navegador, jogar contra a IA e rodar a rede do Invencible: o repositório **não tem checkpoint** da rede de xadrez (README, AGENTS.md), então não há pesos para rodar; o replay usa partidas gravadas.
- Vídeo (`invencible-gravacao-ger25.webm`, 4,4 MB) e a pasta `vendor/`.
- Novas dependências de runtime e novas tecnologias em Technologies.

## 4. Requisitos funcionais

| ID | Prio. | Requisito |
|---|---|---|
| LAB-RF-01 | Must | `doodle-mind` e `invencible-ai` têm página em `/ai-lab/[slug]` nos dois idiomas, com os seis campos de AIL-RF-04, tipo "Experiments" (prova de conceito), estado "Concluded", modelo (`ShapeNet`, `ChessNet`), tecnologia `TypeScript` e link "Repositório" (sem "Parte de"). |
| LAB-RF-02 | Must | A lista tem **doze** cards; os dois novos são os únicos destaques (`featured`), nas duas primeiras posições (`EXP / 001` e `EXP / 002`), com a captura do app. O `rag-grounding` deixa de ser destaque. |
| LAB-RF-03 | Must | O destaque mostra a imagem, o número `EXP`, tipo e estado em texto, o nome (único link do card), o resumo, o modelo e as tecnologias, e mantém filtros, iluminação e acessibilidade dos cards atuais (SPEC-012). |
| LAB-RF-04 | Must | Laboratório do DoodleMind: o usuário desenha na lousa de 960 × 720 (espaço lógico do app); a cada alteração (máx. a cada 70 ms) os traços passam pelo **mesmo** pré-processamento do app e pela ShapeNet com os pesos reais; a página mostra as três probabilidades, o palpite com texto de confiança e "Ainda não sei" abaixo de 0,60, a imagem 28 × 28, a linha do tempo do palpite e os botões Desfazer e Limpar. |
| LAB-RF-05 | Must | O resultado da inferência da página é **idêntico** ao do repositório para os mesmos traços (verificado: imagem 28 × 28 sem diferença e probabilidades até 3 × 10⁻⁸ em 400 desenhos; teste em `e2e/ai-lab-labs.spec.ts`). A página mostra o hash dos pesos (`368f234f`). |
| LAB-RF-06 | Must | Explorador de desenho incompleto: o usuário escolhe uma de seis amostras reais do gerador do repositório (duas por classe, com a semente) e arrasta um controle de 10 a 100 % do contorno (rótulo em fração, não em `%`); a página redesenha o traço cortado e a rede opina a cada passo. O controle funciona por teclado. |
| LAB-RF-07 | Must | Mapas de ativação: a 1ª camada convolucional (8 mapas de 14 × 14, depois de ReLU e max-pool) do desenho atual, calculados pela própria rede. |
| LAB-RF-08 | Must | Curvas de treino do DoodleMind (perda e acerto de treino e de validação, 18 épocas) e do Invencible (102 gerações: acerto de política, rating, Elo do bot de referência e perda), com seleção de série, cursor por ponteiro e por teclado, leitura dos valores e **tabela equivalente** em um `details`. |
| LAB-RF-09 | Must | Matriz de confusão do DoodleMind com alternância entre validação, teste e teste difícil, em **contagens**, e acerto por completude do desenho como "X de Y" por faixa. |
| LAB-RF-10 | Must | Replay do Invencible: seletor das 24 partidas gravadas (rede pura e rede com busca contra os seis bots, duas por combinação), tabuleiro 8 × 8, lista de lances clicável, botões início/anterior/reproduzir/próximo/fim, controle deslizante, atalhos de seta e a notação em SAN; mostra quem é a rede, o resultado e o bot. |
| LAB-RF-11 | Must | Placar do Invencible: tabela de vitórias, empates e derrotas da rede pura e da rede com busca contra cada bot (10 partidas), com a mesma leitura em barras. |
| LAB-RF-12 | Must | Capturas reais dos apps nas seções Abordagem e Resultados (e no destaque da lista), com texto alternativo, largura e altura declaradas, legenda que diz que a interface do app é em português e que os `%` das imagens são do app. |
| LAB-RF-13 | Must | Terminal (SPEC-016) com a saída gravada: `training-log.txt` do DoodleMind (cabeçalho, épocas e fecho) e `run-output.txt` do Invencible, com tipo "gravada", fonte com link e omissões declaradas. |
| LAB-RF-14 | Must | Diagrama do método (SPEC-016) para os dois: pipeline do DoodleMind (webcam → rastreamento → pinça → lousa → 28 × 28 → ShapeNet → palpite) e o laço de treino do Invencible (professor rotula → redes aprendem → torneio → Elo → mutação → bot sobe). |
| LAB-RF-15 | Must | Honestidade (seção 7.2): nada na página afirma que o Invencible seja invencível, que o DoodleMind reconheça formas reais de mão ou que as redes generalizem além do medido; os limites do repositório aparecem em Limitações. |
| LAB-RF-16 | Should | A demonstração do DoodleMind carrega os pesos só quando entra na janela e mostra estado de carregamento e de erro (com texto). |
| LAB-RF-17 | Should | O replay marca o último lance e a última captura no tabuleiro e mostra o material capturado. |

## 5. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| LAB-RNF-01 | Acessibilidade | Todo controle é um `button`, `input` ou `select` nativo, com rótulo e alvo de 44 px; foco visível; resultado do palpite e do replay em região `aria-live="polite"`; gráficos têm tabela equivalente; contraste AA; sem informação só por cor. |
| LAB-RNF-02 | Responsividade | Sem rolagem horizontal em 360, 390, 768, 1366, 1440 e 1920 px, nos dois idiomas; a lousa e o tabuleiro escalam com a largura (`aspect-ratio`), e o desenho funciona por toque sem rolar a página (`touch-action: none` só na lousa). |
| LAB-RNF-03 | Desempenho | Sem dependência nova. Pesos (275 KB) buscados sob demanda e uma vez; inferência abaixo de 5 ms; as demonstrações são client components isolados, fora do JavaScript das demais páginas; sem deslocamento de layout. |
| LAB-RNF-04 | Imagens | Capturas em JPEG ou PNG de até 300 KB cada, sem metadados (EXIF), sem dado pessoal; créditos e método em `CREDITS.md`; `loading="lazy"` nas galerias dos detalhes e prioridade nas duas imagens dos destaques da lista. |
| LAB-RNF-05 | Movimento | `prefers-reduced-motion`: o replay não anda sozinho (só por passos) e nenhuma transição é aplicada. Sem animação de entrada. |
| LAB-RNF-06 | Sem JavaScript | O texto, a tabela de cada gráfico, a lista de lances da partida inicial, o terminal, o diagrama e as capturas ficam no HTML do servidor; as demonstrações mostram um aviso de que precisam de JavaScript. |
| LAB-RNF-07 | Manutenibilidade | Dados em `src/config/` (`doodleMindData.ts`, `invencibleData.ts`), gerados a partir dos repositórios com a origem no cabeçalho; textos em `common.json`; a inferência em `src/lib/doodlemind/`. Adicionar um experimento não exige alterar `ExperimentsSection` além da largura na grade. |
| LAB-RNF-08 | Segurança e privacidade | Nenhum dado do usuário sai do navegador: o desenho não é enviado nem guardado. Nenhuma credencial, caminho local ou arquivo de `vendor/`. |
| LAB-RNF-09 | SEO | Título e descrição únicos por página e idioma, páginas no sitemap, sem `noindex` em produção (SPEC-013). |

## 6. Interface e experiência

### 6.1. Lista (`/ai-lab`)

- **Grade de 12 colunas (a partir de 1024 px):** os dois destaques ocupam 6 colunas cada, lado a lado, com a captura em 16:10 no topo; seguem seis itens de 4 colunas (duas linhas de três) e quatro itens de 6 colunas (duas linhas de dois). Entre 768 e 1023 px (2 colunas) os destaques ocupam a largura toda; abaixo, uma coluna.
- Filtros: "All" 12, "Experiments" 4, "Research" 7, "Projects" 1.
- O destaque usa o rótulo "Featured experiment" e a imagem tem texto alternativo próprio; o link continua sendo só o nome.

### 6.2. Detalhe (`/ai-lab/[slug]`)

Cabeçalho (nome, fatos, repositório), depois um bloco **"Try it" / "Experimente"** em largura total (a demonstração principal), e então as seis seções no padrão editorial:

| Seção | DoodleMind | Invencible AI |
|---|---|---|
| Experimente (largura total) | Laboratório: lousa + palpite + 28 × 28 + mapas | Replay de partidas |
| Abordagem | diagrama do pipeline, capturas do app, explorador de desenho incompleto | diagrama do laço de treino, captura do app e da rede |
| Resultados | curvas, matriz de confusão e acerto por completude, terminal | curvas de treino, placar contra os bots, terminal |

### 6.3. Estados

| Situação | Comportamento |
|---|---|
| Pesos ainda carregando | A lousa já desenha; o palpite mostra "Carregando o modelo…" |
| Falha ao buscar os pesos | Mensagem com texto e botão "Tentar de novo"; a lousa continua desenhando |
| Pouca tinta (extensão < 36 ou comprimento < 60) | "Desenhe um pouco mais"; probabilidades uniformes |
| Confiança abaixo de 0,60 | "Ainda não sei…" (como no app) |
| Replay no fim | O botão "Reproduzir" volta ao início; "próximo" desabilitado |
| Sem JavaScript | Aviso; o restante da página legível |

## 7. Conteúdo e dados

### 7.1. Fontes

| Experimento | Repositório (público, conferido em 2026-12-08) | Commit | Arquivos lidos |
|---|---|---|---|
| DoodleMind | `brunolucildo/doodle-mind` | `1d54154` | README, ENTREGA, AGENTS, docs/ARCHITECTURE, `src/core`, `src/ml`, `src/data`, `src/app`, `models/doodlemind.json`, `evidence/*` |
| Invencible AI | `brunolucildo/invencible-ai` | `44fb162` | README, ENTREGA, AGENTS, docs (SPEC, POSTMORTEM, ITERACOES), `src/`, `evidence/*` |

### 7.2. Regras de honestidade

**DoodleMind** — 51.683 parâmetros; 13.500 desenhos de treino, 1.800 de validação, 1.800 de teste e 1.200 de teste difícil, **todos sintéticos** (gerador do repositório); melhor época 11 de 18 (menor perda de validação); acerto de 1.618 de 1.800 (validação), 1.623 de 1.800 (teste) e 838 de 1.200 (teste difícil); no teste, de 208 de 310 desenhos com até 30 % do contorno a 630 de 639 com 90 % ou mais. O texto declara: dados sintéticos, só três classes (qualquer rabisco recebe palpite), a validação com mão real foi feita pelo Bruno sem métrica registrada, o acerto da versão anterior (mais alto) vinha de um teste mais fácil.

**Invencible AI** — seis redes de 374.657 pesos (781 entradas → 128 → 64 → 4.096 lances e 1 valor), treinadas **no navegador** com a retropropagação escrita à mão, contra um professor (busca alfa-beta com avaliação clássica). Rodada de 240 s sem interface: 102 gerações, 154.290 passos, 2.754 partidas, 58.626 posições rotuladas. Acerto de política do melhor: de 72 a 94 de 192 posições de validação nas primeiras e nas últimas gerações (os valores exatos vêm de `metrics.csv`); o rating do melhor chegou ao pico de 793 (geração 28) e terminou em 604, porque o bot de referência subiu de nível. Placar: a rede pura venceu o bot aleatório em 8 de 10 partidas e **perdeu as 10 contra cada bot de busca**; com a busca de profundidade 4 venceu os bots de busca de 1 a 3 níveis na maioria e perdeu 5 de 10 para o de nível 4. O texto **não** diz que a IA é invencível (o README e o postmortem dizem o contrário), diz que a força vem da busca e que o treino melhorou a imitação do professor e a perda de valor.

### 7.3. Textos

Em `aiLab.experiments.doodleMind` e `aiLab.experiments.invencibleAi` (nome, `metaTitle`, resumo e seis campos) e nos blocos `aiLab.labs` (rótulos das demonstrações), `aiLab.evidence` (legendas e omissões novas) e `aiLab.diagrams` (passos dos dois diagramas), em `en` e `pt-BR`.

### 7.4. Imagens (`public/images/ai-lab/`)

| Arquivo | Origem |
|---|---|
| `doodle-mind-app.jpg` | Captura do app com um triângulo desenhado pela lousa |
| `doodle-mind-partial.jpg` | Captura com um círculo ainda incompleto e a linha do tempo do palpite |
| `doodle-mind-model.jpg` | Painel "Modelo & treinamento" do app |
| `invencible-board.jpg` | Tabuleiro e painel de treino do app, durante o treino |
| `invencible-network.jpg` | Grafo da rede do melhor jogador |
| `invencible-evolution.jpg` | Gráficos de evolução do app |

As capturas são do próprio Bruno (apps em `localhost`, Chromium 1255 sem interface, 1440 px, mouse), sem webcam nem dado pessoal.

## 8. Critérios de aceitação

| ID | Critério |
|---|---|
| LAB-CA-01 | A lista tem 12 cards; os dois primeiros são destaques com imagem; os filtros mostram 12, 4, 7 e 1; `EXP / 001` a `EXP / 012` na ordem. |
| LAB-CA-02 | As quatro páginas novas respondem 200 e entram no sitemap; o total de páginas públicas passa de 40 para 44. |
| LAB-CA-03 | Desenhar um círculo, um quadrado e um triângulo na lousa produz o palpite correto, com a mesma probabilidade do repositório. |
| LAB-CA-04 | O replay reproduz as 24 partidas, termina cada uma na posição de xeque-mate e a lista de lances bate com o PGN. |
| LAB-CA-05 | Nenhuma página nova contém `%` no texto, nem as expressões proibidas (AIL-RF-12). |
| LAB-CA-06 | Sem rolagem horizontal em nenhuma largura e idioma; sem violação de axe; só o destaque usa prioridade de carga. |
| LAB-CA-07 | Todas as imagens têm até 300 KB, sem EXIF, com `width` e `height`, e estão em `CREDITS.md`. |

## 9. Dependências

SPEC-006, SPEC-012 (lista), SPEC-016 (terminal, diagramas e tabelas), SPEC-011 (créditos de imagens), SPEC-013 (SEO). Nenhuma dependência de runtime nova.

## 10. Riscos

| Risco | Mitigação |
|---|---|
| Inferência divergir do repositório | Port fiel e teste de equivalência com valores de referência (LAB-RF-05). |
| Leitor entender "Invencible" como promessa | O nome vem do repositório; a abertura e as Limitações dizem, na primeira frase, que a rede sozinha perde para busca simples. |
| Lousa atrapalhar a rolagem no celular | `touch-action: none` só dentro da lousa e botão Limpar fora dela. |
| Peso das páginas | Demonstrações carregadas sob demanda; imagens em JPEG; dados em 34 KB e 23 KB. |

## 11. Perguntas abertas

| ID | Pergunta |
|---|---|
| Q1 | Os textos de `en` e `pt-BR` são rascunhos escritos a partir dos repositórios: o Bruno aprova o tom e a seção "O que aprendi" (síntese a partir das limitações dos README)? |
| Q2 | O estado "Concluded" vale para o Invencible, cujo próprio README lista o treino como infinito e a validação humana "sem o nome na assinatura"? |

## 12. Premissas

- Os dois repositórios continuam públicos e nos commits citados.
- O Bruno é o autor dos apps e das capturas.

## 13. Decisões registradas

| Data | Decisão |
|---|---|
| 2026-12-08 | Interatividade real no site, com as três exceções da seção 2.1. |
| 2026-12-08 | Dois destaques no topo, ambos "Experiments". |
| 2026-12-08 | Numeração `EXP` continua pela posição na lista (SPEC-012): os existentes avançam duas posições. |
| 2026-12-08 | Sem hand tracking, sem jogo contra a IA e sem vídeo (seção 3.2). |

## 14. Implementação e verificação

Implementada em 2026-12-08 na branch `feat/ai-lab-evidencias`, a pedido do Bruno. **Os textos foram escritos por mim a partir dos dois repositórios e aprovados pelo Bruno em 2026-12-08** (Q1 e Q2).

### 14.1. O que foi feito

- **Lista**: doze cards; `doodle-mind` (`EXP / 001`) e `invencible-ai` (`EXP / 002`) são os únicos destaques, com a captura do app; o `rag-grounding` voltou a ser card normal; os filtros mostram 12, 4, 7 e 1 item.
- **Detalhe**: seção "Experimente" logo depois do cabeçalho, com a demonstração, e as demais evidências (galeria de capturas, terminal com a saída gravada, diagrama, gráficos) nas seções Abordagem e Resultados.
- **DoodleMind**: lousa que roda a ShapeNet com os pesos reais (`public/models/doodlemind-shapenet.json`, 275 KB, buscado uma vez e só quando a demonstração entra na janela, com nova tentativa se falhar), explorador de desenho incompleto, mapas de ativação, curvas de treino, matriz de confusão e acerto por completude.
- **Invencible AI**: replay das 24 partidas gravadas (as duas primeiras de cada combinação, todas terminam em xeque-mate, 1.509 meios-lances validados com o motor do repositório), curvas das 102 gerações e placar.
- **Imagens**: seis JPEG em `public/images/ai-lab/` (de 21 KB a 168 KB), com créditos e método em `public/images/CREDITS.md`.

### 14.2. Decisões técnicas

- A inferência é um port de `ShapeNet` e do pré-processamento do app em `src/lib/doodlemind/`; o teste compara com as probabilidades de referência da rede original e confere hash e número de parâmetros dos pesos.
- Os componentes das demonstrações são client components isolados em `src/components/ai-lab/labs/`. Só os namespaces de navegação vão ao navegador, então o servidor (`LabFigure`) entrega os rótulos de cada demonstração (`aiLab.labs.<chave>`) como props.
- Gráficos desenhados em SVG, sem biblioteca; cada um tem a tabela equivalente em `details`. As regiões roláveis (matriz, placar) são `section` focáveis com rótulo, por causa do axe.
- Os botões nas extremidades do replay e da lousa usam `aria-disabled` e não `disabled`, para não perder o foco do teclado.
- `public/models` ficou fora do Biome (JSON minificado gerado).
- Os resumos têm até 160 caracteres e os `metaTitle`, até 36, para caber nos limites de SEO com o sufixo do site.
- Os textos em pt-BR da lista evitam a palavra "força": o teste de mistura de idiomas procura a palavra funcional "for" e a regex sem Unicode a acusa dentro de "força". Foi a única mudança de redação feita por causa de um teste.

### 14.3. Divergências e limites

- **Sem partida contra a rede.** O repositório do Invencible não guarda a rede treinada, então a página só tem o replay das partidas gravadas (a seção 3.2 já deixava o jogo contra a IA de fora).
- **As capturas mostram `%` e a interface em português**, porque são imagens dos apps; as legendas dizem isso (LAB-RF-12). As capturas do Invencible vêm de uma execução separada e mais curta (geração 20), não da rodada de 240 s cujos números a página publica; `CREDITS.md` registra isso.
- Os dois destaques são "Experiments" e "Concluded" por decisão desta SPEC; o Q2 (estado "Concluded" para o Invencible) continua aberto.

### 14.4. Verificação

- `npx tsc --noEmit` e `npx biome check e2e src`: sem erros (rodados depois da última alteração de código; a de texto veio depois e foi coberta pela suíte).
- Playwright em Chromium contra `next build` + `next start`, com a suíte inteira: **1279 testes passaram** (2,5 min). A primeira rodada completa com os testes novos teve 10 falhas, todas corrigidas: listas de chaves do `ai-lab-evidence.spec.ts` e de exceções do `i18n.spec.ts`, contagem de imagens, tolerância de arredondamento do acerto por geração, espera do carregamento das imagens lazy, medida da lousa depois de mudanças de layout, "Play" igual nos dois idiomas e "força" no pt-BR.
- Rodado só em Chromium. Firefox e WebKit **não** foram rodados nesta SPEC. O Chromium usado é o 1255, já instalado, apontado por uma configuração local temporária (removida ao final).
- Conferência no navegador do app: lista, os dois detalhes nos dois idiomas, triângulo e quadrado desenhados com o mouse e reconhecidos, replay passo a passo e por setas, 360, 768 e 1920 px sem rolagem horizontal.
- Não verificado: toque real em celular (só o emulador de tamanho), leitor de tela, Lighthouse e o site publicado.

### 14.5. Arquivos

Novos: `src/lib/doodlemind/`, `src/lib/invencible/`, `src/components/ai-lab/labs/`, `src/components/ai-lab/evidence/LabFigure.tsx` e `ExperimentGallery.tsx`, `src/config/doodleMindData.ts`, `src/config/invencibleData.ts`, `public/models/doodlemind-shapenet.json`, `public/images/ai-lab/` (6 imagens), `e2e/ai-lab-labs.spec.ts`.

Alterados: `src/config/aiLab.ts`, `aiLabEvidence.ts`, `aiLabEvidenceLines.ts`, `aiLabDiagrams.ts`, `src/components/ai-lab/` (`ExperimentDetail`, `ExperimentTile`, `ExperimentsSection`, `evidence/EvidenceFigures`), `src/content/{en,pt-BR}/common.json`, `biome.json`, `public/images/CREDITS.md`, `README.md`, `.docs/QA.md`, `.docs/SEO.md`, `.specs/006-ai-lab.md`, `.specs/FEATURES.md` e os testes `ai-lab`, `ai-lab-neural`, `ai-lab-evidence`, `a11y`, `seo`, `assets` e `i18n`.
