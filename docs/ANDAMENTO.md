# Andamento do Projeto — Frontend

Retrato do que já foi entregue, do que está em andamento e do que está planejado para a interface do VerdeAr.

- **Fonte:** projeto `VER` no Jira, cruzado com o `origin/main` do repositório.
- **Posição:** 01/11/2026.
- **Atualização:** manual. Ao concluir uma tarefa, mova a linha de seção e ajuste `ARQUITETURA.md` e `README.md` (ver `.agents/AGENTS.md`).

Legenda dos status do Jira: **Feito**, **Revisão** (code review), **Fazendo**, **A fazer**.

---

## 1. Resumo

| Épico | Status | Observação |
|---|---|---|
| VER-46 — Validações Iniciais | Feito | Levantamento de fluxos e validação das funcionalidades básicas. |
| VER-36 — Migração | Feito | Interface migrada do monolito para SPA independente. |
| VER-47 — Funcionalidades Finais e Qualidade | A fazer no Jira | 14 tarefas: 1 concluída (VER-17), 4 em andamento (VER-58, VER-62, VER-74 e VER-78) e 9 por iniciar. Destas, VER-51, VER-66 e VER-90 já têm subtarefas entregues ou em andamento. Há também o bug VER-108 aberto e o VER-118 (CLS) pronto para revisão. |

---

## 2. Implementado

### Migração do monolito (VER-36, épico concluído)

| Tarefa | Entrega |
|---|---|
| VER-38 | Login, cadastro (Cliente e Vendedor), perfil e configuração de frete. |
| VER-39 | Home pública, categorias, busca e painel de produtos do produtor rural. |
| VER-40 | Carrinho persistente, seletor de entrega e escolha de pagamento. |
| VER-41 | Checkout, histórico de compras e painel de pedidos do vendedor. |
| VER-44 | Auditoria de type safety, testes integrados e arquivamento do legado. |
| VER-45 | Dockerfile e deploy dos servidores de backend e frontend. |

### Já mergeadas no `main` (épico VER-47)

| Subtarefa | Entrega | Tarefa |
|---|---|---|
| VER-53 | Data loaders do React Router (Home, Carrinho, Checkout e Confirmação de Pedido), validação de UUID e RootErrorBoundary | VER-51 — Migração para data loaders |
| VER-68 | `ProductDetailPage` e subcomponentes da PDP (`/produtos/:id`): galeria, informações com avaliação, produtor, simulador de frete e barra de ações | VER-66 — Páginas de detalhe do produto |
| VER-76 | Autenticação por cookies HTTP-Only: remoção dos tokens do client-side, `withCredentials` e botão de logout | VER-74 — Blindagem de autenticação |
| VER-60 | Cliente Socket.io, `ChatInboxPage` e `ChatRoomPage`, stores do chat, badge de mensagens não lidas no Header e botão para conversar com o produtor na PDP | VER-58 — Mensagens e chat |

### CI/CD e testes automatizados (VER-17, concluída)

| Subtarefa | Entrega | Repositório |
|---|---|---|
| VER-98 | Endpoints `/health` e `/ready`, saída em falha de banco e `HEALTHCHECK` | Backend |
| VER-99 | Testes de integração do fluxo principal com Vitest e Supertest | Backend |
| VER-100 | Pipeline `ci.yml` e Dependabot | Backend |
| VER-101 | Swagger atualizado e rota única `/docs` | Backend |
| VER-102 | Pipelines `deploy.yml` e `monitoring.yml` e `docs/CICD.md` | Backend |
| VER-103 | Testes unitários e de componentes com Vitest e Testing Library | Frontend |
| VER-104 | Teste E2E do caminho feliz de compra com Playwright (inclui a correção da tela de pedido confirmado) | Frontend |
| VER-105 | Workflows de CI, deploy e monitoramento, Dependabot e `docs/CICD.md` | Frontend |
| VER-106 | QA: pipelines, deploy nos dois ambientes, monitoramento e Swagger | Os dois |
| VER-107 | Documentação: README, Arquitetura, Requisitos, Andamento, `.agents` e Notion | Os dois |

Resultado: os ambientes de **homologação** e **produção** estão no ar, com deploy automático depois do CI verde e monitoramento a cada 15 minutos (ver [CICD.md](CICD.md)). Os Pull Requests do Dependabot já mergeados atualizaram o TypeScript (7.0), o `@hookform/resolvers` (6.0), as ações do pipeline (`docker/*` e `upload-artifact`), o Nginx da imagem (1.29) e o grupo de dependências menores.

---

## 3. Em andamento

| Tarefa | Status | Frontend | Backend | QA |
|---|---|---|---|---|
| VER-58 — Mensagens e chat com WebSocket (Socket.io) | Fazendo | VER-60 Feito (no `main`); VER-113 **Revisão** (correção CT-20: campo de mensagem no teclado horizontal) | VER-59 Feito | VER-61 **Fazendo** |
| VER-62 — Endereços com CEP e autopreenchimento | Fazendo | VER-64 **Revisão** (branch `feat/VER-64-enderecos-com-cep`, ajustada para os schemas da VER-63) | VER-63 A fazer | VER-65 A fazer |
| VER-74 — Blindagem de autenticação com cookies HTTP-Only | Fazendo | VER-76 Feito (no `main`) | VER-75 Feito | VER-77 **Fazendo** |
| VER-78 — Avaliação pós-venda | Fazendo | VER-80 Feito | VER-79 Feito | VER-81 A fazer |
| VER-90 — Frete dinâmico com OpenRouteService e Leaflet | Fazendo | VER-92 **Revisão** (PR #50 com mapa interativo Leaflet dinâmico no desktop/celular, configuração de frete fixo vs. por distância com mapa no painel do vendedor, correção de nulos no simulador e retry no carrinho/checkout) | VER-91 Feito | VER-93 A fazer |
| VER-66 — PDP | A fazer (o Jira não atualizou a tarefa) | VER-68 Feito (no `main`) | VER-67 Feito | VER-69 A fazer |
| VER-51 — Data loaders do React Router | A fazer (a tarefa; frontend 100% entregue no VER-53) | VER-53 Feito | VER-52 A fazer | VER-54 A fazer |
| VER-94 — Painel do vendedor e workflow de pedidos | Fazendo | VER-96 **Revisão** (branch `feat/VER-96-detalhe-pedido-ajuste-consentimento`, ainda sem merge) | VER-95 Feito | VER-97 A fazer |
| VER-55 — `errorElement` geral e 404 | A fazer (a tarefa; o frontend já foi entregue) | VER-56 **Revisão** (branch `feat/VER-56-error-boundary-pagina-404`, ainda sem merge) | — | VER-57 A fazer |
| VER-86 — Imagens na Cloudflare R2 | Fazendo | VER-88 **Revisão** (branch `feat/VER-88-upload-imagens-r2`, upload direto com presigned URL e `ImageUploadDropzone`) | VER-87 A fazer | VER-89 A fazer |
| VER-115 — Recuperação de senha por e-mail | Fazendo | VER-121 **Revisão** (link no login, páginas `/esqueci-senha` e `/redefinir-senha`, schemas, forms e testes) | VER-120 Feito | VER-122 A fazer |
| VER-48 — Subcomponentização e reutilizações no frontend | Fazendo | VER-49 Feito (no `main`) | — | VER-50 A fazer |
| VER-70 — Perfil público do produtor | Fazendo | VER-72 Feito (no `main`) | VER-71 Feito | VER-73 A fazer |
| VER-82 — E-mails transacionais com Resend | Fazendo | VER-84 **Revisão** (branch `feat/VER-82-email-feedback-notices`, aviso de e-mail na `OrderSuccessPage` e `WelcomeEmailBanner` pós-cadastro) | VER-83 Feito | VER-85 A fazer |

---

## 4. Planejado (A fazer)

*Todas as tarefas planejadas do épico VER-47 no frontend já foram iniciadas ou entregues.*

---

## 5. Pendências conhecidas

- **VER-119 (bug, frontend, Revisão):** pedido concluído ou cancelado não avisava o Vendedor nem o Cliente de que não podia ser alterado (CT-05); a API já bloqueava a mudança. Corrigido na branch `fix/VER-119-aviso-pedido-status-final`: o componente `FinalStatusNotice` aparece na seção "Ações" do detalhe do pedido, no card da lista do vendedor e no card de Minhas Compras, com textos de `getFinalStatusNotice` (`lib/sale-status.ts`). Depois do merge, retirar este item.
- **VER-118 (bug, frontend, pronto para revisão):** CLS de 0,11 (com pico de 0,54) na Home e no detalhe do produto (CT-11). Corrigido na branch `fix/VER-118-cls-home-e-produto`: fonte de reserva "Roboto Fallback" (Arial com métricas ajustadas à Roboto) no `index.css`, `width`/`height` no logo do Header e do Footer, e a Home deixa de desmontar contador e paginação durante a navegação, mostra os filtros pendentes já no clique e só exibe esqueletos quando o destino é a própria vitrine. Medido com Slow 4G e sem cache: CLS entre 0,0010 e 0,0018 nas duas páginas (build e dev, com login) e 0 na navegação da vitrine (RNF-25). Depois do merge, retirar este item.
- **VER-114 (bug, frontend, Pronto para revisão):** sistema não retornava ao produto selecionado após login (CT-01). Corrigido na branch `fix/VER-114-retorno-produto-pos-login`: `LoginForm.tsx` e `Login.tsx` passam a respeitar `location.state.from` (seja como string ou objeto `Location`) com navegação `{ replace: true }`, `Home.tsx` passa a enviar a rota do produto selecionado (`/produtos/${product.id}`) ao adicionar item sem autenticação, e `RegisterForm.tsx` e `Register.tsx` preservam o estado e suportam retorno à rota de origem no cadastro.
- **VER-113 (bug, frontend, Revisão):** campo de mensagem do chat ficava oculto pelo teclado virtual na orientação horizontal do celular (CT-20). Corrigido na branch `fix/VER-113-campo-mensagem-teclado-horizontal` com hook `useVisualViewport`, variante Tailwind `@custom-variant short-landscape`, chat fullscreen em telas baixas e botões com área de toque mínima de 44 px (RNF-10), sem regressões em desktop ou telas verticais.
- **VER-108 (bug, backend, A fazer):** os endpoints de chat expõem o hash da senha, o CPF, o e-mail e o telefone do outro participante da conversa. Precisa ser corrigido antes de o chat ser considerado concluído (VER-58).
- **VER-112 (bug, Revisão, branch `fix/VER-112-mensagens-apos-reconexao`, ainda sem merge):** mensagens recebidas durante uma queda de conexão só apareciam ao sair e entrar de novo na conversa (CT-16). O servidor não reenvia o `new_message` perdido; na reconexão, o `chat.store` agora entra de novo nas salas e então busca as 50 mensagens mais recentes das conversas já carregadas, mescladas por `id` (também atualiza o ✓✓), e marca a conversa aberta como lida. Uma queda com mais de 50 mensagens recebidas recupera só as 50 mais recentes até a conversa ser reaberta. Depois do merge, retirar este item.
- A busca mobile do Header aponta para `/produtos/busca`, que não existe e hoje mostra a página 404 (VER-56). Nenhuma tarefa cobre a busca.
- O `POST /vendas/checkout` devolve a entidade crua da venda, diferente do `GET /vendas/:id`. A tela de pedido confirmado contorna isso buscando o pedido pelo ID. A correção é do backend e ainda não tem tarefa.

---

## 6. Impacto previsto na arquitetura

Quando as tarefas abaixo forem entregues, revise estas partes de `ARQUITETURA.md` e `REQUISITOS.md`:

| Tarefa | O que muda na documentação |
|---|---|
| VER-58 | A VER-60 já está no `main`, mas `ARQUITETURA.md` e `REQUISITOS.md` ainda tratam o chat como em desenvolvimento. Documentar as rotas `/chat`, os stores, o cliente Socket.io e a sincronização de mensagens na reconexão (VER-112), remover o item das rotas órfãs e atualizar o RF-70 a RF-73 depois da QA (VER-61). |
| VER-74 | A VER-76 já está no `main`. Depois da QA (VER-77), confirmar a descrição do `auth.store`, do `api.ts` e da restauração de sessão, e atualizar o RNF-03. |
| VER-78 | Novos componentes de avaliação e exibição de reputação. Remover o item "sem tela". |
| VER-55 | A VER-56 já documentou a rota `*`, a `NotFoundPage` e o `RootErrorBoundary` revisado em `ARQUITETURA.md` e marcou o RF-80 como implementado. Depois da QA (VER-57), retirar o "QA pendente" do RF-80. |
| VER-62 | Formulários de endereço com CEP e consulta ao ViaCEP (VER-64 em revisão). |
| VER-70 | A VER-72 já documentou a rota pública `/vendedores/:id`, `ProducerProfilePage` e `src/components/producer/` em `ARQUITETURA.md` e `README.md`, e atualizou o RF-17 em `REQUISITOS.md`. Depois da QA (VER-73), retirar o "QA pendente". |
| VER-86 | Upload de imagens direto no Cloudflare R2 via Presigned URLs (`ImageUploadDropzone` e `upload.service.ts` em `ProductFormDialog`). Entregue no frontend pela VER-88. |
| VER-90 | Mapa com Leaflet, nova dependência e nova regra de exibição do frete. |
| VER-94 | A VER-96 já documentou a página de detalhe, o workflow e o ajuste em `ARQUITETURA.md` e o RF-52 a RF-56 em `REQUISITOS.md`. Depois da QA (VER-97), confirmar os estados; quando a VER-92 entrar, trocar o endereço pelo mapa no detalhe e fechar o RF-54. |
| VER-48 | A VER-49 já documentou `src/components/common/` e `AccountTabsNav` em `ARQUITETURA.md` e atualizou o RF-81 e o RNF-11 em `REQUISITOS.md`. Depois da QA (VER-50), retirar o "QA pendente". |

---

## 7. Documentos relacionados

- [REQUISITOS.md](REQUISITOS.md) — o que o sistema deve fazer, com o estado de cada requisito.
- [ARQUITETURA.md](ARQUITETURA.md) — como o sistema está estruturado hoje.
- [CICD.md](CICD.md) — pipelines de CI, deploy e monitoramento.
- [GITFLOW.md](GITFLOW.md) — fluxo de branches e Pull Requests.
- [README.md](../README.md) — setup e scripts.
