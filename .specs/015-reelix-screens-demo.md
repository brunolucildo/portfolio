# SPEC-015 — Reelix: novas telas e demonstração em GIF

## 1. Identificação

| Campo | Valor |
|---|---|
| Nome | Reelix: novas telas e demonstração em GIF |
| Identificador | SPEC-015 |
| Slug | `015-reelix-screens-demo` |
| Versão | 0.4.0 |
| Status | Done (2026-12-01): implementada, verificada (seção 15) e com os textos alternativos, a legenda e o GIF aprovados pelo Bruno. Commit e PR aguardam autorização. |
| Data | 2026-12-01 |
| Origem | Pedido do Bruno em 2026-12-01: o Reelix foi bastante atualizado e está praticamente finalizado; refazer as telas da seção Projects (esperando cada tela terminar de carregar) e, se possível, adicionar um GIF do sistema em ação. |

Prioridades usadas: **Must** (obrigatório), **Should** (desejável; pode ser adiada sem bloquear a entrega), **Could** (opcional).

## 2. Contexto

As nove telas do Reelix no site foram capturadas em 2026-11-07 (SPEC-004, v0.6.0 e v0.7.0) e aprovadas pelo Bruno. Desde então o repositório (`brunolucildo/reelix`, lido em 2026-12-01, último commit `1ae29c4`) mudou de forma visível: a marca passou a estar presente na navegação, no carregamento e nos estados vazios (spec 0033 do Reelix), as listagens, o avatar, as abas e os próximos episódios foram corrigidos, e o README, com fotografia de 2026-11-30, descreve quase todos os módulos como implementados. Logo, as imagens publicadas já não mostram o app como ele é.

**Objetivo:** substituir as telas por capturas do app atual, sem nenhuma tela capturada no meio de um carregamento, e mostrar o app em movimento em um GIF curto, sem trair as regras do site: nada de dado pessoal, nada de pôster ou rosto de terceiros sem direito claro, desempenho preservado e movimento sob controle de quem lê.

**O que o repositório do Reelix já oferece** (`mobile/scripts/screens/`, `capture.mjs`, `fixtures.mjs` e `screens.mjs`): um roteiro em Playwright que captura as telas do app em Expo web com uma sessão e uma API **simuladas** (catálogo fictício de oito títulos, pôsteres gerados em SVG, conta "ana@example.com", UUIDs determinísticos), com os estados populado, carregando, vazio e erro. Ele grava a 375 e 768 px de largura, em escala 1 e com altura fixa de 812 px; as telas do site têm 860 px de largura (430 × 2).

**Conflitos com SPECs anteriores** (resolvidos pelo pedido do Bruno; ver seção 13):

| SPEC | Texto anterior | Como esta SPEC o trata |
|---|---|---|
| SPEC-011 (3.2) | "Ilustrações, animações e vídeos" e "novas capturas dos projetos" estão fora do escopo; as nove telas "já foram aprovadas". | O pedido do Bruno substitui os dois itens. A SPEC-011 recebe uma nota de atualização ao implementar. |
| SPEC-004 (PROJ-RF-16) | A home mostra pôsteres reais do TMDB, com crédito na legenda. | Depende de Q1. Com dados simulados, a legenda deixa de dizer que as imagens vêm do TMDB. |
| SPEC-011 (VIS-RF-06) | Cada imagem em `projects/` tem até 300 KB. | O GIF tem limite próprio (RLX-RNF-02), e o teste de peso passa a distingui-lo. |

## 3. Escopo

### 3.1. Dentro do escopo

1. Recaptura das **nove telas** que o site já mostra e **uma tela nova, a de acompanhamento** (progresso de séries e episódios) (home, filmes, busca, título, avaliações, watchlist, perfil, estatísticas e entrada), nos mesmos lugares da lista (as três primeiras escolhidas) e do detalhe (as nove), em um conjunto único para os dois idiomas.
2. Critério de "tela pronta" aplicado a toda captura, com verificação automática e revisão visual.
3. **Um GIF** de demonstração do app, na página de detalhe do Reelix (`/en/projects/reelix`, `/pt-BR/projetos/reelix`), com quadro estático, controle de reprodução e texto alternativo nos dois idiomas.
4. Textos novos ou ajustados (textos alternativos das telas que mudaram, legenda das imagens, textos do GIF), em inglês e português, aprovados pelo Bruno antes de publicar (Q4).
5. Correção do trecho de "Current state" do Reelix que o repositório contradiz hoje (RLX-RF-12).
6. `public/images/CREDITS.md`, `e2e/assets.spec.ts`, `e2e/projects.spec.ts` e os documentos que citam o total de imagens, ajustados.

### 3.2. Fora do escopo

- Reescrever a página do Reelix além do que a seção 7.5 lista; mudar o estado "In development" (Q2); mexer na Home, em outros projetos ou no AI Lab.
- Telas novas além da de acompanhamento (amigos, notificações, conquistas e outras ficam fora, por decisão do Bruno em Q3).
- Vídeo (MP4/WebM), narração, legendas sincronizadas e qualquer GIF na lista de Projects, na Home ou em outras páginas.
- Mockups de aparelho, molduras de celular e efeitos sobre as capturas.
- Capturar em aparelho físico ou emulador Android com a conta real do Bruno (alternativa B de Q1).
- Alterar o repositório do Reelix sem autorização expressa (Q3).
- Apresentar o Reelix como lançado ou disponível, e expressões proibidas pelo `CLAUDE.md` (seção 7).

## 4. Requisitos funcionais

| ID | Prioridade | Requisito |
|---|---|---|
| RLX-RF-01 | Must | As nove telas de `public/images/projects/reelix-*` são substituídas por capturas do app em seu estado atual (`main` do Reelix na data da captura, que fica registrada em `CREDITS.md`). Chaves de texto alternativo, ordem na lista e no detalhe, e nomes de arquivo ficam como estão; o formato (PNG ou JPEG) é o que cabe no limite de peso. |
| RLX-RF-02 | Must | **Tela pronta.** Nenhuma imagem mostra carregamento em andamento: sem esqueleto, indicador de progresso, marca de carregamento, pôster ainda vazio ou meio desenhado, imagem de fundo ainda sem decodificar, rolagem ou transição em curso, toast, teclado ou barra de status do sistema. A tela só é capturada depois de todas as requisições terminarem, de toda imagem visível estar decodificada e de duas capturas consecutivas serem idênticas (RLX-CA-02). |
| RLX-RF-03 | Must | As capturas não contêm e-mail, nome, foto ou atividade de pessoa real, token, URL com credencial nem informação do aparelho ou do sistema do Bruno. Contas, amigos e comentários são fictícios. |
| RLX-RF-04 | Must | Todas as telas têm a mesma largura (860 px) e altura de 1800 px, salvo a do perfil, que pode ser mais baixa quando a tela termina antes; `width` e `height` em `src/config/projects.ts` coincidem com os do arquivo (teste). A interface mostrada é a do app, em português, nos dois idiomas do site. |
| RLX-RF-05 | Must | Cada tela mostra o que o seu texto alternativo descreve. Os textos alternativos das telas cuja aparência mudou (marca na navegação, abas, avatar, listas) são reescritos, em inglês e português, e os demais são conferidos. Nenhum texto alternativo cita nome de pessoa real. |
| RLX-RF-06 | Must | A legenda do Reelix diz a origem das imagens como ela é (dados simulados ou dados reais do catálogo, conforme Q1), que a interface está em português e mantém a frase de crédito exigida pelo TMDB. |
| RLX-RF-07 | Must | Na página de detalhe, o GIF aparece em uma figura própria acima da fileira de telas, com legenda e texto alternativo no idioma da página. A lista de Projects, a Home e as outras páginas não mudam. |
| RLX-RF-08 | Should | O GIF mostra, em ordem e sem cortes bruscos, um caminho de uso do app em dados simulados: abrir a Home, buscar um título, abrir o título, registrar progresso (ou, se a API simulada não o permitir, só navegar) e ver o resultado em minhas listas ou no acompanhamento (roteiro em 7.4). Dura até 12 segundos, repete sem emendas visíveis e termina com 1 segundo no último quadro. |
| RLX-RF-09 | Should | **Reprodução sob controle (WCAG 2.2.2).** O GIF só é carregado e animado depois de um clique ou toque no botão "Play demo"/"Reproduzir demonstração", que fica sobre o quadro estático. Durante a reprodução, o mesmo botão passa a "Pause demo"/"Pausar demonstração" e devolve o quadro estático. Com `prefers-reduced-motion: reduce`, nada muda: o GIF continua só sob clique. Sem JavaScript, a figura mostra o quadro estático e a legenda. |
| RLX-RF-10 | Should | O quadro estático (pôster) é uma captura do primeiro quadro do GIF, entregue como imagem comum, com `alt`, `width` e `height`; o GIF não é pedido pela rede enquanto o botão não for acionado. |
| RLX-RF-11 | Should | O GIF tem texto alternativo que descreve a sequência (uma frase por etapa do roteiro), em inglês e português; o botão tem nome acessível, estado anunciado (`aria-pressed` ou rótulo trocado) e alvo de 44 px. |
| RLX-RF-12 | Should | O trecho de "Current state" que diz que o app mobile "ainda não tem testes automatizados" é corrigido: o repositório tem testes automatizados no mobile e fluxos end-to-end no navegador. O texto novo não publica contagens de testes (como no Rondo, RON-RF-06) e mantém o que continua verdadeiro (push remoto desativado, widget Android não implementado, classificador de spoilers desativado, sem confirmação de produção). Os demais campos do detalhe são conferidos contra o README de 2026-11-30 e só mudam se estiverem errados. |
| RLX-RF-13 | Should | Uma tela nova entra no detalhe: a de acompanhamento (`reelix-tracking.png`, rota `/tracking` do roteiro de captura), logo depois da watchlist, com texto alternativo (chave `reelixTracking`) e legenda como as demais, seguindo RLX-RF-02 a RLX-RF-06. A lista de Projects não muda. |

## 5. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RLX-RNF-01 | Qualidade visual | As telas têm a nitidez das atuais (860 px de largura para um espaço de 224 a 245 px, ou seja, escala 2 em telas de alta densidade). Nenhuma tela é recortada, esticada nem redimensionada depois de capturada. |
| RLX-RNF-02 | Desempenho | Cada tela de `projects/` até 300 KB (VIS-RF-06). O GIF tem até 2 MB (meta de 1,5 MB), até 360 px de largura, entre 10 e 15 quadros por segundo e paleta de até 128 cores; o quadro estático, até 150 KB. A página de detalhe não baixa o GIF antes do clique. LCP até 2,5 s e CLS até 0,1: a figura reserva a área (largura e altura declaradas). |
| RLX-RNF-03 | Acessibilidade | WCAG 2.2 AA: zero violações no axe-core nas duas páginas, a 1440 px e 390 px. O botão do GIF é alcançável por teclado, com contorno de foco visível e sem armadilha de foco; nenhum conteúdo depende do GIF (a legenda e o texto alternativo trazem a informação). |
| RLX-RNF-04 | Movimento | Nada anima sem ação do leitor (RLX-RF-09). O GIF não pisca mais de três vezes por segundo (WCAG 2.3.1). |
| RLX-RNF-05 | Privacidade | Nenhum arquivo traz metadados embutidos (EXIF, XMP, comentários de GIF ou de PNG); o teste de VIS-RF-07 passa a cobrir GIF. |
| RLX-RNF-06 | Manutenibilidade | Nada novo entra em `package.json` do portfólio: as ferramentas de captura e de geração do GIF são externas ao repositório (7.3). O componente novo é pequeno e local à figura do GIF. |
| RLX-RNF-07 | Responsividade | Sem rolagem horizontal em 360, 390, 768, 1366, 1440 e 1920 px, nos dois idiomas; a figura do GIF mantém a proporção do aparelho. |
| RLX-RNF-08 | Consistência | `pnpm check`, `pnpm typecheck`, `pnpm build` e `pnpm test:e2e` sem erros; paridade de chaves entre `en` e `pt-BR`; zero arquivo órfão em `public/images/` (VIS-RF-01). |

## 6. Interface e experiência

**Detalhe do Reelix** (ordem dentro das colunas existentes, sem seção nova): a figura do GIF vem logo acima do rótulo "Screens"/"Telas", com a largura de uma tela de celular da fileira (cerca de 240 px, como o precedente `max-w-60` de `ProjectFigure`) e a legenda abaixo. O botão de reprodução fica centralizado sobre o quadro estático, com contraste AA contra qualquer quadro (fundo escuro semitransparente, ícone e texto visíveis). A fileira de nove telas e a lista de Projects mantêm o layout atual.

### Estados

| Situação | Comportamento |
|---|---|
| Carregando o GIF depois do clique | O botão mostra o estado de espera e o quadro estático continua visível até o GIF estar decodificado; a figura não muda de tamanho. |
| Falha ao carregar o GIF | O quadro estático permanece, o botão volta ao estado inicial e uma mensagem curta ("The demo could not be loaded."/"Não foi possível carregar a demonstração.") aparece em uma região `role="status"`. |
| Reprodução em andamento | O botão diz "Pause demo"; ao acionar, volta ao quadro estático. |
| `prefers-reduced-motion` | Igual ao padrão: só sob clique. |
| JavaScript desabilitado | Quadro estático e legenda; sem botão. |
| Conexão lenta ou economia de dados | O GIF só é pedido no clique (o peso de até 2 MB só é pago por quem pede). |

## 7. Conteúdo e dados

### 7.1. Imagens (substituições e novas)

| Arquivo | Onde aparece | Observação |
|---|---|---|
| `reelix-home.jpg` | Lista (1ª); detalhe (1ª) | Aba Séries |
| `reelix-movies.jpg` | Detalhe (2ª) | Home, aba Filmes |
| `reelix-search.jpg` | Lista (2ª); detalhe (3ª) | Busca no catálogo |
| `reelix-title.jpg` | Detalhe (4ª) | Tela de título de série |
| `reelix-reviews.png` | Detalhe (5ª) | Avaliações e comentários |
| `reelix-watchlist.jpg` | Lista (3ª); detalhe (6ª) | Favoritos, watchlist e minhas listas |
| `reelix-tracking.png` (novo) | Detalhe (7ª) | Acompanhamento de séries e episódios (Q3) |
| `reelix-profile.png` | Detalhe (8ª) | Avatar e medalhas |
| `reelix-stats.png` | Detalhe (9ª) | Conquistas e estatísticas |
| `reelix-login.png` | Detalhe (10ª) | Entrada |
| `reelix-demo.gif` (novo) | Detalhe, figura acima das telas | RLX-RF-07 a RLX-RF-11 |
| `reelix-demo-poster.png` (novo, ou `.jpg`) | O quadro estático do GIF | Primeiro quadro; formato que couber em 150 KB |

Formatos e nomes das nove telas só mudam se o peso exigir; `src/config/projects.ts` acompanha.

### 7.2. Textos (aprovados em 2026-12-01, Q4)

**Legenda das imagens** (`projects.captions.reelix`), supondo a alternativa A de Q1 (dados simulados):

| | Texto |
|---|---|
| `en` | Screens from the development build, captured with simulated data and generated posters. The app interface is in Portuguese. This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB. |
| `pt-BR` | Telas da versão de desenvolvimento, capturadas com dados simulados e pôsteres gerados. A interface do app está em português. Este produto usa o TMDB e as APIs do TMDB, mas não é endossado, certificado nem aprovado de outra forma pelo TMDB. |

Com a alternativa B (dados reais do catálogo), a legenda atual permanece (ela já diz "Dados e imagens de filmes e séries do TMDB").

**Textos do GIF** (novos: `projects.demo.*`):

| Chave | `en` | `pt-BR` |
|---|---|---|
| `play` | Play demo | Reproduzir demonstração |
| `pause` | Pause demo | Pausar demonstração |
| `error` | The demo could not be loaded. | Não foi possível carregar a demonstração. |
| `caption` | The app in use, with simulated data: browsing the home screen, searching for a title, opening it and tracking progress. The app interface is in Portuguese. | O app em uso, com dados simulados: a tela inicial, a busca de um título, a abertura do título e o registro de progresso. A interface do app está em português. |
| `alt` | Reelix on a phone, in five steps: the home screen with rows of series; a search for a title; the title screen with its seasons and episodes; an episode marked as watched; the updated progress in the lists. The app interface is in Portuguese. | Reelix em um celular, em cinco etapas: a tela inicial com fileiras de séries; a busca de um título; a tela do título com temporadas e episódios; um episódio marcado como assistido; o progresso atualizado nas listas. A interface do app está em português. |

O texto de `alt` e `caption` é um rascunho do roteiro de 7.4 e muda junto com ele (se a API simulada não permitir registrar progresso, a quarta etapa sai do roteiro e dos textos).

### 7.3. Procedimento de captura (decisões de ferramenta)

1. **Fonte:** o roteiro `mobile/scripts/screens/capture.mjs` do Reelix, com a sessão e a API simuladas de `fixtures.mjs` (alternativa A de Q1). Ele precisa do servidor web do Expo rodando com as variáveis de captura (descritas em `.docs/QA.md` do Reelix) e do Playwright.
2. **Resolução:** viewport de 430 × 900 px com escala de dispositivo 2 produz 860 × 1800 px. O `capture.mjs` atual não tem opção de escala nem de altura; sem alterar o repositório do Reelix (Q3), usa-se uma cópia do roteiro fora dele, com essas duas opções, guardada fora do repositório do portfólio. `reducedMotion: "reduce"` já é a configuração dele e evita transições no meio da captura.
3. **Tela pronta:** esperar `networkidle`, esperar que todas as `img` visíveis estejam com `complete` e `naturalWidth > 0`, esperar o desaparecimento de qualquer elemento de carregamento, e capturar duas vezes seguidas, só aceitando quando os dois arquivos forem idênticos byte a byte (RLX-CA-02).
4. **GIF:** gravar quadros (capturas sequenciais com o mesmo viewport, ou o vídeo do Playwright) e codificar fora do portfólio. Hoje a máquina de trabalho não tem `ffmpeg`, `gifski` nem ImageMagick; a ferramenta é escolhida na implementação e instalada fora do repositório (ou executada com `npx`), e o comando usado fica registrado em `CREDITS.md`. Nenhuma ferramenta entra em `package.json`.
5. **Otimização:** reduzir largura, quadros por segundo e paleta, nesta ordem, até caber em RLX-RNF-02; conferir visualmente que o texto da interface continua legível.
6. **Metadados:** remover comentários e extensões de aplicação do GIF e metadados dos PNG e JPEG antes de versionar.

### 7.4. Roteiro do GIF (proposta)

| Etapa | Ação no app | Duração aproximada |
|---|---|---|
| 1 | Home, aba Séries, com as fileiras carregadas | 2 s |
| 2 | Toque em Buscar e busca de um título do catálogo simulado | 2 s |
| 3 | Abertura da tela do título, com temporadas e episódios | 2 s |
| 4 | Marcar um episódio como assistido (depende da API simulada; ver Q3 e a seção 10) | 2 s |
| 5 | Ver o progresso nas listas ou no acompanhamento | 2 s |
| Final | Quadro final parado | 1 s |

Todas as etapas começam com a tela já carregada (RLX-RF-02): a captura de quadros espera cada tela terminar antes de avançar, então o GIF nunca mostra carregamento. Os textos digitados na busca são títulos do catálogo simulado, nunca nomes de pessoas.

### 7.5. Correção do "Current state" (RLX-RF-12)

| | Texto atual (trecho) | Texto proposto (trecho) |
|---|---|---|
| `en` | "...and the mobile app has no automated tests yet." | "...and the mobile app has automated tests, with end-to-end flows run on the web build, but no end-to-end tests on a device." |
| `pt-BR` | "...e o app mobile ainda não tem testes automatizados." | "...e o app mobile tem testes automatizados, com fluxos end-to-end sobre a versão web, mas sem testes end-to-end em aparelho." |

Fonte: README do Reelix (fotografia de 2026-11-30): "Sem E2E nativo; validação no aparelho é manual". Contagens não entram. O restante da frase ("Remote push notifications are disabled, the Android widget is not implemented") continua igual, porque o README ainda o afirma. O estado "In development" fica como está até Q2.

## 8. Critérios de aceitação

| ID | Cobre | Critério (Given / When / Then) |
|---|---|---|
| RLX-CA-01 | RF-01, RF-04 | **Given** `public/images/projects/` **When** o conteúdo é listado **Then** existem os dez arquivos `reelix-*` de tela (as nove atuais e `reelix-tracking`), todos de até 300 KB, com largura 860 px, e o `width`/`height` de cada um em `projects.ts` é igual aos do arquivo; as datas de captura e o commit do Reelix estão em `CREDITS.md`. |
| RLX-CA-02 | RF-02 | **Given** o procedimento de captura **When** cada tela é capturada duas vezes seguidas **Then** os dois arquivos são idênticos; **Given** a revisão visual das dez imagens e do GIF quadro a quadro (a cada 0,5 s) **Then** nenhuma mostra esqueleto, indicador de carregamento, pôster vazio, imagem cortada, transição, toast, teclado ou barra de status. |
| RLX-CA-03 | RF-03, RNF-05 | **Given** cada imagem e o GIF **When** revisados e inspecionados **Then** não há e-mail, nome ou foto de pessoa real, token ou dado do aparelho, e nenhum arquivo tem metadados embutidos (inclusive comentários e extensões de aplicação do GIF). |
| RLX-CA-04 | RF-05, RF-06 | **Given** os dois idiomas **When** os textos alternativos e a legenda são lidos **Then** cada `alt` descreve a tela correspondente, o texto está no idioma da página (exceto os nomes do app), a legenda diz a origem dos dados e a interface em português e inclui a frase de crédito do TMDB. |
| RLX-CA-05 | RF-07 | **Given** `/en/projects/reelix` e `/pt-BR/projetos/reelix` **Then** há uma figura de demonstração acima da fileira "Screens"/"Telas", com legenda; **Given** a lista, a Home e `/projects/rondo` **Then** não há GIF. |
| RLX-CA-06 | RF-09, RNF-04 | **Given** a página de detalhe carregada **When** nenhum controle é acionado (com ou sem `prefers-reduced-motion`) **Then** nenhuma requisição ao GIF foi feita e a figura mostra o quadro estático; **When** o botão "Play demo" é acionado por clique ou por Enter/Espaço **Then** o GIF é pedido, aparece animado, o botão vira "Pause demo" e, ao ser acionado, o quadro estático volta. |
| RLX-CA-07 | RF-09 | **Given** JavaScript desabilitado **Then** a figura mostra o quadro estático e a legenda, sem botão quebrado. **Given** uma falha de rede no GIF **Then** o quadro estático permanece e a mensagem de erro é anunciada em `role="status"`. |
| RLX-CA-08 | RF-10, RNF-02 | **Given** `reelix-demo.gif` **Then** tem até 2 MB, até 360 px de largura, entre 10 e 15 quadros por segundo, até 12 segundos de duração, 1 s no último quadro e laço contínuo; **Given** o quadro estático **Then** tem até 150 KB, `alt`, largura e altura declaradas e é igual ao primeiro quadro do GIF. |
| RLX-CA-09 | RF-08 | **Given** o GIF assistido por inteiro **Then** cumpre as etapas de 7.4 (ou o roteiro reduzido aprovado na seção 10) e todas começam com a tela carregada. |
| RLX-CA-10 | RF-11, RNF-03 | **Given** o botão **Then** tem nome acessível no idioma da página, estado anunciado, alvo de 44 px e contorno de foco; **Given** o axe-core a 1440 px e 390 px nos dois idiomas **Then** não acusa violações; **Given** o `alt` do GIF **Then** traz uma frase por etapa. |
| RLX-CA-11 | RF-12 | **Given** o "Current state" do Reelix nos dois idiomas **Then** não afirma que o app mobile não tem testes automatizados, não publica contagem de testes e mantém as quatro limitações que o README ainda confirma. |
| RLX-CA-12 | RNF-06 | **Given** `package.json` e `pnpm-lock.yaml` do portfólio **Then** não mudaram. |
| RLX-CA-13 | RNF-07, RNF-08 | **Given** 360, 390, 768, 1366, 1440 e 1920 px, nos dois idiomas **Then** não há rolagem horizontal; **Given** o repositório **Then** `pnpm check`, `pnpm typecheck`, `pnpm build` e `pnpm test:e2e` terminam sem erros e `public/images/` não tem arquivo órfão. |

## 9. Dependências

| Dependência | Situação | Impacto |
|---|---|---|
| SPEC-004 Projects | Done | Passa a v0.10.0: imagens novas, figura do GIF, "Current state" corrigido. |
| SPEC-011 Visual assets | Done | Nota de atualização (VIS-RF-06 distingue o GIF; imagens e testes de 21 para 23 arquivos de tela, com o quadro estático e a tela de acompanhamento). |
| Repositório `brunolucildo/reelix` | Público | Fonte das telas e do roteiro de captura; não é alterado sem autorização (Q3). |
| `src/components/projects/ProjectFigure.tsx` e `ProjectDetail.tsx` | Existem | Recebem a figura do GIF; ela é um componente próprio. |
| `e2e/assets.spec.ts`, `e2e/projects.spec.ts`, `e2e/a11y.spec.ts` | Existem | Contagens de imagens por página (de 9 para 11 no detalhe do Reelix: a tela de acompanhamento e o quadro estático) e regra de peso do GIF; teste de metadados estendido a GIF. |
| Ferramenta de GIF | Ausente na máquina | Instalada fora do projeto; ver 7.3 e Q3. |

## 10. Riscos

| Risco | Mitigação |
|---|---|
| Tela capturada no meio de um carregamento | RLX-RF-02: critério objetivo (rede quieta, imagens decodificadas, duas capturas idênticas) e revisão visual de cada arquivo e, no GIF, a cada 0,5 s. |
| O GIF pesar demais ou piorar a página | Só carrega no clique, limite de 2 MB, pôster leve, área reservada (CLS). |
| Movimento que o leitor não consegue parar | Controle de reprodução (RLX-RF-09), padrão parado e nenhum movimento sem clique. |
| A API simulada não suportar a escrita (marcar episódio) | O roteiro cai para navegação apenas (etapas 1, 2, 3 e 5), com os textos ajustados; não se inventa dado, e não se liga o app a um backend real só para o GIF. |
| Dados simulados parecerem dados reais de usuários | A legenda diz "dados simulados"; contas e títulos fictícios ou do catálogo público; sem nomes de pessoas reais. |
| Pôsteres gerados parecerem menos atraentes que os do TMDB | É o preço de não publicar arte e rostos de terceiros; Q1 permite voltar à captura com dados reais. |
| O app continuar mudando e as telas envelhecerem de novo | Commit e data de captura registrados em `CREDITS.md`; o procedimento (7.3) é repetível. |
| Contradição entre "praticamente finalizado" e o estado do site | O estado "In development" só muda com a decisão do Bruno (Q2); o README do Reelix ainda diz que a produção não existe e que o widget não foi implementado. |

## 11. Perguntas abertas

| ID | Pergunta | Impacto | Dono | Bloqueia |
|---|---|---|---|---|
| Q1 | De onde vêm as capturas? | Todas as imagens, a legenda e a privacidade. | Bruno | **Resolvida (2026-12-01):** alternativa A, dados simulados do roteiro de captura do Reelix. |
| Q2 | O estado do Reelix passa de "In development" a "Concluded"? | Texto de "Current state" e selos. | Bruno | **Resolvida (2026-12-01):** mantém "In development"; só a frase sobre testes é corrigida (RLX-RF-12). |
| Q3 | (a) Roteiro do GIF; (b) opções de escala e de altura do roteiro de captura; (c) telas novas. | RLX-RF-08, 7.3 e RLX-RF-13. | Bruno | **Resolvida (2026-12-01):** (a) roteiro completo, ou só navegar se a API simulada não aceitar escrita; (b) cópia do roteiro fora do repositório do Reelix, que não é alterado; (c) entra uma tela nova, a de acompanhamento. |
| Q4 | Os textos de 7.2 e 7.5 (legenda, textos do GIF e correção do "Current state") estão aprovados? | Todo o conteúdo novo. | Bruno | **Resolvida (2026-12-01):** aprovados. Os `alt` das dez telas só são escritos depois da captura e voltam para a aprovação. |
| Q5 | O GIF fica parado até o clique ou inicia sozinho? | RLX-RF-09, desempenho e distração. | Bruno | **Resolvida (2026-12-01):** só no clique, com quadro estático e botão. |

## 12. Premissas

1. O app e o roteiro de captura são o `main` do Reelix de 2026-12-01 (commit `1ae29c4`); se o app mudar antes da captura, vale o commit do dia.
2. As nove telas são as mesmas já aprovadas, mais a de acompanhamento; só aparência e dados mudam. A escolha das três da lista (home, busca e watchlist) continua.
3. O GIF é do Reelix apenas na página de detalhe; o Rondo e o FintaLab não ganham GIF por esta SPEC.
4. A API simulada do roteiro tem os dados de `fixtures.mjs` (oito títulos, conta fictícia) e responde às leituras; se responder às escritas, será conferido na implementação (RLX-CA-09).
5. Um quadro estático (pôster) é suficiente como alternativa sem JavaScript.
6. O limite de 2 MB do GIF é uma decisão desta SPEC (VIS-RF-06 não trata GIF) e pode ser revisto na implementação, registrando o motivo.

## 13. Decisões registradas

| Data | Decisão | Origem |
|---|---|---|
| 2026-12-01 | Refazer as telas do Reelix, esperando o carregamento terminar em cada uma, e adicionar, se possível, um GIF do sistema em ação. | Pedido do Bruno |
| 2026-12-01 | GIF só na página de detalhe, parado até o clique, com quadro estático e controle (Q5). | Confirmada pelo Bruno |
| 2026-12-01 | Captura com dados simulados do próprio roteiro do Reelix (Q1). | Confirmada pelo Bruno |
| 2026-12-01 | Estado do Reelix permanece "In development" (Q2). | Resposta do Bruno |
| 2026-12-01 | Roteiro do GIF completo, ou só navegação se a API simulada não aceitar escrita; cópia do roteiro de captura fora do repositório do Reelix; uma tela nova, a de acompanhamento (Q3). | Respostas do Bruno |
| 2026-12-01 | Textos de 7.2 e 7.5 aprovados (Q4); os textos alternativos das telas voltam depois da captura. | Resposta do Bruno ("Aprovo os textos") |
| 2026-12-01 | O trecho "ainda não tem testes automatizados" está desatualizado (README do Reelix de 2026-11-30) e entra como Should. | Achado ao ler o repositório |

## 14. Impacto nos testes

- `e2e/assets.spec.ts`: contagem de arquivos de tela de 21 para 23 (quadro estático e tela de acompanhamento); limite de 2 MB e extensão `.gif` tratados à parte (a função `imageFiles` hoje só lista png, jpg e svg); metadados de GIF; larguras e alturas de `projects.ts` contra os arquivos; contagem de imagens renderizadas por página (detalhe do Reelix: de 9 para 11).
- `e2e/projects.spec.ts`: figura do GIF acima da fileira, botão de reprodução (clique, teclado, falha de rede simulada, sem JavaScript), texto alternativo e legenda nos dois idiomas, ausência do GIF na lista e na Home, "Current state" sem a frase antiga.
- `e2e/a11y.spec.ts`: axe com o botão e a figura.
- Conteúdo: `content-rules.ts` cobre as chaves `projects.demo.*`; paridade `en` e `pt-BR`.

## 15. Implementação e verificação

Implementada em 2026-12-01 na branch `feat/rondo-concluido`; nada foi commitado nem enviado (`CLAUDE.md`, seção 9).

### 15.1. O que foi entregue

- **Telas:** as nove telas recapturadas e a décima, de acompanhamento, em `public/images/projects/`. Todas têm 860 × 1800 px, de 65 a 171 KB, sem metadados. Capturadas em 2026-12-01 do commit `1ae29c4` do Reelix, no build web (Expo web em uma porta própria), com a sessão e a API simuladas do roteiro do Reelix e uma cópia do roteiro de captura fora dos dois repositórios (viewport 430 × 900, escala 2, `reducedMotion`). Cada tela só foi capturada com a rede quieta, as imagens visíveis decodificadas, sem indicador de carregamento e com duas capturas consecutivas idênticas byte a byte.
- **GIF:** `reelix-demo.gif` (360 × 753 px, 24 quadros, 10,4 s, 767 KB, laço contínuo, 1,8 s no último quadro; paleta por tela e pontilhado ordenado) e `reelix-demo-poster.jpg` (o primeiro quadro, 31 KB). Gerados fora dos repositórios com `pngjs` 7 e `gifenc` 1, instalados só na pasta temporária.
- **Código:** `src/components/projects/ProjectDemo.tsx` (figura, servidor) e `ProjectDemoPlayer.tsx` (único Client Component novo: botão "Play demo", GIF baixado só no clique, "Pause demo" devolve o quadro estático, erro anunciado em `role="status"`, botão montado só depois da hidratação); `ProjectDetail.tsx`; `src/config/projects.ts` (campo `demo`, a décima tela e as dimensões novas); textos em `src/content/{en,pt-BR}/common.json`.
- **Documentos:** `public/images/CREDITS.md` (origem, commit e ferramentas) e notas nas SPECs 004 e 011.

### 15.2. Divergências em relação ao texto da SPEC

| Item | Divergência | Motivo |
|---|---|---|
| Roteiro do GIF | Só navegação: Home, busca digitada letra por letra, título rolado até os episódios e a tela de listas com o progresso. Sem marcar episódio. | A API simulada responde às escritas com `{}` e não muda o estado (conferido: o clique em um episódio fez um `POST /title-status` e a tela não mudou). Previsto na seção 7.4 e na Q3a. |
| Texto da demonstração | Legenda e `alt` falam de quatro etapas, sem "registrar progresso" (a legenda aprovada dizia "tracking progress"). | Consequência do roteiro acima. **Volta para a sua aprovação**, junto dos `alt` das telas. |
| Quadros por segundo | A rolagem roda a 11 quadros por segundo (90 ms); a digitação, a cerca de 4,5 (220 ms); as telas ficam paradas entre 0,4 e 1,8 s. | RLX-CA-08 diz "10 a 15 quadros por segundo", mas o GIF é de cortes entre telas, e digitar a 11 letras por segundo seria irreal. O teste exige que nenhum quadro passe de 15 por segundo e que a rolagem tenha pelo menos nove quadros de até 100 ms. |
| Tela de acompanhamento | É a aba "Acompanhando" de "Minha Lista" (`/lists`), não a rota `/tracking`. | A rota `/tracking` do roteiro é o formulário "Registrar e histórico", sem o progresso; a aba mostra o progresso das séries, que é o que a SPEC descreve. |
| Tela da watchlist | É a mesma tela, na aba "Quero assistir". | As abas do app mudaram (Acompanhando, Quero assistir, Favoritos...). |
| Tela de avaliações | Vem da página de um filme (Duna), rolada até "Notas e comentários". | Os comentários simulados falam de "filme"; combinam com um filme. |
| Datas nas imagens | O relógio do navegador foi fixado em 2030-06-15, a data base dos dados simulados. | Sem isso, "Conquistada em 02/05/2030" aparecia antes de "Este mês, dezembro de 2026". Aparecem datas de 2030 em alguns pontos. |
| Dimensões | Home, estatísticas e perfil passam de 830 × 1800, 830 × 1800 e 860 × 1340 para 860 × 1800. | Todas as telas agora têm o mesmo tamanho (RLX-RF-04). |

### 15.3. Pontos de atenção nas imagens (dados simulados)

- Os dados simulados têm inconsistências próprias: na tela do título, todos os episódios aparecem marcados enquanto a barra diz "6 de 8"; os cartões de episódio mostram um quadro vazio com o nome do episódio (o roteiro não gera imagens de episódio). Não são telas em carregamento, mas aparecem nas imagens.
- Os nomes dos comentários ("Bruno Lima", "Carla Mendes") e a conta ("Ana Souza") são fictícios do roteiro do Reelix.
- O Reelix não foi alterado. As portas 8081 e 5035 (o Metro e a API em desenvolvimento do Bruno) não foram usadas: o Metro de captura rodou na 8099, com uma URL de API inexistente, e qualquer chamada externa seria bloqueada. Esse Metro foi encerrado.

### 15.4. Verificação

| Verificação | Resultado |
|---|---|
| `pnpm typecheck` | Sem erros |
| `pnpm check` (Biome, 126 arquivos) | Sem erros |
| Build de produção | Feito pelo `webServer` do Playwright a cada execução; passou. `pnpm build` não foi rodado isoladamente. |
| `pnpm test:e2e` (suíte completa, Chromium, Firefox e WebKit) | **1445 aprovados, 5 ignorados, 0 falhas** (4,8 min). Os 5 ignorados são testes do `layout.spec.ts` que já eram pulados em outro navegador (skip link e foco atrás do cabeçalho). |
| Testes novos | `e2e/projects.spec.ts`: GIF parado até o clique (sem requisição antes), troca para "Pause demo", mesma área, reprodução repetida com URL própria, movimento reduzido, sem JavaScript, falha de rede, ausência do GIF nas outras páginas, "Current state" corrigido. `e2e/assets.spec.ts`: leitor de GIF (peso, largura, duração, laço, último quadro, sem comentários nem extensões), dimensões de `projects.ts` contra os arquivos, quadro estático, 42 arquivos de imagem. |
| Primeira execução | Falhou 1 px de diferença de altura entre o quadro estático e o GIF (a proporção vinha do tamanho já otimizado). Corrigido com `aspect-ratio` fixo nas duas imagens e repetido. |
| Visual | Página conferida a 1440 e 390 px, com a figura parada e tocando (capturas do navegador). |
| axe-core | Coberto pelo `a11y.spec.ts` existente (a página do Reelix já estava nas rotas); passou com o botão e a figura. |
| Não verificado | A leitura por leitor de tela real e a revisão do GIF quadro a quadro por você. |

### 15.5. Pendências

- ~~Aprovação dos textos alternativos das dez telas, do `alt` e da legenda do GIF~~: aprovados pelo Bruno em 2026-12-01.
- Commit, push e PR (aguardam autorização).

## Refinamento

- 2026-12-01, v0.1.0: SPEC criada a partir do pedido do Bruno, das SPECs 004, 011 e 014, do código de `projects.ts`, `ProjectFigure.tsx` e `assets.spec.ts`, e do repositório do Reelix (README de 2026-11-30, `mobile/scripts/screens/`). Textos e decisões de ferramenta aguardam o Bruno (Q1 a Q5).
- 2026-12-01, v0.2.0: Q1 a Q5 respondidas pelo Bruno (dados simulados, estado mantido, cópia do roteiro fora do repositório do Reelix, GIF só no clique, uma tela nova de acompanhamento) e textos de 7.2 e 7.5 aprovados; status Approved. Contagens atualizadas (23 arquivos de tela; 11 imagens no detalhe do Reelix).
- 2026-12-01, v0.3.0: implementada (seção 15); status In Review. Roteiro do GIF só de navegação, com legenda e `alt` ajustados; divergências e pontos de atenção registrados.
- 2026-12-01, v0.4.0: o Bruno aprovou os textos alternativos das dez telas e o `alt` e a legenda do GIF (quatro etapas); status Done.
