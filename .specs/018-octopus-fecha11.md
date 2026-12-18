# SPEC-018 — Octopus e Fecha11 em Projects; destaques da Home e tecnologias de IA

## 1. Identificação

| Campo | Valor |
|---|---|
| Nome | Octopus e Fecha11 em Projects; destaques da Home e tecnologias de IA |
| Identificador | SPEC-018 |
| Slug | `018-octopus-fecha11` |
| Versão | 0.1.0 |
| Status | Done (2026-12-18): implementada, verificada e confirmada pelo Bruno (seção 11). |
| Data | 2026-12-18 |
| Origem | Pedido do Bruno em 2026-12-18: tirar dos destaques o FintaLab (conceito) e o Football Stat Analytics, adicionar os projetos Octopus e Fecha11 com descrição e telas, e acrescentar à página Technologies o que os projetos usam e ainda não constava, sobretudo de engenharia de IA. |

## 2. Escopo

1. **Destaques da Home:** passam a ser os projetos com `featured: true` em `src/config/projects.ts`: Octopus, Rondo, Fecha11 e Reelix, nessa ordem. Football Stat Analytics e FintaLab continuam em `/projects`, sem destaque.
2. **Projects:** seis projetos, na ordem Octopus, Rondo, Fecha11, Reelix, Football Stat Analytics e FintaLab. Octopus e Fecha11 têm página de detalhe com as mesmas sete seções dos demais (Overview, Challenge, Solution, Architecture, Technical decisions, Current state, Links) e sem Results.
3. **Telas:** capturas reais dos dois apps em desenvolvimento local, com dados fictícios (seção 5). Octopus: seis telas em paisagem (1440 px), três na lista. Fecha11: sete telas de celular (780 × 1688), três na lista, em fileira rolável no detalhe.
4. **Technologies:** 28 tecnologias novas, em categorias já existentes (seção 6); toda tecnologia de projeto consta na página com o projeto no contexto (SPEC-005). Resolve a pergunta Q4 da SPEC-014: a stack do Rondo entra em Technologies e na lista do projeto.
5. **SEO:** o sitemap passa de 44 para 48 páginas; metadados de lista e de detalhe por idioma.

Fora do escopo: card do Octopus no AI Lab; atualizar o currículo em PDF; alterar os repositórios.

## 3. Requisitos

| ID | Prioridade | Requisito |
|---|---|---|
| OCF-RF-01 | Must | A Home mostra quatro destaques (Octopus, Rondo, Fecha11, Reelix), com os mesmos textos da lista; FintaLab e Football Stat Analytics não aparecem nela. |
| OCF-RF-02 | Must | `/en/projects` e `/pt-BR/projetos` listam seis projetos na ordem da seção 2, cada um com `h2`. |
| OCF-RF-03 | Must | Os detalhes `/projects/octopus` e `/projects/fecha11` (pt-BR: `/projetos/...`) existem, com um `h1`, sete `h2` e link para o GitHub (`brunolucildo/octopus` e `brunolucildo/fecha11`). |
| OCF-RF-04 | Must | Os textos só afirmam o que o repositório sustenta: nenhum dos dois é apresentado como implantado ou lançado; os limites documentados nos repositórios aparecem em Current state. |
| OCF-RF-05 | Must | Nenhuma página dos dois projetos publica percentuais, números de avaliação ou de desempenho. |
| OCF-RF-06 | Must | As imagens têm texto alternativo e legenda nos dois idiomas, tamanho declarado, até 250 KB, e não mostram dado real, e-mail, chave nem caminho local. |
| OCF-RF-07 | Must | Technologies lista as tecnologias novas com ícone (de marca licenciado ou monograma), contexto e links para os projetos; a lista de tecnologias de cada projeto coincide com a de Technologies. |
| OCF-RF-08 | Must | Sitemap, testes e documentos que citam o número de páginas passam a citar 48. |

## 4. Conteúdo

Fontes lidas em 2026-12-18: Octopus: `README.md`, `.docs/ENTREGA.md`, `.docs/BUSINESS.md`, ADRs 0001, 0006, 0008, 0012, 0014, 0018, 0022 e 0023, `package.json` da API e do app. Fecha11: `README.md`, `.docs/BUSINESS.md`, `.docs/ARCHITECTURE.md`, `.docs/INFRASTRUCTURE.md`, `.docs/QA.md`, `.docs/ROADMAP.md`, ADRs 0003, 0013, 0014, 0020, 0022, 0024 e 0033, `web/package.json`. Os textos estão em `src/content/{en,pt-BR}/common.json` (`projects.items`, `projects.captions`, `projects.detail`).

| Projeto | Categoria | Estado | Observação |
|---|---|---|---|
| Octopus | Academic project | Concluded | Categoria e estado confirmados pelo Bruno em 2026-12-18. |
| Fecha11 | Personal project | In development | Repositório documenta hospedagem em planos gratuitos, mas não confirma implantação. |

## 5. Imagens

Capturadas em 2026-12-18 com Playwright em instâncias locais descartáveis (banco novo, agentes e pessoas fictícios; no Octopus as execuções são chamadas reais ao modelo). Registro em `public/images/CREDITS.md`.

- Octopus (`octopus-*.png`, 1440 × 900; `octopus-agents.png`, 1440 × 560): passos de uma execução, aprovação pendente, cadeia de agentes, busca na base de conhecimento, visão 3D ao vivo e lista de agentes. Chat com o roteador e agente pessoal ficaram de fora (dependem de chave e de role de banco não configurados no ambiente).
- Fecha11 (`fecha11-*.jpg`, 780 × 1688): Explorar, mapa, partida com local aproximado, partida com vaga confirmada, pedidos do organizador, chat da partida e estatísticas com emblemas. O geocoder de desenvolvimento só devolve coordenadas de São Paulo.

## 6. Tecnologias novas em Technologies

Backend: NestJS, Drizzle ORM, Hangfire, JWT. Bancos: PostGIS, Pinecone, Weaviate. Arquitetura: Modular monolith (também Reelix). IA: Gemini API, AI agents, Mastra, Vercel AI SDK, LangGraph.js, Model Context Protocol, Guardrails, Human approval (HITL), LLM evals. Frontend: React, Next.js, Tailwind CSS, MapLibre GL JS, Three.js. Ferramentas: Docker, GitHub Actions, Playwright, OpenTelemetry, Grafana, k6. Contextos acrescentados a itens existentes: C#, .NET, ASP.NET Core, Entity Framework Core, PostgreSQL, Redis, OpenAI API, RAG e TypeScript. Ícones: devicon 2.18.0 (MIT) para os de marca; monogramas para os demais.

## 7. Critérios de aceitação

Cobertos por `e2e/projects.spec.ts`, `home.spec.ts`, `technologies.spec.ts`, `assets.spec.ts`, `i18n.spec.ts`, `seo.spec.ts` e `a11y.spec.ts`.

## 8. Decisões registradas

| Data | Decisão | Origem |
|---|---|---|
| 2026-12-18 | Retirar dos destaques apenas na Home; os dois projetos continuam na lista de Projects. | Interpretação do pedido do Bruno |
| 2026-12-18 | Ordem da lista: destaques primeiro. | Decisão do agente, reversível |

## 11. Perguntas abertas

| ID | Pergunta | Default adotado |
|---|---|---|
| Q1 | O Octopus é um projeto acadêmico (da pós) ou pessoal? | Academic project (confirmado) |
| Q2 | Estado dos projetos | Octopus: Concluded (confirmado); Fecha11: In development (confirmado) |
| Q3 | Textos em inglês e português | Aprovados |
| Q4 | Card do Octopus no AI Lab | Não nesta SPEC (confirmado) |
