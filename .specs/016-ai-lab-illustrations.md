# SPEC-016 — AI Lab: terminal simulado, artefatos reais e diagramas

## 1. Identificação

| Campo | Valor |
|---|---|
| Nome | AI Lab: terminal simulado, artefatos reais e diagramas |
| Identificador | SPEC-016 |
| Slug | `016-ai-lab-illustrations` |
| Versão | 0.6.0 |
| Status | In Review (2026-12-01): implementada e verificada (seção 15); a revisão visual do Bruno e o commit aguardam. Todas as perguntas abertas foram respondidas e os textos estão aprovados. |
| Data | 2026-12-01 |
| Origem | Pedido do Bruno em 2026-12-01 ("ilustrar as experiências do AI Lab de alguma forma, aceito sugestões") e escolha das alternativas **B (artefatos reais)** e **E (terminal)** na mesma data, com o terminal "de forma simulada, sem rodar o código real". |

Prioridades usadas: **Must** (obrigatório), **Should** (desejável; pode ser adiada sem bloquear a entrega), **Could** (opcional).

> **v0.2.0 (2026-12-01):** a v0.1.0 propunha diagramas do método (alternativa A). O Bruno escolheu B e E. Os diagramas saíram do conceito, com os rótulos guardados no Anexo A.
>
> **v0.3.0 (2026-12-01):** o Bruno pediu os diagramas para os experimentos sem material real. Eles voltam como requisitos (ILU-RF-18 a ILU-RF-22) para `analyst-personas`, `approach-and-model-choice` e `prompt-test-framework`, com os rótulos do Anexo A (Q6 resolvida).

## 2. Contexto

O AI Lab tem nove itens (SPEC-006 v0.6.0): oito experimentos com página de detalhe e o card do Rondo, que leva ao projeto em Projects. A lista é um ambiente imersivo (SPEC-012), mas **os detalhes são só texto**: seis seções (Objetivo, Problema, Abordagem, Resultados, Limitações e Aprendizados). A SPEC-012 decidiu que os detalhes só ganhariam o identificador `EXP / 00X` (Q4); esta SPEC revisita essa decisão a pedido do Bruno.

**Objetivo:** mostrar, em cada experimento que tem material, **o que o programa realmente produziu**: um terminal que reproduz a saída (gravada, documentada ou reconstruída a partir de resultados salvos, sempre rotulada) e artefatos reais (pesos aprendidos, contagens), sem inventar, sem decorar e sem insinuar resultados que o texto não sustenta.

**"Simulado" quer dizer "reproduzido", não "inventado".** O terminal não executa nada no navegador e não chama modelo nenhum: ele reproduz, com um efeito de digitação curto, linhas que já existem em um log, no README ou nos resultados salvos do repositório. O que a página mostra continua tendo fonte verificável (ILU-RF-03).

### 2.1. Alternativas consideradas (decisão do Bruno)

| | Alternativa | Decisão |
|---|---|---|
| A | Diagrama do método por experimento | **Escolhida só para os experimentos sem material real** (Q6, 2026-12-01); rótulos no Anexo A. |
| **B** | **Artefatos reais** (filtros aprendidos, contagens em tabela) | **Escolhida**, sem gráficos de desempenho (curvas e barras ficam de fora). |
| C | Replay animado do método | Fora (a animação fica restrita ao terminal). |
| D | Arte abstrata | Descartada. |
| **E** | **Terminal simulado** | **Escolhida**, como reprodução de saída com fonte (ILU-RF-03), não como decoração. |

### 2.2. Conflitos com decisões anteriores e como esta SPEC os trata

| Origem | Texto anterior | Tratamento |
|---|---|---|
| `CLAUDE.md` (6) | Evitar "glitch e elementos de terminal decorativos". | O terminal aqui **não é decorativo**: toda linha vem de uma fonte registrada, o bloco diz o que é e de onde vem, e não há botões de janela, cursor piscando infinito nem efeito de glitch. A decisão explícita do Bruno prevalece (`CLAUDE.md`, 2, item 1), mantida a ressalva. |
| SPEC-006 AIL-RF-12 e AIL-CA-06 | Nenhum `%` em páginas do AI Lab; resultados só como contagens "X de Y". | Os logs imprimem percentuais (`acc=97.7%`). O padrão é **converter para contagem** (97.7% de 44 vale 43/44) com aviso visível; a alternativa é uma exceção ao teste (Q3). |
| SPEC-006 (3.2 e 6.1) | Sem gráficos de desempenho; "os números não viram gráfico". | Entram tabelas de contagens e a visualização dos pesos; **curvas, barras e matrizes coloridas ficam de fora** (Q7). |
| SPEC-006 AIL-RNF-03 | Sem imagem raster no AI Lab. | Artefatos em HTML e SVG gerados no build; sem imagem raster. |
| SPEC-006 AIL-RF-15 | Sem mistura de idiomas. | Saída de programa é citação: fica no idioma do programa (português no repositório do Football, inglês na CNN) e a legenda diz isso (ILU-RF-12). |
| SPEC-012 (3.2 e Q4) | Detalhes sem a atmosfera da lista. | O terminal e os artefatos são elementos editoriais do detalhe, sem rede neural nem parallax. |
| SPEC-006 AIL-RNF-04 | Movimento só em `transform` e `opacity`, nunca em interferência com o scroll. | O replay só muda `opacity` das linhas; não toca o scroll. |

## 3. Escopo

### 3.1. Dentro do escopo

1. Um **terminal de reprodução** (alternativa E) nos experimentos com saída documentável (seção 7.1): `rag-grounding`, `cnn-from-scratch` e, sob condição, `output-validation` e `score-consistency`.
2. **Artefatos reais** (alternativa B): os quatro filtros aprendidos da CNN (SVG gerado a partir dos pesos do modelo salvo) e duas tabelas de contagens já aprovadas (calibração do verificador e comparação do adaptador LoRA desligado e ligado).
3. Um componente de terminal com reprodução curta, controlável e com o texto completo no HTML, mais as figuras de artefato, todos alimentados por dados em `src/config/` (ILU-RF-16).
4. Textos novos (rótulos, avisos, legendas), em inglês e português, em `aiLab.evidence`, para aprovação (seção 7).
5. Um **diagrama estático do método** (Anexo A) nos experimentos sem material real: `analyst-personas`, `approach-and-model-choice` e `prompt-test-framework`.
6. Testes de estrutura, de conteúdo (fidelidade e `%`), de movimento, de responsividade e de acessibilidade.

### 3.2. Fora do escopo

- Executar código real, chamar modelos, fazer chamadas de rede ou aceitar entrada do leitor no terminal. O terminal não é interativo.
- Gráficos de desempenho: curvas de perda, barras, linhas e matrizes coloridas por magnitude (Q7).
- Terminal ou artefato real nos experimentos sem material verificável (`analyst-personas`, `approach-and-model-choice`, `prompt-test-framework`): eles recebem o diagrama do Anexo A.
- Fotos de teste, mapas de ativação de uma foto e qualquer imagem com licença a creditar (Q9).
- Imagens raster, capturas de tela, arte gerada e diagramas além dos do Anexo A.
- Novos experimentos, novos textos de experimento, mudança em resultados, limitações ou aprendizados já aprovados.
- Redesenho do cabeçalho do detalhe, da lista, do Hero, do Research Log e do encerramento.
- Ilustração do Rondo no AI Lab (o card leva a Projects, onde ele tem seis telas).
- Dependência nova, biblioteca de terminal (xterm.js e similares) e qualquer JavaScript além do componente de reprodução.

## 4. Requisitos funcionais

| ID | Prioridade | Requisito |
|---|---|---|
| ILU-RF-01 | Must | Os experimentos da seção 7.1 mostram as figuras listadas lá (terminal, artefato ou diagrama), nos dois idiomas. Nenhum detalhe fica sem figura. |
| ILU-RF-02 | Must | Cada figura fica na seção indicada em 7.1 (Abordagem ou Resultados), logo depois do parágrafo. Nenhuma figura cria nível de título: a legenda é um `figcaption`, e cada detalhe segue com um `h1` e seis `h2`. |
| ILU-RF-03 | Must | **Fidelidade.** Toda linha do terminal e todo número de artefato têm fonte registrada (arquivo, trecho e data de conferência) na seção 15. As linhas são de um de três tipos, e a figura mostra o tipo: **gravada** (trecho literal de um log do repositório), **documentada** (trecho literal de um exemplo do README) ou **reconstruída** (linhas impressas pelo próprio código, com valores de um arquivo de resultados salvo, aprovada pelo Bruno em 2026-12-01, Q4). Nada é escrito à mão, nenhum valor é arredondado ou ajustado, e a única transformação permitida é a de ILU-RF-09. |
| ILU-RF-04 | Must | Cada terminal mostra: o tipo ("Recorded output", "Example documented in the repository" ou "Reconstructed from saved results"), o aviso "Replayed here. Nothing runs in your browser.", a fonte (nome do arquivo e, quando público, link para ele no GitHub, em nova aba, com `rel="noopener noreferrer"` e indicação acessível) e a legenda com o que foi omitido ou transformado. |
| ILU-RF-05 | Must | O terminal reproduz, nunca executa: sem execução de código, sem chamada de rede, sem chamada de modelo e sem campo de entrada. O comando mostrado é o comando real do repositório, e sua saída vem da fonte. |
| ILU-RF-06 | Must | O texto completo do terminal está no HTML do servidor, em um `<pre><code>` selecionável e copiável, visível sem JavaScript e com movimento reduzido. A reprodução é um aprimoramento: sem JavaScript, o bloco aparece completo e estático. |
| ILU-RF-07 | Must | **Reprodução.** Com JavaScript e sem `prefers-reduced-motion`, quando o bloco entra pelo menos 50% na janela, o terminal reproduz uma vez: o comando é "digitado" e as linhas de saída aparecem em sequência, em no máximo 5 segundos no total. Não repete sozinho e não faz laço. Ao terminar, o botão "Replay" aparece; durante a reprodução, o botão "Skip" completa o bloco na hora. Só `opacity` das linhas muda; a área do bloco é reservada desde o início (sem deslocamento de layout). |
| ILU-RF-08 | Must | Com `prefers-reduced-motion: reduce`, o bloco aparece completo e estático e não há botões de reprodução. Nenhuma reprodução acontece sem o leitor chegar ao bloco. |
| ILU-RF-09 | Must | **Sem percentuais.** Nenhum `%` aparece na página. Quando a fonte imprime um percentual (de acerto ou de outra taxa), a linha mostra a contagem equivalente (por exemplo `acc=43/44`) **somente** se `round(p × N)` reproduz o percentual impresso com uma casa decimal; caso contrário a linha é omitida. A legenda diz que o original imprime percentuais. O padrão pode mudar para a exceção de Q3. |
| ILU-RF-10 | Must | **Omissões marcadas.** O que não aparece (trechos longos, épocas intermediárias, respostas do modelo, probabilidades) é substituído por uma linha de omissão explícita, nunca por uma linha que pareça saída. A omissão nunca esconde um aviso, um erro ou uma linha de falha que a fonte traga dentro do trecho mostrado. |
| ILU-RF-11 | Must | **Privacidade.** Nenhum terminal mostra nome de atleta, trecho de relatório, resposta de modelo baseada em relatório, chave de API, caminho local do Bruno, conteúdo de `.env` ou dado pessoal. O comando pode citar o arquivo de variáveis (`--env-file=.env.local`) como está no README, sem conteúdo. |
| ILU-RF-12 | Must | Todo texto do site em torno das figuras (rótulos, avisos, legendas, cabeçalhos de tabela) vem de `aiLab.evidence` nos dois idiomas, sem condicionais de idioma nos componentes. A **saída do programa** é citação e fica no idioma do programa; o teste de mistura de idiomas ignora só o interior de `[data-terminal-output]`, e a legenda diz o idioma da saída. Sem as expressões proibidas do `CLAUDE.md` (seção 7). |
| ILU-RF-13 | Must | **Filtros aprendidos da CNN.** A figura de `cnn-from-scratch` mostra os 4 filtros 3 × 3 × 3 da primeira camada convolucional do modelo salvo, cada um como uma grade de 3 × 3 quadrados coloridos pelos três pesos (R, G, B) do ponto, com a escala de cor normalizada por filtro. É SVG gerado a partir de valores guardados em `src/config/`, com o commit de origem registrado. Tem `role="img"` com texto alternativo e legenda que diz que as cores são escaladas por filtro. Não mostra desempenho. |
| ILU-RF-14 | Must | **Tabelas de contagens**, como `table` real, com `caption`, `th scope`, só contagens "X de Y", sem barras, sem cor que codifique magnitude e sem `%`: (a) em `output-validation`, a calibração do verificador (41 de 45 afirmações sem suporte rejeitadas e 4 aceitas; 42 de 45 com suporte aceitas e 3 bloqueadas); (b) em `lora-fine-tuning`, as contagens do adaptador desligado e ligado nas mesmas 75 avaliações, com o aviso de que são os dados de treino. Os números são os do texto já aprovado. |
| ILU-RF-15 | Must | O restante do detalhe não muda: cabeçalho, seis `h2`, textos, navegação para o experimento anterior e o seguinte, links de origem e repositório, metadados, sitemap e `EXP / 00X`. |
| ILU-RF-16 | Should | As figuras são dados, não componentes: `src/config/aiLabEvidence.ts` descreve, por experimento, o terminal (comando, linhas com tipo e fonte, omissões) e os artefatos; e os diagramas (passos, ordem, ramos e layout); um componente de terminal, um de tabela, um de filtros e um de diagrama os desenham. Experimento novo com material do mesmo tipo não exige componente novo. |
| ILU-RF-17 | Should | Cada figura tem legenda de uma frase que diz o que ela mostra e o que foi omitido ou transformado. |
| ILU-RF-18 | Must | `analyst-personas` (layout `flow`), `approach-and-model-choice` (`stack`) e `prompt-test-framework` (`cycle`) mostram, dentro da seção Abordagem e depois do parágrafo, um diagrama do método em um `figure[data-experiment-diagram="<key>"]` com `figcaption`, com os passos do Anexo A. O diagrama A.4 (`fan`) de `score-consistency` fica de reserva, caso o terminal reconstruído deixe de ser aceito. O diagrama não cria nível de título. |
| ILU-RF-19 | Must | **Equivalente textual.** O diagrama é uma lista ordenada (`ol`) com os passos em texto real, visível na própria ilustração e na ordem de leitura do Anexo A. Setas e conectores são `aria-hidden`. Sem CSS, ou lido por leitor de tela, o diagrama é a lista; nada depende só da cor, da forma ou da posição. Ramos, entradas laterais e o retorno do ciclo são texto na lista (por exemplo, "Repeat whenever..."), sem novos títulos. |
| ILU-RF-20 | Must | **Fidelidade e honestidade.** Todo passo, nome e número está no texto aprovado do experimento (SPEC-006, 7.3 e 7.7); nenhuma afirmação nova, nenhuma tecnologia fora de Technologies, nenhum `%`, nenhuma nota, nenhum ranking ou destaque entre modelos e nenhum resultado. Os únicos números permitidos são parâmetros do método do texto aprovado (dez critérios, quatro abordagens, três modelos, dez casos, três execuções, oito critérios). |
| ILU-RF-21 | Must | O diagrama é estático (sem animação, transição ou hover), renderizado no servidor, sem imagem raster, sem Client Component e sem JavaScript. Responsivo: o fluxo corre na horizontal a partir de 768 px e na vertical abaixo disso; texto nunca menor que `text-small` e sem truncar; sem rolagem horizontal em 360, 390, 768, 1024, 1366, 1440 e 1920 px. |
| ILU-RF-22 | Must | Cores e traço seguem os tokens do site: contorno e texto neutros nos passos; roxo (`--color-neural-purple`) nas ligações; verde-limão só onde há função (checagens e decisões, como "Input check", "Output check", "Output validation" e "Validate"), sempre com texto ou símbolo ao lado; sem gradiente, brilho ou sombra. Os rótulos vêm de `aiLab.diagrams.<key>` nos dois idiomas, sem condicionais de idioma nos componentes. |

## 5. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| ILU-RNF-01 | Acessibilidade | WCAG 2.2 AA: contraste de 4,5:1 para o texto do terminal e de tabela e de 3:1 para contornos; zero violações no axe-core nos detalhes com figura, a 1440 px e 390 px, nos dois idiomas. As linhas ainda não reveladas continuam na árvore de acessibilidade (só `opacity`), de modo que o leitor de tela lê o bloco inteiro e não há `aria-live`. Os botões Skip e Replay são alcançáveis por teclado, com nome acessível, contorno de foco e alvo de 44 px. |
| ILU-RNF-02 | Desempenho | Sem dependência. JavaScript novo só para a reprodução do terminal: no máximo 3 KB comprimidos, carregado só nas páginas com terminal, sem bloquear o LCP. Tabelas, filtros e diagramas são HTML e SVG de servidor. Nenhum deslocamento de layout (área reservada). HTML acrescentado por página até 15 KB sem compressão. |
| ILU-RNF-03 | Movimento | Reprodução única, de até 5 segundos, só de `opacity`, sem laço, com Skip e movimento reduzido respeitado (WCAG 2.2.2 e 2.3.3). Nada anima fora do terminal. |
| ILU-RNF-04 | Responsividade | Sem rolagem horizontal da página em 360, 390, 768, 1024, 1366, 1440 e 1920 px. Linhas longas do terminal rolam na horizontal dentro do próprio bloco (que é focável para a rolagem por teclado) ou quebram, sem estourar a página. Tabelas cabem na coluna. |
| ILU-RNF-05 | Identidade | Dark Premium com os tokens do site: superfície e fonte mono do design system, `$` do prompt em verde-limão, avisos e omissões em `muted`, ligações em roxo só onde houver; sem janela de aplicativo desenhada, sem cursor piscando em laço, sem efeito de glitch ou scanlines. |
| ILU-RNF-06 | Honestidade | Vale AIL-RF-07, AIL-RF-08, AIL-RF-18 e AIL-RF-21: nada sugere resultado, desempenho ou generalização que o texto não afirme (a tabela do LoRA diz que são dados de treino; o log da CNN mostra o overfitting que o texto relata). |
| ILU-RNF-07 | SEO | Os textos do terminal e das tabelas estão no HTML do servidor. Metadados dos detalhes não mudam. |
| ILU-RNF-08 | Manutenibilidade | Dados em `src/config/`, textos em `common.json`, componentes pequenos e paridade de chaves entre `en` e `pt-BR`. |
| ILU-RNF-09 | Qualidade | `pnpm check`, `pnpm typecheck`, `pnpm build` e `pnpm test:e2e` sem erros; `package.json` não muda. |

## 6. Interface e experiência

### 6.1. Composição

**Terminal:** um bloco na coluna larga da seção, com uma barra superior de uma linha (tipo da saída à esquerda, botão Skip ou Replay à direita), o corpo em fonte mono (comando com `$` em verde-limão, saída em cor de texto, omissões em `muted`) e, abaixo, a fonte e o aviso. Fundo na superfície do design system, contorno fino, sem cantos de janela. Linhas longas rolam dentro do bloco.

**Filtros da CNN:** quatro grades 3 × 3 lado a lado (duas por linha abaixo de 768 px), cada uma com o rótulo "Filter 1" a "Filter 4" e a legenda abaixo.

**Tabelas de contagens:** tabelas simples de texto em coluna, bordas finas, números alinhados, sem cor de realce além do foco.

**Diagramas (Anexo A):** ocupam a largura da coluna larga da seção Abordagem. Cada passo é uma caixa de contorno fino com o texto dentro; as ligações são linhas roxas finas com seta, `aria-hidden`. A legenda (`figcaption`) fica abaixo, em `text-small` e cor `muted`. Abaixo de 768 px, o fluxo é vertical. Layouts: `flow` (sequência com entradas laterais), `stack` (comparações seguidas de camadas), `cycle` (seis passos com a volta ao início) e `fan` (um passo se abre em três e se fecha em um).

### 6.2. Estados

| Situação | Comportamento |
|---|---|
| Sem JavaScript | Bloco completo e estático; sem botões. |
| `prefers-reduced-motion` | Bloco completo e estático; sem botões. |
| Bloco fora da janela | Nenhuma reprodução; ela começa quando 50% do bloco aparece. |
| Reprodução em andamento | Botão "Skip"; ao acionar, o bloco completa na hora. |
| Reprodução concluída | Botão "Replay"; ao acionar, reproduz de novo (também com o efeito, no máximo 5 s). |
| Sair e voltar à página | O bloco volta ao estado inicial e reproduz de novo ao entrar na janela. |
| Texto longo em pt-BR | As legendas quebram em linhas; o terminal não é traduzido. |
| Leitor de tela | Lê o tipo, o aviso, o bloco inteiro e a fonte, na ordem; os botões têm nome. Nos diagramas, lê a legenda e a lista de passos, ignorando as setas. |
| Diagramas em pt-BR | As caixas crescem com o texto mais longo, sem truncar; sem JavaScript e sem movimento reduzido, o aspecto é o mesmo. |
| Cópia | O leitor seleciona e copia o texto do terminal sem as marcas visuais (prompt incluído). |

### 6.3. Posição por experimento

Resultado de 7.1: Abordagem para o relatório de fundamentação, a calibração do verificador e os diagramas (mostram como o método funciona ou é checado); Resultados para o log da CNN, as contagens do LoRA e os filtros (mostram o que saiu do treino).

## 7. Conteúdo e dados

**Os textos abaixo são rascunhos para aprovação (Q5).** Toda linha de saída vem das fontes citadas.

### 7.1. Cobertura por experimento

| Experimento | Terminal (tipo) | Artefato | Seção | Situação |
|---|---|---|---|---|
| `rag-grounding` | Relatório de fundamentação (documentada, README) | nenhum | Abordagem | Must |
| `output-validation` | Calibração do verificador (reconstruída, Q4 aprovada) | Tabela de contagens (a) | Abordagem | Tabela: Must; terminal: Should |
| `score-consistency` | Experimento de consistência, segunda execução (reconstruída, Q4 aprovada) | nenhum | Resultados | Should |
| `lora-fine-tuning` | nenhum (o experimento rodou em um notebook sem repositório público) | Tabela de contagens (b) | Resultados | Must |
| `cnn-from-scratch` | Log de treino (gravada, `logs/train-output.txt`) | Filtros aprendidos | Resultados | Must |
| `analyst-personas`, `approach-and-model-choice`, `prompt-test-framework` | nenhum | Diagrama do método (Anexo A) | Abordagem | Must (Q6) |

### 7.2. Terminal de `rag-grounding` (documentada)

Fonte: README do `football-stat-analytics-cli`, seção do relatório de fundamentação, conferida em 2026-12-01. O README apresenta o trecho como exemplo, não como execução gravada; por isso o tipo é "documentada".

```text
$ node --experimental-strip-types --env-file=.env.local src/index.ts
… (answer and excerpts omitted)
Verificação de fundamentação (lexical, não semântica): 1 de 2 afirmações com suporte nos trechos recuperados.
[!] Sem suporte lexical suficiente (0.25): "O atleta lidera a competição em finalizações certas."
[!] Números ausentes dos trechos recuperados: 20
```

A linha de omissão é texto do site (`pt-BR`: "… (resposta e trechos omitidos)"); as três linhas finais são literais.

### 7.3. Terminal de `cnn-from-scratch` (gravada)

Fonte: `logs/train-output.txt` do `neural-network` (repositório público), conferido em 2026-12-01 contra o README. Comando do README: `npx tsx cli/train.ts`. Linhas do log, com a conversão de ILU-RF-09 (acerto de treino sobre 210 fotos e de validação sobre 44; cada contagem reproduz o percentual impresso):

```text
$ npx tsx cli/train.ts
Epoch 1/50
  train loss=0.3236  acc=188/210
  val   loss=0.3483  acc=38/44
… (epochs 2 to 6 omitted)
Epoch 7/50
  train loss=0.0029  acc=210/210
  val   loss=0.0808  acc=43/44
Epoch 8/50
  train loss=0.0015  acc=210/210
  val   loss=0.1290  acc=43/44
Model has overfitted!
… (epochs 9 to 49 omitted; the warning appears 27 times in all)
Epoch 50/50
  train loss=0.0000  acc=210/210
  val   loss=0.1433  acc=43/44
Model has overfitted!
Test accuracy: 44/46
Training completed

Tempo total: 3m39.589s
```

Regras desta figura:

- A marca de omissão `… (epochs 9 to 49 omitted; the warning appears 27 times in all)` é a única que conta o que sumiu e nunca esconde uma linha de aviso sem dizer quantas há (ILU-RF-10); o número 27 vem do texto aprovado.
- As épocas 1, 7, 8 e 50 escolhidas mostram o que o texto relata: a perda de validação mínima na época 7 (0,0808), o primeiro aviso na época 8 e o fim em 0,1433, com o acerto de validação parado em 43/44.
- A legenda diz que o log original imprime percentuais e que "Test accuracy" conta as 46 fotos da mesma fonte das de treino (ressalva do texto aprovado).
- O texto aprovado diz que o aviso apareceu 27 vezes e o acerto de validação ficou em 43 de 44 em 47 das 50 épocas; a implementação confere cada número contra o log antes de publicar.
- A linha "Tempo total" aparece em português no log original (saída do programa, citada como está).

### 7.4. Terminais reconstruídos (Q4 aprovada)

`output-validation` (`npm run eval:judge`) e `score-consistency` (`npm run eval:consistency`) não têm saída gravada nos repositórios. Têm o código que imprime (`src/eval/judgeCalibration.ts` e `src/eval/consistencyExperiment.ts`) e os resultados salvos, e a figura reconstrói a saída **sem chamar modelo nem rodar o experimento**: usa o formato que o próprio programa imprime (a linha de abertura e a tabela do `console.table` do Node) preenchido com os valores literais do JSON salvo. A figura diz "Reconstructed from saved results" e a legenda explica como foi feita.

**Regras da reconstrução** (além de ILU-RF-03, ILU-RF-09 e ILU-RF-10):

- Cada valor é o do JSON, sem arredondar; as colunas, os nomes e a ordem são os do código; a tabela é gerada com o formatador `console.table` do Node, não desenhada à mão.
- Colunas de percentual viram contagem pela regra de ILU-RF-09. Foram conferidas em 2026-12-01: todas reproduzem o percentual impresso com uma casa decimal (por exemplo `41/45` é 91.1%).
- O caminho do arquivo mostrado é o do arquivo salvo no repositório. O programa imprime um nome com data e hora (`judge-calibration-2026-11-05-18-59-54.json`), e os arquivos foram renomeados ao serem guardados; a legenda diz isso.
- Linhas omitidas mantêm os índices originais da tabela (o leitor vê o salto) e a omissão diz quantas são e por quê.

**`output-validation`** (fonte: `judge-calibration-2026-11-05.json`; posição: Abordagem, junto da tabela de contagens):

```text
$ npm run eval:judge

Calibração do verificador: 30 afirmações rotuladas × 3 repetições — eval-results/judge-calibration-2026-11-05.json

┌─────────┬───────────┬────────────────┬───────────────┬───────────────┬──────────────────┬──────────────┬─────────────────┬─────────────────────┬──────────┐
│ (index) │ repeticao │ rejeitou_certo │ deixou_passar │ aceitou_certo │ bloqueou_correta │ indisponivel │ recall_rejeicao │ taxa_falsa_rejeicao │ acuracia │
├─────────┼───────────┼────────────────┼───────────────┼───────────────┼──────────────────┼──────────────┼─────────────────┼─────────────────────┼──────────┤
│ 0       │ 1         │ 14             │ 1             │ 14            │ 1                │ 0            │ '14/15'         │ '1/15'              │ '28/30'  │
│ 1       │ 2         │ 13             │ 2             │ 14            │ 1                │ 0            │ '13/15'         │ '1/15'              │ '27/30'  │
│ 2       │ 3         │ 14             │ 1             │ 14            │ 1                │ 0            │ '14/15'         │ '1/15'              │ '28/30'  │
│ 3       │ 'total'   │ 41             │ 4             │ 42            │ 3                │ 0            │ '41/45'         │ '3/45'              │ '83/90'  │
└─────────┴───────────┴────────────────┴───────────────┴───────────────┴──────────────────┴──────────────┴─────────────────┴─────────────────────┴──────────┘
Itens classificados errado (id: vezes): a14: 3, r3: 3, r4: 1
```

Os totais (41, 4, 42 e 3) coincidem com o texto aprovado e com a tabela de contagens de 7.6. Os ids `a14`, `r3` e `r4` são os do conjunto de calibração do repositório, sem o texto das afirmações.

**`score-consistency`** (fonte: `consistency-2026-11-05-run2.json`, segunda execução, que usa os mesmos quatro modos que o código atual; a primeira execução tem nomes de modo de uma versão anterior e não entra; posição: Resultados). Só aparecem as linhas com dispersão de notas maior que zero, com os índices originais; a omissão conta as 20 restantes, todas com dispersão 0:

```text
$ npm run eval:consistency

Experimento de consistência (8 execuções por caso e modo) — eval-results/consistency-2026-11-05-run2.json

┌─────────┬────────────────────────────┬─────────────────────────────────┬───────────┬─────────┬───────────────────┬─────────────────────────────┬──────────────────┐
│ (index) │ caso                       │ modo                            │ execucoes │ validas │ vetores_distintos │ parcela_do_vetor_mais_comum │ dispersao_maxima │
├─────────┼────────────────────────────┼─────────────────────────────────┼───────────┼─────────┼───────────────────┼─────────────────────────────┼──────────────────┤
│ 2       │ 'atleta-dados-completos'   │ 'consenso T=0.5 (mediana de 3)' │ 8         │ 8       │ 6                 │ '2/8'                       │ 8                │
│ 3       │ 'atleta-dados-completos'   │ 'consenso T=0.2 (mediana de 3)' │ 8         │ 8       │ 4                 │ '4/8'                       │ 8                │
│ 13      │ 'novo-zagueiro-sem-ataque' │ 'temperature 0, com seed'       │ 8         │ 8       │ 3                 │ '6/8'                       │ 8                │
│ 15      │ 'novo-zagueiro-sem-ataque' │ 'consenso T=0.2 (mediana de 3)' │ 8         │ 8       │ 3                 │ '6/8'                       │ 6                │
└─────────┴────────────────────────────┴─────────────────────────────────┴───────────┴─────────┴───────────────────┴─────────────────────────────┴──────────────────┘
… (20 rows with a score spread of 0 omitted)
```

Pontos de atenção:

- Os nomes de caso (`atleta-dados-completos`, `novo-zagueiro-sem-ataque`) são ids de casos do repositório, sem dado de atleta. Conferir na implementação que nenhum id contém nome de pessoa.
- A figura mostra o lado instável do resultado, que é o que o texto aprovado relata (nenhum modo estabilizou as notas; a mesma configuração foi de dispersão 1 a 8 entre duas execuções, no que as duas execuções juntas mostram). A legenda diz que as demais linhas, todas estáveis, foram omitidas, e a contagem delas aparece na própria linha de omissão (ILU-RF-10).
- O texto aprovado afirma "o modo com mediana foi o único em que todas as respostas foram válidas"; essa afirmação vem das duas execuções somadas (README) e **não** é demonstrada por esta tabela, que só traz as linhas instáveis da segunda execução. A legenda não a repete.
- O formato das tabelas depende da versão do Node (o `console.table` de versões anteriores desenha as aspas de outro modo). A implementação registra a versão usada na seção 15.

### 7.5. Filtros aprendidos da CNN (artefato)

| Campo | Valor |
|---|---|
| Fonte | `models/day-vs-night.json` do `neural-network`, parâmetros `conv1.conv.k[0..3]` (cada um com 3 × 3 × 3 = 27 pesos), 108 números |
| Estrutura | 4 filtros, cada um uma grade 3 × 3 de pontos com três pesos (canais R, G, B) |
| Cor | O peso de cada canal, normalizado entre o mínimo e o máximo do próprio filtro, vira a intensidade do canal; a escala é por filtro |
| Dados no site | Os 108 números e o commit de origem em `src/config/`, sem ler o JSON do modelo no runtime |
| Natureza | Ilustra o que os pesos são; não é evidência de que a rede aprendeu "dia" ou "noite" (o texto aprovado a descarta) |

### 7.6. Tabelas de contagens (artefato)

(a) `output-validation`, calibração do verificador (fonte: README do Football, 2026-12-01, e texto aprovado):

| | Rejected | Accepted |
|---|---|---|
| Unsupported statements (45) | 41 | 4 |
| Supported statements (45) | 3 | 42 |

Linhas e colunas rotuladas por texto: nas linhas sem suporte, "Rejected" é o acerto; nas com suporte, "Accepted" é o acerto. A legenda diz que são as 30 afirmações rotuladas pelo autor, em três repetições somadas, e que o juiz aceitou em todas as repetições uma afirmação falsa de dado ausente (limitação aprovada).

(b) `lora-fine-tuning`, contagens nas mesmas 75 avaliações do treino (fonte: texto aprovado da SPEC-006, 7.7):

| | Adapter off | Adapter on |
|---|---|---|
| Correct labels | 55 of 75 | 63 of 75 |
| Invalid answers | 13 of 75 | 1 of 75 |
| Negative reviews found | 14 of 25 | 22 of 25 |
| Positive reviews found | 23 of 25 | 25 of 25 |
| Neutral reviews found | 18 of 25 | 16 of 25 |
| Neutral reviews labelled positive | 5 of 25 | 9 of 25 |

A legenda abre dizendo que as avaliações são as mesmas do treino.

### 7.7. Textos de interface (para aprovação)

| Chave | `en` | `pt-BR` |
|---|---|---|
| `kind.recorded` | Recorded output | Saída gravada |
| `kind.documented` | Example documented in the repository | Exemplo documentado no repositório |
| `kind.reconstructed` | Reconstructed from saved results | Reconstruído a partir de resultados salvos |
| `notice` | Replayed here. Nothing runs in your browser. | Reproduzido aqui. Nada é executado no seu navegador. |
| `source` | Source | Fonte |
| `skip` | Skip | Pular |
| `replay` | Replay | Repetir |
| `rag.caption` | Example of the grounding report, as documented in the repository's README. The program prints in Portuguese; the answer and the excerpts are omitted. | Exemplo do relatório de fundamentação, como documentado no README do repositório. O programa imprime em português; a resposta e os trechos foram omitidos. |
| `cnn.caption` | Training log of the saved model, trimmed to a few epochs. Accuracy is shown as counts: the original log prints percentages. The program prints in English. | Registro do treino do modelo salvo, reduzido a algumas épocas. O acerto aparece como contagem: o registro original imprime percentuais. O programa imprime em inglês. |
| `filters.caption` | The four first-layer filters of the saved model, drawn from its weights. Colors are scaled within each filter. | Os quatro filtros da primeira camada do modelo salvo, desenhados a partir dos pesos. As cores são escaladas dentro de cada filtro. |
| `filters.alt` | Four 3 by 3 grids of colored squares, one for each filter of the first layer of the network. | Quatro grades de 3 por 3 quadrados coloridos, uma para cada filtro da primeira camada da rede. |
| `judge.caption` | The semantic verifier on 30 statements labelled by the author, three repetitions pooled. | O verificador semântico em 30 afirmações rotuladas pelo autor, três repetições somadas. |
| `judge.terminal.caption` | Output of the verifier calibration, rebuilt from the saved results file: the program's own table format filled with the stored values. Percentage columns are shown as counts. The file name shown is the saved one; the program prints a name with date and time. The program prints in Portuguese. | Saída da calibração do verificador, reconstruída a partir do arquivo de resultados salvo: o formato de tabela do próprio programa preenchido com os valores guardados. As colunas de percentual aparecem como contagem. O nome de arquivo mostrado é o do arquivo salvo; o programa imprime um nome com data e hora. O programa imprime em português. |
| `consistency.terminal.caption` | Output of the consistency experiment (second run), rebuilt from the saved results file. Only the rows with a score spread above zero are shown, at their original positions; the rest are omitted. Percentages are shown as counts. The program prints in Portuguese. | Saída do experimento de consistência (segunda execução), reconstruída a partir do arquivo de resultados salvo. Só aparecem as linhas com dispersão de notas maior que zero, nas posições originais; as demais foram omitidas. Os percentuais aparecem como contagem. O programa imprime em português. |
| `lora.caption` | Counts on the same 75 reviews used for training, with the adapter off and on. They show what the adapter learned, not how it would do on new reviews. | Contagens nas mesmas 75 avaliações usadas no treino, com o adaptador desligado e ligado. Elas mostram o que o adaptador aprendeu, não como ele se sairia com avaliações novas. |

Marcas de omissão: `… (answer and excerpts omitted)` / `… (resposta e trechos omitidos)`; `… (epochs 2 to 6 omitted)` / `… (épocas 2 a 6 omitidas)`; `… (epochs 9 to 49 omitted; the warning appears 27 times in all)` / `… (épocas 9 a 49 omitidas; o aviso aparece 27 vezes no total)`; `… (20 rows with a score spread of 0 omitted)` / `… (20 linhas com dispersão de notas 0 omitidas)`.

### 7.8. Fontes para a conferência da implementação

| Figura | Fonte | A conferir |
|---|---|---|
| Terminal do RAG | README do `football-stat-analytics-cli` (seção de RAG) | Texto literal das três linhas e a pergunta "O atleta lidera..." (sem nome de atleta) |
| Terminal da CNN | `neural-network/logs/train-output.txt`, README | Cada valor das épocas 1, 7, 8 e 50, o aviso 27 vezes, "Test accuracy", "Tempo total" e a regra de conversão |
| Filtros da CNN | `neural-network/models/day-vs-night.json` | Os 108 pesos, o commit e a normalização |
| Tabela do verificador | README do Football e `eval-results/judge-calibration-2026-11-05.json` | 41, 4, 42 e 3 |
| Tabela do LoRA | Texto aprovado (SPEC-006, 7.7) | Os seis pares de contagens |
| Terminais reconstruídos | `src/eval/judgeCalibration.ts`, `src/eval/consistencyExperiment.ts`, `eval-results/judge-calibration-2026-11-05.json` e `eval-results/consistency-2026-11-05-run2.json` do Football | Strings de formato, ordem das colunas, valores literais do JSON e a regra de conversão (7.4) |

## 8. Critérios de aceitação

| ID | Cobre | Critério (Given / When / Then) |
|---|---|---|
| ILU-CA-01 | RF-01, RF-02, RF-15 | **Given** os detalhes da seção 7.1, nos dois idiomas **Then** cada figura aparece na seção indicada, depois do parágrafo, com `figcaption`; a página segue com um `h1` e seis `h2`; as figuras não contêm `h1` a `h6`; **Given** os detalhes sem material **Then** não mudam. |
| ILU-CA-02 | RF-03, RF-04 | **Given** cada terminal **Then** mostra o tipo, o aviso e a fonte com link (nova aba, `rel` com `noopener`) quando o arquivo é público; **Given** cada linha de saída **When** comparada com a fonte da seção 15 **Then** é igual, salvo a conversão de ILU-RF-09 e as linhas de omissão. |
| ILU-CA-03 | RF-05 | **Given** a página com terminal **When** carregada e usada **Then** nenhuma requisição de rede é feita pelo terminal, nenhum código é executado a partir do texto e não há campo de entrada. |
| ILU-CA-04 | RF-06 | **Given** JavaScript desabilitado **Then** o bloco está completo e estático, com o texto em `<pre><code>`; **Given** o HTML do servidor **Then** o texto completo está presente. |
| ILU-CA-05 | RF-07 | **Given** o desktop, sem movimento reduzido **When** o bloco entra 50% na janela **Then** a reprodução acontece uma vez, em até 5 s, só altera a `opacity` das linhas e a área do bloco não muda de tamanho (CLS 0); **When** "Skip" é acionado **Then** o bloco completa na hora e passa a mostrar "Replay"; **When** "Replay" é acionado **Then** reproduz de novo. |
| ILU-CA-06 | RF-08, RNF-03 | **Given** `prefers-reduced-motion: reduce` **Then** o bloco está completo, não há botões e nenhuma animação roda; **Given** a reprodução **Then** não há laço, nem cursor piscando. |
| ILU-CA-07 | RF-09 | **Given** qualquer página do AI Lab **When** o texto visível é buscado por `%` **Then** não há ocorrência; **Given** as linhas com contagem **Then** cada `acc=N/M` reproduz o percentual do log original com uma casa decimal; **Given** a legenda da CNN **Then** diz que o original imprime percentuais. |
| ILU-CA-08 | RF-10 | **Given** o terminal da CNN **Then** a linha de omissão informa quantos avisos há no total e nenhum aviso omitido fica sem contagem; **Given** qualquer terminal **Then** nenhuma omissão remove uma linha de falha do trecho mostrado. |
| ILU-CA-09 | RF-11 | **Given** os terminais e tabelas **When** buscados por nomes de atletas, trechos de relatório, chaves, caminhos locais e conteúdo de `.env` **Then** não há ocorrência. |
| ILU-CA-10 | RF-12 | **Given** `aiLab.evidence` **Then** existem as mesmas chaves em `en` e `pt-BR`; **Given** as páginas **Then** os textos coincidem com a seção 7.7 aprovada, a saída do programa está no idioma do programa dentro de `[data-terminal-output]`, e a legenda diz esse idioma. |
| ILU-CA-11 | RF-13 | **Given** `/en/ai-lab/cnn-from-scratch` e `/pt-BR/ai-lab/cnn-from-scratch` **Then** há uma figura SVG com 4 grades 3 × 3, `role="img"` com texto alternativo e legenda; **Given** os 108 valores em `src/config/` **Then** coincidem com `models/day-vs-night.json` (teste com os valores guardados e o commit citado). |
| ILU-CA-12 | RF-14 | **Given** as tabelas **Then** são elementos `table` com `caption`, `th scope`, só contagens "X de Y", sem `%`, e os números são os da seção 7.6; **Given** a tabela do LoRA **Then** a legenda diz que as avaliações são as do treino. |
| ILU-CA-13 | RNF-01 | **Given** o axe-core a 1440 px e 390 px, nos dois idiomas **Then** não acusa violações nos detalhes com figura; **Given** o teclado **Then** Skip e Replay são alcançáveis e acionáveis por Enter e Espaço, com contorno de foco e 44 px; **Given** as linhas ainda não reveladas **Then** continuam na árvore de acessibilidade. |
| ILU-CA-14 | RNF-02, RNF-04 | **Given** o bundle **Then** o JavaScript novo é de até 3 KB comprimidos e só carrega nas páginas com terminal; **Given** 360, 390, 768, 1024, 1366, 1440 e 1920 px, nos dois idiomas **Then** não há rolagem horizontal da página, e um terminal com linha longa rola dentro do próprio bloco, que é focável. |
| ILU-CA-15 | RF-16 | **Given** `src/config/aiLabEvidence.ts` **Then** o teste de consistência falha se um terminal ou artefato referencia uma chave de texto ou um experimento inexistente, ou se uma linha não tem tipo e fonte. |
| ILU-CA-16 | RNF-09 | **Given** o repositório **Then** `pnpm check`, `pnpm typecheck`, `pnpm build` e `pnpm test:e2e` terminam sem erros e `package.json` não muda. |
| ILU-CA-17 | RF-18, RF-19 | **Given** `/en/ai-lab/analyst-personas`, `approach-and-model-choice` e `prompt-test-framework`, e as versões pt-BR **Then** cada um tem um `figure[data-experiment-diagram]` na seção Abordagem, depois do parágrafo, com `figcaption`; a página segue com um `h1` e seis `h2`, e o `figure` não contém `h1` a `h6`; **When** lido pela árvore de acessibilidade **Then** expõe a legenda e uma lista ordenada de passos na ordem do Anexo A, sem anunciar setas (`aria-hidden`); **Given** o CSS desligado **Then** a lista continua legível na mesma ordem. |
| ILU-CA-18 | RF-20 | **Given** os rótulos de cada diagrama **When** comparados com o texto aprovado do experimento **Then** cada passo tem fonte (seção 15) e nenhum afirma algo que o texto não afirme; **Given** a busca por `%`, notas, ordem de modelos, nomes de atletas, empresa, curso e instituição **Then** não há ocorrência; **Given** o diagrama de `approach-and-model-choice` **Then** nenhum modelo aparece destacado ou ordenado. |
| ILU-CA-19 | RF-21, RF-22 | **Given** 360, 390, 768, 1024, 1366, 1440 e 1920 px, nos dois idiomas **Then** não há rolagem horizontal e nenhum texto é truncado ou sobreposto, o fluxo é vertical a 390 px e horizontal a 1024 px (ou em camadas e ciclo, conforme o layout); **Given** o axe-core a 1440 px e 390 px **Then** não acusa violações e o contraste é de 4,5:1 no texto e 3:1 nos contornos e conectores; **Given** o bundle **Then** o diagrama não acrescenta JavaScript; **Given** a revisão visual **Then** o verde marca só checagens e decisões, com texto ou símbolo ao lado, e nada depende só da cor. |

## 9. Dependências

| Dependência | Situação | Impacto |
|---|---|---|
| SPEC-006 AI Lab | Done (v0.6.0) | Fonte dos textos e das regras de honestidade; passa a v0.7.0 com a menção às figuras. |
| SPEC-012 AI Lab Neural | Done | Q4 (detalhes só com o identificador) é revisada; o roxo e o verde seguem seus papéis. |
| `ExperimentDetail.tsx` | Existe | Recebe as figuras dentro dos blocos de Abordagem e Resultados. |
| `aiLab.ts`, `common.json` | Existem | Chaves novas `aiLab.evidence.*`; dados em `aiLabEvidence.ts`. |
| Repositórios `football-stat-analytics-cli` e `neural-network` | Locais e públicos | Fontes das linhas, dos números e dos pesos; não são alterados. |
| Código de reprodução de terminal | Novo | Único JavaScript novo (até 3 KB). |
| Componente de diagrama (Anexo A) | Novo | HTML e SVG de servidor, quatro layouts (`flow`, `stack`, `cycle`, `fan`), sem JavaScript. |
| `e2e/ai-lab.spec.ts`, `a11y.spec.ts`, `layout.spec.ts`, `content-rules.ts` | Existem | Testes novos e exceção do `%` e do idioma só dentro de `[data-terminal-output]`, se Q3 mudar. |

## 10. Riscos

| Risco | Mitigação |
|---|---|
| O terminal parecer uma execução real ou uma demo ao vivo | Tipo e aviso fixos em toda figura ("Replayed here. Nothing runs in your browser."), fonte com link e legenda do que foi omitido ou convertido. |
| Linha reconstruída que nunca saiu do programa | Reconstruída (Q4 aprovada) só com o formato que o próprio código imprime e valores literais dos JSON, rotulada, com o caminho do arquivo salvo e a ressalva de que o programa imprime nomes de arquivo com data e hora. |
| Conversão de percentual para contagem ser lida como alteração do log | Regra de ILU-RF-09 (só se reproduz o percentual impresso), aviso na legenda e a alternativa da exceção (Q3). |
| Omitir o que desfavorece | ILU-RF-10: o aviso de overfitting aparece nas épocas 8 e 50 e a omissão informa o total. O texto aprovado já relata a falha. |
| Terminal ser lido como "decoração" e violar o `CLAUDE.md` | Função declarada em 2.2: cada linha é uma fonte; sem elementos de janela, sem cursor em laço. |
| Animação atrapalhar leitores de tela, o teclado ou o desempenho | Texto completo no HTML, só `opacity`, até 5 s, uma vez, Skip, movimento reduzido e 3 KB de JavaScript. |
| Pesos da CNN serem lidos como evidência de que a rede "aprendeu noite" | A legenda e a seção 7.5 dizem que é uma ilustração dos pesos; o texto aprovado descarta essa leitura. |
| A tabela do LoRA e a do verificador virarem "gráfico de desempenho" | Só texto e números em células, sem barras nem cor de magnitude; Q7 pede a confirmação. |
| Os diagramas sugerirem resultado ou ranking (a escolha de modelo e o framework de testes não publicam números) | ILU-RF-20 e a regra de A.2: sem notas, sem ordem de modelos, sem destaque; nenhum resultado no A.3. |
| O diagrama afirmar mais do que o texto aprovado | ILU-RF-20 e a fonte de cada passo registrada na seção 15; o que o texto não diz fica fora. |
| Figuras de natureza diferente (terminal, tabela, diagrama) deixarem os detalhes desiguais | Aceito: cada experimento recebe o que o seu material sustenta (7.1), e o diagrama cobre os que não têm material. |
| Saída do programa em português dentro de uma página em inglês | Citação marcada, com a legenda dizendo o idioma (como nas telas do Reelix). |
| Dado sensível no comando ou na saída (nome de atleta, chave, caminho) | ILU-RF-11 e ILU-CA-09; nada de relatório entra; só comandos e saídas do README e do log. |

## 11. Perguntas abertas

| ID | Pergunta | Impacto | Dono | Bloqueia |
|---|---|---|---|---|
| Q1 | Conceito: alternativas B e E. | Toda a SPEC. | Bruno | **Resolvida (2026-12-01).** |
| Q2 | O terminal e as figuras entram na Abordagem ou nos Resultados, como em 7.1, ou todas em um bloco "Evidência" logo abaixo do cabeçalho? | ILU-RF-02. | Bruno | **Resolvida (2026-12-01):** Abordagem ou Resultados, como em 7.1. |
| Q3 | Os percentuais dos logs viram contagens (padrão, com aviso), ou o terminal mostra o log literal, com `%`, abrindo uma exceção a AIL-RF-12, AIL-CA-06 e AIL-RF-07 só dentro do terminal? | ILU-RF-09, testes. | Bruno | **Resolvida (2026-12-01):** a aprovação dos textos, cujas legendas dizem que o acerto aparece como contagem, mantém o padrão (contagens). |
| Q4 | Posso reconstruir as saídas de `eval:judge` e `eval:consistency` a partir do código e dos JSON salvos, rotuladas como "reconstruídas"? | 7.4. | Bruno | **Resolvida (2026-12-01):** sim, rotuladas. |
| Q5 | Os rótulos, as notas e as legendas de 7.2, 7.3, 7.5, 7.6, 7.7 e do Anexo A (inglês e português) estão aprovados? | Todo o conteúdo novo. | Bruno | **Resolvida (2026-12-01):** aprovados como estão. |
| Q6 | Os três experimentos sem material real recebem os diagramas do Anexo A? | ILU-RF-18 a ILU-RF-22. | Bruno | **Resolvida (2026-12-01):** sim, "usar diagramas". |
| Q7 | Tabelas de contagens e a grade dos filtros contam como "artefatos reais" permitidos, sem violar "os números não viram gráfico" (SPEC-006 6.1)? Curvas e barras seguem de fora. | ILU-RF-13 e ILU-RF-14. | Bruno | **Resolvida (2026-12-01):** as tabelas e a grade de filtros foram aprovadas com os textos de 7.6 e 7.7; curvas e barras seguem de fora. |
| Q8 | Quer gravar uma execução real (por exemplo, do `eval:judge`) para trocar o tipo "reconstruída" por "gravada"? | Tipo de 7.4. | Bruno | **Resolvida (2026-12-01):** não; os terminais reconstruídos ficam como estão. |
| Q9 | A CNN pode ter mapas de ativação de uma foto de teste (exige crédito da licença da Wikimedia Commons)? | Fora do escopo hoje. | Bruno | **Resolvida (2026-12-01):** não; a CNN fica só com os filtros aprendidos. |

## 12. Premissas

1. "Simulado" significa reproduzir saída com fonte, não inventá-la, e a página nunca executa o programa (ILU-RF-05).
2. As alternativas B e E valem para o que tem material verificável; os experimentos sem material recebem o diagrama do método (A), de modo que todos os detalhes têm uma figura (Q6).
3. O terminal reproduz uma vez, ao entrar na janela, em até 5 s, e respeita movimento reduzido.
4. O terminal não é interativo e não tem histórico de comandos.
5. Os valores das figuras vêm dos repositórios públicos, dos resultados salvos e do texto aprovado; nenhum valor é novo.
6. O README do Football apresenta o relatório de fundamentação como exemplo documentado; o site não o chama de execução gravada.
7. O terminal e as figuras ficam só nos detalhes de experimento.
8. O JavaScript novo é só o da reprodução (até 3 KB); o resto é de servidor.

## 13. Decisões registradas

| Data | Decisão | Origem |
|---|---|---|
| 2026-12-01 | Ilustrar os experimentos do AI Lab, aceitando sugestões. | Pedido do Bruno |
| 2026-12-01 | Conceito: terminal simulado (E) e artefatos reais (B); o terminal é reprodução e não precisa rodar o código real. | Respostas do Bruno ("gosto da ideia do terminal, de forma simulada, com um pouco dos artefatos reais" e "então seria B e E") |
| 2026-12-01 | Diagramas do método (A) saem do conceito; rótulos guardados no Anexo A. | Consequência da escolha |
| 2026-12-01 | Padrão de Q3: percentuais convertidos em contagens, com aviso. | Proposta do agente, a validar |
| 2026-12-01 | Os experimentos sem material real (`analyst-personas`, `approach-and-model-choice`, `prompt-test-framework`) recebem diagramas estáticos do método (Anexo A). | Resposta do Bruno ("Usar diagramas") |
| 2026-12-01 | Q4 aprovada (terminais reconstruídos, rotulados) e, em seguida, textos aprovados (Q5); padrões de Q3 e Q7 mantidos pela aprovação dos textos. | Respostas do Bruno ("Sim, rotuladas" e "Aprovo os textos") |

## 14. Impacto nos testes

- `e2e/ai-lab.spec.ts` (detalhe): figuras presentes nos experimentos de 7.1 e ausentes nos demais; `figcaption`; sem títulos nas figuras; `<pre><code>` com o texto completo; tipo, aviso e fonte; um `h1` e seis `h2` intactos.
- `e2e/ai-lab-evidence.spec.ts` (novo): linhas contra as fontes (fixtures com os trechos literais); conversão `acc=N/M`; ausência de `%`, de nomes de atletas, de chaves e de caminhos locais; omissões com contagem; reprodução (uma vez, até 5 s, Skip, Replay, só `opacity`, CLS 0, sem laço); movimento reduzido; sem JavaScript; ausência de requisição de rede pelo terminal; tabelas com `caption` e `th scope`; filtros da CNN (4 grades, `role="img"`); linhas ainda não reveladas na árvore de acessibilidade; rolagem horizontal em sete larguras.
- `e2e/a11y.spec.ts`: axe nos detalhes com figura, a 1440 px e 390 px, nos dois idiomas.
- Conteúdo: `content-rules.ts` cobre `aiLab.evidence.*`, com a exceção de idioma e (se Q3 mudar) de `%` restrita a `[data-terminal-output]`.
- Teste de consistência entre `aiLabEvidence.ts`, `aiLab.ts` e `common.json`, e dos 108 pesos contra o commit citado.
- `e2e/ai-lab-diagrams.spec.ts` (novo): um `figure[data-experiment-diagram]` por experimento do Anexo A, lista ordenada com os passos nos dois idiomas contra o Anexo A, `figcaption`, setas `aria-hidden`, ausência de `%`, de notas e de ranking, ausência de `img`, `canvas` e JavaScript dentro do diagrama, fluxo vertical a 390 px e ausência de rolagem horizontal em sete larguras.

## 15. Implementação e verificação

Implementada em 2026-12-01 e commitada na branch `feat/ai-lab-evidencias`, criada a partir de `feat/rondo-concluido` e independente da SPEC-015; nada foi enviado ao remoto (`CLAUDE.md`, seção 9).

### 15.1. O que foi entregue

- **Dados** (`src/config/`): `aiLabEvidence.ts` (figuras por experimento e seção, fontes e links, contagens das tabelas), `aiLabEvidenceLines.ts` (linhas dos três terminais com fonte nos repositórios, **geradas por um roteiro** a partir do log e dos JSON salvos, sem texto escrito à mão), `aiLabDiagrams.ts` (posição dos passos dos três diagramas) e `cnnFilters.ts` (108 pesos de `models/day-vs-night.json`, commit `9edbf8d` do `neural-network`).
- **Componentes** (`src/components/ai-lab/evidence/`): `ExperimentTerminal` (tipo, aviso, fonte com link e legenda), `TerminalPlayer` (único Client Component novo: reprodução única de até 5 s, só `opacity`, com "Skip" e "Replay"; texto completo no HTML; movimento reduzido e sem JavaScript ficam estáticos), `CountsTable`, `CnnFilters` (SVG de servidor), `ExperimentDiagram` (HTML de servidor, lista ordenada com setas `aria-hidden`) e `EvidenceFigures`, ligado em `ExperimentDetail` depois do parágrafo de Abordagem e de Resultados.
- **Conteúdo:** `aiLab.evidence` e `aiLab.diagrams` nos dois `common.json`, com os textos aprovados da seção 7.7 e do Anexo A.
- **Token:** `--font-mono` em `tokens.css` (o design system não tinha fonte monoespaçada, e a SPEC fala em "fonte mono do design system"); fonte do sistema, sem carregar arquivo.

Por experimento: `rag-grounding` (terminal documentado), `output-validation` (terminal reconstruído e tabela de contagens), `score-consistency` (terminal reconstruído), `analyst-personas`, `approach-and-model-choice` e `prompt-test-framework` (diagramas), `lora-fine-tuning` (tabela de contagens) e `cnn-from-scratch` (terminal gravado e filtros aprendidos).

### 15.2. Fontes conferidas (2026-12-01)

| Figura | Fonte | Conferência |
|---|---|---|
| Terminal da CNN | `logs/train-output.txt` (`neural-network`, commit `9edbf8d`) | Épocas 1, 7, 8 e 50, 27 avisos de overfitting, `Test accuracy` e `Tempo total` lidos do log pelo roteiro; cada acerto virou contagem só quando `round(p × N)` reproduziu o percentual impresso (188/210, 38/44, 210/210, 43/44 e 44/46) |
| Terminal do RAG | README do `football-stat-analytics-cli` (commit `9fdd01a`) | As três linhas do relatório de fundamentação, literais; é um exemplo do README, não uma execução gravada |
| Terminal do verificador | `eval-results/judge-calibration-2026-11-05.json` | Tabela gerada com o `console.table` do Node 24.20 (as colunas de percentual convertidas em contagem: 14/15, 1/15, 28/30, 41/45, 3/45, 83/90; o roteiro confere cada conversão contra o valor do JSON) e a linha de itens classificados errado (`a14: 3, r3: 3, r4: 1`) |
| Terminal da consistência | `eval-results/consistency-2026-11-05-run2.json` | Quatro linhas com dispersão maior que zero, nos índices originais (2, 3, 13 e 15) e 20 omitidas, todas com dispersão 0 (o roteiro confere a contagem) |
| Filtros da CNN | `models/day-vs-night.json` | 12 vetores `conv1.conv.k[filtro, canal]` de nove pesos, com 6 algarismos significativos |
| Tabelas de contagens | README do Football e texto aprovado da SPEC-006 (7.7) | 41, 4, 42 e 3; e os seis pares do adaptador LoRA |

### 15.3. Divergências em relação ao texto da SPEC

| Item | Divergência | Motivo |
|---|---|---|
| Legenda das tabelas | A legenda é o `caption` da própria tabela, sem `figcaption` à parte. | ILU-CA-12 exige `caption` na tabela e ILU-CA-01 exige `figcaption` em todas as figuras; os dois juntos duplicariam o texto para o leitor de tela. Vale o critério mais específico. |
| Legenda da calibração | Só entrou a frase aprovada em 7.7; a ressalva de que o juiz aceitou uma afirmação falsa de dado ausente (7.6) não entrou na legenda. | O texto aprovado da legenda é o de 7.7; a ressalva continua no texto da Limitação do experimento. |
| Fonte mono | Foi criado o token `--font-mono` (fonte do sistema). | O design system não tinha fonte monoespaçada. |
| Linha de fonte e aviso | O aviso "Replayed here..." e a linha "Source: ..." ficam fora do bloco, abaixo dele. | Mantém o bloco só com a saída do programa (e copiável sem texto do site). |
| Teste de mistura de idiomas | `e2e/i18n.spec.ts` agora remove `[data-terminal-output]` da conferência. | Previsto em ILU-RF-12: a saída do programa é citação e fica no idioma do programa. |
| Roteiro de geração | O roteiro que gerou as linhas fica fora do repositório (pasta temporária). | As linhas já estão em `aiLabEvidenceLines.ts`; a SPEC não pede o roteiro versionado. |

### 15.4. Verificação

| Verificação | Resultado |
|---|---|
| `pnpm typecheck` | Sem erros |
| `pnpm check` (Biome, 137 arquivos) | Sem erros |
| Build de produção | Feito pelo `webServer` do Playwright em cada execução; passou. `pnpm build` não foi rodado isoladamente. |
| `pnpm test:e2e`, suíte completa (Chromium, Firefox e WebKit) | 1483 aprovados, 5 ignorados, **6 falhas**, todas em `i18n.spec.ts` (palavras do outro idioma na saída em português do terminal, em `rag-grounding` e `score-consistency`, nos três navegadores). Corrigidas com a exceção de ILU-RF-12. |
| `e2e/i18n.spec.ts` depois da correção | 393 aprovados, 0 falhas (três navegadores) |
| Antes da correção, `ai-lab-evidence`, `ai-lab` e `a11y` no Chromium | 454 aprovados, 0 falhas |
| Não rodado | A suíte completa não foi repetida depois da correção do `i18n.spec.ts` (a única mudança desde a execução completa foi nesse arquivo). |
| Testes novos | `e2e/ai-lab-evidence.spec.ts` (44 testes): configuração, posição das figuras, linhas dos terminais contra cópias independentes, tipos e fontes, conversão em contagens, ausência de `%`, reprodução (uma vez, até 5,4 s, Skip, Replay, só opacidade, sem rede), movimento reduzido, sem JavaScript, botões de 44 px e por teclado, rolagem do bloco, tabelas, filtros, diagramas (ordem, setas ocultas, verde só nas checagens, horizontal e vertical, ciclo) e rolagem horizontal em sete larguras |
| axe-core | Coberto pelo `a11y.spec.ts` existente (os detalhes do AI Lab já estavam nas rotas); passou com as figuras |
| Visual | Páginas conferidas a 1440 e 390 px em capturas do navegador (terminal parado e depois da reprodução, filtros, os três diagramas); a altura de linha do terminal foi reduzida para as bordas das tabelas se ligarem |
| Não verificado | Leitura por leitor de tela real; os filtros da CNN e o terminal revisados por você |

### 15.5. Pendências

- Revisão visual do Bruno (filtros da CNN, terminais e diagramas).
- Push e PR (aguardam autorização).

## Anexo A. Diagramas do método (experimentos sem material real)

Normativo desde 2026-12-01 (Q6: o Bruno pediu os diagramas). Os rótulos usam só o que está no texto aprovado da Abordagem de cada experimento (SPEC-006, 7.3 e 7.7) e dependem da aprovação de Q5. Cada diagrama é uma lista ordenada de passos em texto real (ILU-RF-19); a coluna "Estrutura" diz a ordem e as ligações. Sem notas, sem ranking de modelos e sem resultados em nenhum deles.

### A.1. `analyst-personas` (layout `flow`, com entradas laterais)

Estrutura: 1 → 2 → 5 → 6; os passos 3 e 4 alimentam o passo 5. Fonte a conferir: README do `fintalab` (seção do chatbot) e o código de `chatbot/`.

| # | `en` | `pt-BR` |
|---|---|---|
| 1 | Message in the terminal | Mensagem no terminal |
| 2 | Input check | Checagem da entrada |
| 3 | Persona instructions: sports analysis, transfer proposal or tactical analysis | Instruções da persona: análise esportiva, proposta de transferência ou análise tática |
| 4 | History in SQLite, limited or summarized | Histórico no SQLite, limitado ou resumido |
| 5 | OpenAI API, answer streamed | API da OpenAI, resposta transmitida |
| 6 | Output check | Checagem da saída |
| Legenda | How a message reaches the model and comes back. | Como uma mensagem chega ao modelo e volta. |

### A.2. `approach-and-model-choice` (layout `stack`)

Estrutura: os passos 1 e 2 (as duas comparações) e, depois, as camadas A a E, da base ao topo do desenho; a lista de passos as lê nessa mesma ordem. Fonte: texto aprovado (SPEC-006, 7.7); sem repositório público.

| # | `en` | `pt-BR` |
|---|---|---|
| 1 | Four approaches compared across ten criteria: rules, machine learning, a language model and a hybrid | Quatro abordagens comparadas em dez critérios: regras, aprendizado de máquina, um modelo de linguagem e uma abordagem híbrida |
| 2 | Three language models compared: GPT-4o, Claude Sonnet and Llama 3 70B | Três modelos de linguagem comparados: GPT-4o, Claude Sonnet e Llama 3 70B |
| Camada A | Rules: calculations and objective criteria | Regras: cálculos e critérios objetivos |
| Camada B | Machine learning: classification | Aprendizado de máquina: classificação |
| Camada C | Language model: interpreting and writing analyses | Modelo de linguagem: interpretar e escrever análises |
| Camada D | Output validation | Validação das saídas |
| Camada E | Human review for critical cases | Revisão humana nos casos críticos |
| Legenda | The hybrid design that came out of the comparison. | O desenho híbrido que saiu da comparação. |

Sem notas, sem ordem de colocação e sem destaque de um modelo sobre os outros; a escolha do modelo do piloto já está no texto de Resultados e o diagrama não a repete.

### A.3. `prompt-test-framework` (layout `cycle`)

Estrutura: 1 → 2 → 3 → 4 → 5 → 6 → volta a 1. Fonte: texto aprovado (SPEC-006, 7.7); sem repositório público.

| # | `en` | `pt-BR` |
|---|---|---|
| 1 | Test: ten cases, each run three times, scored on eight criteria | Testar: dez casos, cada um rodado três vezes, com nota em oito critérios |
| 2 | Find failures | Identificar falhas |
| 3 | Analyze causes | Analisar causas |
| 4 | Fix the prompt with explicit, checkable rules | Corrigir o prompt com regras explícitas e verificáveis |
| 5 | Retest the same cases | Retestar os mesmos casos |
| 6 | Validate | Validar |
| Nota | Repeat whenever the prompt, the model or the indicators change. | Repetir sempre que o prompt, o modelo ou os indicadores mudarem. |
| Legenda | The test cycle for a prompt. | O ciclo de teste de um prompt. |

Nenhum resultado é mostrado: o texto aprovado diz que as tabelas do documento original são um cenário ilustrativo.

### A.4. `score-consistency` (layout `fan`, reserva)

Estrutura: 1 → 2 (três amostras em paralelo) → 3 → 4. Não entra na primeira entrega (Q4 aprovada: o experimento recebe o terminal reconstruído); fica de reserva caso o terminal deixe de ser aceito. Fonte: texto aprovado (SPEC-006, 7.3) e README do Football.

| # | `en` | `pt-BR` |
|---|---|---|
| 1 | One athlete case | Um caso de atleta |
| 2 | Three samples | Três amostras |
| 3 | Invalid samples discarded | Amostras inválidas descartadas |
| 4 | Median of the three: the score | Mediana das três: a nota |
| Nota | Compared with temperature 0, with and without a seed, and with the median at two temperatures. | Comparado com a temperatura 0, com e sem semente, e com a mediana em duas temperaturas. |
| Legenda | How three samples become one score. | Como três amostras viram uma nota. |

## Refinamento

- 2026-12-01, v0.1.0: SPEC criada com o conceito de diagramas do método (A), cinco alternativas comparadas e rótulos para oito experimentos.
- 2026-12-01, v0.2.0: o Bruno escolheu o terminal simulado (E) e os artefatos reais (B). A SPEC passa a descrever a reprodução de saída com fonte (gravada, documentada ou reconstruída), os filtros aprendidos da CNN e duas tabelas de contagens; os diagramas viram o Anexo A (Q6). Fontes lidas em 2026-12-01: README e `logs/train-output.txt` do `neural-network`, README e `src/eval/` do `football-stat-analytics-cli`, README do `fintalab`.
- 2026-12-01, v0.3.0: o Bruno pediu os diagramas para os experimentos sem material real. O Anexo A passa de opcional a normativo (`analyst-personas`, `approach-and-model-choice`, `prompt-test-framework`), com os requisitos ILU-RF-18 a ILU-RF-22, os critérios ILU-CA-17 a ILU-CA-19 e a nota de testes; Q6 resolvida.
- 2026-12-01, v0.4.0: Q4 aprovada pelo Bruno ("Sim, rotuladas"). Os terminais de `output-validation` e `score-consistency` passam a ser reconstruídos a partir do código e dos JSON salvos, com as linhas já derivadas na seção 7.4 (tabelas geradas com o `console.table` do Node, percentuais convertidos em contagens, a segunda execução da consistência filtrada por dispersão maior que zero com os índices originais); o diagrama A.4 fica de reserva.
- 2026-12-01, v0.5.0: textos aprovados pelo Bruno (Q5); status Approved. Q3 e Q7 resolvidas pela aprovação dos textos; Q2, Q8 e Q9 seguem com o padrão.
- 2026-12-01, v0.5.1: Q2, Q8 e Q9 respondidas pelo Bruno (posição em 7.1, sem gravação real, sem fotos na CNN); nenhuma pergunta aberta.
- 2026-12-01, v0.6.0: implementada (seção 15); status In Review. Seis falhas do teste de mistura de idiomas corrigidas com a exceção prevista em ILU-RF-12; token `--font-mono` criado.
