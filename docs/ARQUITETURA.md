# Arquitetura do Frontend — VerdeAr

Este repositório (`VerdeAr/frontend`) contém a Single Page Application (SPA) do VerdeAr, que substitui a camada de visualização do monolito legado [`VerdeAr/Verdear`](https://github.com/VerdeAr/Verdear). A interface é responsiva e mobile-first. A API consumida é o repositório irmão [`VerdeAr/backend`](https://github.com/VerdeAr/backend).

O VerdeAr é um marketplace que conecta produtores familiares e orgânicos (**Vendedores**) a consumidores (**Clientes**). A jornada de cada perfil está descrita no Notion, na página *VerdeAr — Visão Geral do Produto*.

---

## 1. Status da migração do monólito

Telas e fluxos já disponíveis:

| Área | O que existe |
|---|---|
| Autenticação | Login e Cadastro (com papel Cliente ou Vendedor e campos de produtor rural), recuperação e redefinição de senha por e-mail, edição de dados, troca de senha. |
| Vitrine pública | Home com banner rotativo, busca, filtro por categoria e paginação. Acessível sem login. |
| Detalhe do produto (PDP) | Página pública `/produtos/:id`, aberta ao clicar no card do produto. Mostra galeria, nome, preço, estoque, descrição, média e quantidade de avaliações, card do produtor, simulador de frete e barra de ações (quantidade e adicionar ao carrinho). |
| Carrinho | Itens, resumo de valores e seletor de entrega (**Entrega** com frete ou **Retirada**), sincronizados com a API. |
| Checkout | Resumo, endereço de entrega, forma de pagamento e tela de pedido confirmado com instruções. |
| Minhas Compras | Histórico de compras do usuário logado e avaliação de pedidos finalizados via modal interativo. |
| Avaliações | Avaliação de compras concluídas com estrelas (`StarRatingInput`), feedback semântico e exibição de reputação nos cards da vitrine e do produtor. |
| Painel do vendedor | Dentro de Minha Conta: Pedidos Recebidos, Meus Produtos (cadastro, edição, ativar/desativar e upload de foto para a R2) e Frete e Entrega (taxa fixa ou por km, com a origem marcada no mapa). Detalhe do pedido em `/vendedor/pedidos/:id`, com linha do tempo, avanço de etapas e proposta de ajuste. |
| Perfil público do produtor | Página pública `/vendedores/:id` com história da fazenda, reputação, avaliações e produtos ativos. |
| Chat | Caixa de entrada (`/chat`) e conversa (`/chat/:id`) em tempo real com Socket.io, com indicador de digitação, confirmação de leitura, contador de não lidas no Header e recuperação de mensagens após queda de conexão. |
| Erros e 404 | `RootErrorBoundary` para falhas de rota e de carregamento, e `NotFoundPage` para rotas inexistentes. |

Única rota órfã conhecida: o botão de busca do Header em telas pequenas aponta para `/produtos/busca`, que não existe e cai na página 404 (ver a seção 10).

---

## 2. Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Build e dev server | Vite 8 + npm |
| Linguagem | TypeScript 6 |
| UI | React 19 (`StrictMode`) |
| Estilização | Tailwind CSS v4 (plugin `@tailwindcss/vite`) e `tw-animate-css` |
| Componentes | shadcn (`components.json`) sobre `@base-ui/react`, `class-variance-authority` e `lucide-react` |
| Roteamento | React Router 8 em data mode (`createBrowserRouter` com loaders) |
| Formulários | React Hook Form + Zod + `@hookform/resolvers` |
| Estado global | Zustand (`auth` e `cart`; nenhum dos dois guarda o token) |
| HTTP | Axios com `withCredentials: true` (sessão por cookie HTTP-Only) |
| Documentos | `cpf-cnpj-validator` |
| Datas | `date-fns` |
| Mapas e Rotas | Leaflet.js, `react-leaflet`, OpenStreetMap e OpenRouteService API |
| Qualidade | Biome |
| Testes | Vitest + Testing Library (unidade e componentes) e Playwright (E2E) |
| Git hooks | Husky + Commitlint |
| Container | Docker multi-stage com Nginx Alpine |
| CI/CD | GitHub Actions (`.github/workflows/`), imagem no GHCR e Dependabot. Ver [CICD.md](CICD.md) |

Alias de importação: `@/*` aponta para `src/*` (configurado no `vite.config.ts` e no `tsconfig.app.json`).

---

## 3. Visão de sistema

```mermaid
flowchart LR
    U[Navegador] --> N[Nginx<br/>arquivos estáticos da SPA]
    U -- "Axios withCredentials<br/>cookie HTTP-Only" --> A[Backend VerdeAr<br/>VITE_API_BASEURL]
    A --> D[(PostgreSQL)]
```

O frontend é 100% estático. Em produção, o Nginx serve o `dist/` e todas as rotas desconhecidas voltam para o `index.html`, o que permite ao React Router resolver o caminho. A URL da API é fixada **no build** pela variável `VITE_API_BASEURL`; por isso o pipeline de deploy constrói uma imagem por ambiente, cada uma com a `API_BASE_URL` do seu GitHub Environment.

### Ambientes

| Ambiente | Branch | Aplicação | API consumida |
|---|---|---|---|
| Homologação | `main` | `APP_BASE_URL` do Environment `homologacao` | `API_BASE_URL` do Environment `homologacao` |
| Produção | `prod` | `APP_BASE_URL` do Environment `producao` | `API_BASE_URL` do Environment `producao` |

O merge na `main` publica e implanta a homologação; o merge na `prod` faz o mesmo na produção. Os dois só ocorrem com o CI verde. O workflow de monitoramento confere se a aplicação de cada ambiente responde. Os detalhes estão em [CICD.md](CICD.md).

> Os ambientes do segundo semestre de 2026 (`verdear-dev.pedmesa.com.br` e `verdear.pedmesa.com.br`) foram desligados no encerramento, e o agendamento do monitoramento está desativado até haver ambientes novos.

---

## 4. Estrutura de pastas

```
src/
├── main.tsx            # Entrada: StrictMode e RouterProvider
├── index.css           # Tailwind e tokens de tema
├── components/
│   ├── account/        # AccountTabsNav, dados cadastrais, senha, frete do vendedor e histórico de compras
│   ├── auth/           # LoginForm, RegisterForm, ForgotPasswordForm, ResetPasswordForm, ProtectedRoute e RoleRoute
│   ├── cart/           # CartItemList, CartItemRow, CartSummary, DeliverySelector, CartBadge
│   ├── catalog/        # ProductGrid, ProductCard, CategorySelector, SearchBar, HeroBannerCarousel
│   ├── checkout/       # CheckoutSummaryCard, DeliveryAddressCard, PaymentMethodSelector, OrderItemsList
│   ├── common/         # Componentes compartilhados (PaginationControls, QuantitySelector, EmptyState, DeliveryRouteMap e reexportação de ConfirmDialog)
│   ├── layout/         # RootLayout, Header, Footer e RootErrorBoundary
│   ├── orders/         # SaleStatusBadge, OrderDetailHeader, OrderStatusTimeline, OrderQuickActions, OrderCustomerCard, SellerOrderItemsList, OrderAdjustmentDialog, FinalStatusNotice
│   ├── pdp/            # ProductGallery, ProductHeaderInfo, ProductSellerCard, ProductShippingSimulator, ProductActionsBar
│   ├── producer/       # ProducerHero, ProducerStoryCard, ProducerProductGrid, ProducerReviewsSection, ProducerContactActions
│   ├── seller/         # Catálogo, formulário de produto e gestão de pedidos do produtor
│   └── ui/             # Primitivos (Button, Card, Dialog, ConfirmDialog, Input, Select, Switch, Badge, Skeleton...)
├── hooks/              # useVisualViewport (monitoramento de viewport visual e teclado virtual no mobile)
├── lib/                # api.ts (Axios), api-error.ts, route-error.ts, formatters.ts, masks.ts, sale-status.ts, sale-adjustment.ts e utils.ts
├── pages/              # Home, ProductDetailPage, ProducerProfilePage, Login, Register, ForgotPasswordPage, ResetPasswordPage, CartPage, CheckoutPage, OrderSuccessPage, AccountSettingsPage, SellerOrderDetailPage, NotFoundPage
├── router/             # routes.tsx (árvore de rotas) e loaders.ts (dados da Home, do produto, do perfil do produtor, do carrinho e do pedido do vendedor)
├── schemas/            # Schemas Zod: adjustment, auth, chat, person, product, review
├── services/           # Uma função por chamada à API, tipada
├── stores/             # auth.store.ts e cart.store.ts
└── types/              # auth, cart, catalog, producer, review, sale e models
```

Outros arquivos relevantes: `public/images/` (logos e banners), `nginx.conf`, `Dockerfile`, `components.json`, `biome.json`, `.husky/`, `playwright.config.ts` e `e2e/` (testes de ponta a ponta com Playwright e seus helpers).

---

## 5. Roteamento e acesso

Definido em `src/router/routes.tsx`, todas sob `RootLayout`:

| Caminho | Página | Acesso |
|---|---|---|
| `/` | Home (loader `homeLoader`) | Público |
| `/login` | Login | Público (logado é redirecionado para `/`) |
| `/cadastro` | Cadastro | Público (logado é redirecionado para `/`) |
| `/esqueci-senha` | Solicitação de recuperação de senha (`ForgotPasswordPage`) | Público (logado é redirecionado para `/`) |
| `/redefinir-senha` | Redefinição de senha com token (`ResetPasswordPage`) | Público (funciona logado ou deslogado) |
| `/produtos/:id` | Detalhe do produto (loader `productDetailLoader`) | Público |
| `/vendedores/:id` | Perfil público do produtor (`ProducerProfilePage`, loader `producerProfileLoader`) | Público |
| `/minha-conta` | Minha Conta | Logado |
| `/carrinho` | Carrinho (loader `cartLoader`) | Logado |
| `/checkout` | Checkout (loader `checkoutLoader`) | Logado |
| `/pedido-confirmado/:id` | Confirmação do pedido (loader `orderSuccessLoader`) | Logado |
| `/vendedor/pedidos/:id` | Detalhe do pedido do vendedor (loader `sellerOrderDetailLoader`) | Somente Vendedor (`RoleRoute`) |
| `*` | Página 404 (`NotFoundPage`), último filho de `/` | Público |

- **`RootErrorBoundary`** atua como `errorElement` na rota raiz e captura falhas de loader e de componente, em tela cheia (o próprio layout pode ter falhado). O texto vem de `lib/route-error.ts` (`getRouteErrorContent`), que classifica respostas do roteador e erros do Axios em 404, 401 (botão "Entrar"), 403, 5xx e erro genérico. O texto técnico do erro nunca aparece na tela, só no `console.error`, e "Recarregar Página" só aparece em falha de servidor ou erro desconhecido.
- **Página 404:** a rota `*` mostra a `NotFoundPage` dentro do `RootLayout`, com Header e Footer, o endereço acessado, "Voltar para a vitrine" e, quando há histórico, "Voltar à página anterior".
- **`ProtectedRoute`** envolve as rotas privadas e redireciona o visitante para `/login`, guardando a origem em `state.from`.
- **Proteção de sessão nos loaders:** `cartLoader`, `checkoutLoader`, `orderSuccessLoader` e `sellerOrderDetailLoader` checam a sessão antes de consultar a API, evitando requisições desnecessárias que retornariam 401 enquanto o `ProtectedRoute` atua. O `sellerOrderDetailLoader` também confere o papel de vendedor, porque o loader roda antes do `RoleRoute`.
- **`RoleRoute`** restringe por papel. Hoje envolve só `/vendedor/pedidos/:id` (`allowedRoles={["VENDEDOR"]}`): visitante vai para `/login` e cliente logado volta para `/`. As demais funções de vendedor continuam em abas de Minha Conta (abaixo), e a validação definitiva é do backend.
- **Erros do detalhe do pedido:** o `sellerOrderDetailLoader` devolve `errorStatus` (403 para pedido sem produtos do vendedor, 404 para pedido inexistente ou ID que não é UUID), e a página mostra uma mensagem amigável com "Voltar aos pedidos"; "Tentar novamente" (`useRevalidator`) só aparece em falha de rede ou servidor.
- **Minha Conta** usa abas controladas pelo parâmetro `?aba=`. O valor é normalizado e aceita sinônimos em português e inglês: `profile`, `purchases`/`compras`, `security`/`seguranca`, e as exclusivas de vendedor `orders`/`pedidos`, `products`/`produtos` e `shipping`/`frete`. As abas de vendedor só aparecem quando `user.role === "VENDEDOR"`.
- **Home pública:** adicionar um produto ao carrinho sem login leva ao `/login` com a origem salva.

### Filtros da Home na URL
O estado de busca vive na query string, o que torna a vitrine compartilhável e funciona com o botão voltar:

| Parâmetro | Uso |
|---|---|
| `categoria` | ID da categoria |
| `q` | Termo de busca |
| `pagina` | Página atual (12 produtos por página) |

O `homeLoader` lê esses parâmetros e busca categorias e produtos em paralelo. O parâmetro `categoria` é validado como UUID; se inválido, é desconsiderado e a vitrine completa é listada sem erro 400. Os parâmetros de consulta são enviados sem duplicidade (`category_id`, `search`, `page`, `limit` e `disponivel`). Em caso de falha, retorna listas vazias com uma mensagem de erro em vez de quebrar a página.

### Detalhe do produto (`/produtos/:id`)
- O `productDetailLoader` busca o produto (`GET /produtos/:id`) e os bairros (`GET /bairros`) em paralelo. Se os bairros falharem, a página abre mesmo assim com a lista vazia.
- Se o produto não existir, estiver inativo ou esgotado, a própria página exibe o estado "Produto não encontrado" com o botão de voltar ao catálogo. Não há redirecionamento.
- `ProductHeaderInfo` mostra `average_rating` e `review_count` vindos da API; sem avaliações, exibe "Novo" e "Ainda sem avaliações".
- `ProductActionsBar` tem o seletor de quantidade (de 1 até o estoque) e o botão de adicionar à sacola. Sem login, o visitante é enviado ao `/login` e volta para o produto depois.
- `ProductSellerCard` mostra o nome da fazenda, o responsável, a descrição do produtor (com texto padrão quando faltam dados) e o link para o perfil público (`/vendedores/:id`).
- `ProductShippingSimulator`: permite simular o frete na PDP por CEP (com máscara `00000-000`) informando o `seller_id` do produtor, chamando `POST /frete/calcular-rota` (`frete.service.ts`). O valor exibido corresponde ao cálculo da API para entrega (`shipping_cost`, suportando frete fixo ou frete dinâmico por km) ou "Retirada na Propriedade Rural: Grátis". Trata erros da API como 422 (exibindo a mensagem real devolvida pelo backend), alerta de fora do raio (`FORA_DO_RAIO`) e indisponibilidade com retry. Exibe o trajeto no mapa Leaflet sob demanda apenas quando há traçado de rota (`route`).

### Perfil público do produtor (`/vendedores/:id`)
- Rota pública fora de `ProtectedRoute`, usando o mesmo caminho plural do endpoint `GET /vendedores/:id` (`producerService.getPublicProfile`).
- O `producerProfileLoader` valida `:id` como UUID (lançando `Response` 404 para IDs inválidos) e busca em paralelo o perfil público e os depoimentos (`reviewService.getReviewsBySeller`, com fallback `[]`). Falhas ou 404 caem no `RootErrorBoundary`.
- Exibe apenas dados públicos (nome da fazenda, responsável, bairro/cidade/UF, "Produtor desde", vendas concluídas, reputação média, história, produtos ativos e avaliações), nunca dados pessoais.
- O botão "Conversar com o produtor" usa `startChat({ seller_id })`, redireciona visitantes deslogados para `/login` com `state.from` e fica oculto quando o usuário logado acessa o próprio perfil.

---

## 6. Estado global e dados

### `auth.store` (Zustand)
- Guarda apenas os dados do usuário (`user`) e `isAuthenticated`. **O token JWT nunca é lido, gravado nem persistido pelo frontend**: `localStorage`, `sessionStorage` e `document.cookie` não contêm token.
- `login` e `register` chamam a API, que grava o JWT em um cookie `HttpOnly` na resposta. O store só recebe o usuário.
- A sessão é restaurada validando o cookie no backend (`GET /auth/me`), e não lendo dados locais.
- `logout` chama `POST /auth/logout`, para o servidor limpar o cookie, e zera o estado. Também é disparado automaticamente em respostas 401.

### `cart.store` (Zustand, sem persistência)
- A fonte da verdade do carrinho é o **backend**. O store guarda o último `CartResponse` e recarrega após cada operação.
- `RootLayout` chama `fetchCart` sempre que o usuário está autenticado.
- Expõe ações (`addItem`, `updateQuantity`, `removeItem`, `clearCart`, `setDeliveryType`, `setPaymentMethod`) e seletores atômicos (`selectCartItems`, `selectCartTotal`, `selectDeliveryType` etc.) para evitar re-renderizações desnecessárias.
- Subtotal, frete e total vêm calculados pela API; o frontend só exibe.

### `chat.store` (Zustand)
- Guarda as conversas, as mensagens carregadas, o contador de não lidas e o estado da conexão do Socket.io (`services/socket.service.ts`).
- Na reconexão, entra de novo nas salas e busca as mensagens mais recentes das conversas já carregadas, porque o servidor não reenvia eventos perdidos durante a queda.

### Camada de serviços
`src/services/` concentra as chamadas HTTP, uma função por endpoint ou integração externa: `auth`, `cart`, `catalog`, `cep`, `chat` e `socket` (Socket.io), `frete` (`frete.service.ts` para cálculo de rotas e coordenadas GeoJSON via backend), `neighborhood`, `producer`, `review`, `sale`, `seller-products` e `upload`. Páginas e componentes não chamam o Axios diretamente. Para integrações externas ou uploads binários para terceiros (como a consulta ao ViaCEP em `cep.service.ts` e o upload binário direto para a Cloudflare R2 em `upload.service.ts`), é utilizado cliente Axios desacoplado, sem os interceptores de autenticação interna nem envio de cookies de sessão da aplicação (evitando que cabeçalhos ou cookies desnecessários invalidem a assinatura SigV4 de Presigned URLs do S3/R2).

### Cliente HTTP (`lib/api.ts`)
- `baseURL` vem de `VITE_API_BASEURL`; se vazia, usa `http://localhost:3000`. Timeout de 15 s.
- **`withCredentials: true`:** o navegador envia o cookie de sessão automaticamente em toda requisição. Não existe interceptor que monte o cabeçalho `Authorization`.
- **Interceptor de resposta:** em 401, dispara o logout registrado pelo `auth.store`.
- **Não há refresh token.** A sessão dura o tempo de validade do JWT (7 dias); depois disso o usuário precisa entrar de novo.
- **Mesmo site:** como o cookie é `SameSite`, o frontend e a API devem ser servidos no mesmo site (por exemplo, subdomínios do mesmo domínio). Em domínios totalmente diferentes, o cookie precisaria de `SameSite=None; Secure`, e a origem do frontend deve estar em `CORS_ORIGIN` do backend.

---

## 7. Formulários e validação

- Formulários usam React Hook Form com schemas Zod de `src/schemas/` (`auth`, `person`, `product`).
- CPF e CNPJ são validados com `cpf-cnpj-validator`; máscaras de entrada (incluindo CEP `00000-000` via `maskCep`) ficam em `lib/masks.ts` e formatadores de moeda e data em `lib/formatters.ts`.
- **Endereçamento estruturado com ViaCEP (VER-64):** O componente `ZipCodeInput` formata o CEP e dispara busca automática ao atingir 8 dígitos. Nos formulários de cadastro (`RegisterForm`) e edição de perfil (`ProfileDataForm`), o retorno preenche imediatamente logradouro, bairro, cidade e UF, substituindo a restrição de bairros pré-cadastrados por endereçamento completo nacional. O card de entrega no checkout (`DeliveryAddressCard`) formata e apresenta os dados de forma legível e completa.
- **Upload seguro de imagens na Cloudflare R2 (VER-88):** O componente `ImageUploadDropzone` (`src/components/ui/ImageUploadDropzone.tsx`) permite envio de fotos com drag-and-drop, preview instantâneo na memória do navegador e indicador de progresso em tempo real. O upload é feito diretamente do frontend para o Cloudflare R2 através de Presigned URLs (`upload.service.ts`), sem trafegar arquivos pesados pelo servidor da API Node.js. O componente valida tamanho (máx 5MB) e formato (JPG, PNG, WebP) antes do envio e está integrado ao formulário de produtos (`ProductFormDialog`).
- Regras equivalentes são reaplicadas no backend, que é a autoridade final. O frontend valida para dar resposta imediata ao usuário.
- Erros da API chegam em `response.data.message`, exibido no formulário ou no resumo do checkout.

---

## 8. Fluxos principais

### Compra
```mermaid
sequenceDiagram
    actor C as Cliente
    participant F as Frontend
    participant A as API
    C->>F: Adiciona produto (Home)
    F->>A: POST /carrinho/itens
    A-->>F: Carrinho atualizado
    C->>F: Escolhe Entrega ou Retirada
    F->>A: POST /carrinho/entrega
    C->>F: Checkout, forma de pagamento
    F->>A: POST /vendas/checkout
    A-->>F: Venda criada (ABERTA)
    F->>C: /pedido-confirmado/:id
```

Antes de finalizar uma **Entrega**, o checkout exige endereço cadastrado no perfil do cliente. A forma de pagamento padrão sugerida é PIX.

### Gestão do vendedor
Em Minha Conta, o vendedor cadastra e edita produtos (`/vendedor/produtos`), ativa ou desativa anúncios, acompanha pedidos (`/vendedor/pedidos`) e define a modalidade de frete (fixo ou calculado por distância com marcação da propriedade rural no mapa em `/pessoa/frete`). O Header mostra um atalho para os pedidos com o contador de pendentes (`/vendedor/pedidos/pendentes/count`), carregado uma vez ao montar o Header. O contador soma os pedidos Recebidos e Em preparação.

### Workflow do pedido e ajuste com consentimento (VER-94)

Cada card de pedido leva à página `/vendedor/pedidos/:id` (`GET /vendedor/pedidos/:id`), que mostra cabeçalho, linha do tempo (`status_history`), dados do cliente, itens do vendedor e ações rápidas.

| Status | Rótulo | Próximas ações do vendedor |
|---|---|---|
| `ABERTA` | Recebido | Iniciar preparação, Concluir pedido, Propor ajuste, Cancelar |
| `EM_PREPARACAO` | Em preparação | Saiu para entrega (Entrega) ou Confirmar retirada (Retirada), Propor ajuste, Cancelar |
| `A_CAMINHO` | A caminho (só Entrega) | Confirmar entrega |
| `AGUARDANDO_APROVACAO_CLIENTE` | Aguardando cliente | Só cancelar; o pedido para até o cliente responder |
| `FINALIZADA` / `CANCELADA` | Concluído / Cancelado | Nenhuma (status finais); aparece o aviso de que o pedido não pode ser alterado |

- As regras de exibição ficam em `lib/sale-status.ts`, espelhando a máquina de estados do backend (`services/sale-status.ts`), que continua sendo a autoridade. O avanço usa `PATCH /vendas/:id/status`.
- **Aviso de status final (`FinalStatusNotice`, VER-119):** em pedido `FINALIZADA` ou `CANCELADA`, o detalhe do pedido (seção "Ações"), o card da lista do vendedor e o card de Minhas Compras mostram um aviso (`role="status"`) de que o pedido não pode mais ser alterado. Os textos, com versão para Vendedor e Cliente, vêm de `getFinalStatusNotice` em `lib/sale-status.ts`.
- **Proposta de ajuste (`OrderAdjustmentDialog`):** o vendedor informa a nova quantidade ou peso de cada item (até 3 casas) e o motivo (até 500 caracteres). O modal mostra a prévia do novo total (`lib/sale-adjustment.ts`), envia só os itens alterados para `POST /vendedor/pedidos/:id/propor-ajuste` e não muda o preço unitário. Nada muda no pedido até o cliente aceitar.
- **Resposta do cliente (`AdjustmentApprovalBanner`):** em Minhas Compras, a compra em `AGUARDANDO_APROVACAO_CLIENTE` mostra o motivo, os valores antigos e novos e os botões "Aceitar Ajuste" e "Cancelar Pedido" (`POST /vendas/:id/responder-ajuste`). Recusar cancela o pedido inteiro e pede confirmação. Uma trava síncrona impede que o duplo clique envie duas respostas, e um 409 da API (proposta já respondida) aparece como mensagem.
- Os erros da API são lidos por `lib/api-error.ts` (`getApiErrorStatus` e `getApiErrorMessage`), que usam a mensagem do `ErrorResponse` do backend. Como não há biblioteca de toast, a confirmação das ações aparece na própria tela (`role="status"` ou `role="alert"`).

---

## 9. Diretrizes arquiteturais

1. **Mobile-first:** layouts criados para 375–430 px e ampliados com `sm:`, `md:` e `lg:`; áreas de toque com no mínimo 44 px (`h-11 w-11`).
2. **Páginas orquestradoras:** `src/pages/` apenas compõe componentes; formulários e listas complexas ficam em componentes próprios por domínio.
3. **Componentes por domínio:** cada pasta de `components/` tem um `index.ts` que reexporta o que é público.
4. **Dados via loaders e stores:** dados de rota entram por loaders; estado compartilhado por Zustand; chamadas HTTP só em `services/`.
5. **Type safety:** `any` é proibido. O `tsconfig.app.json` ativa `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` e `erasableSyntaxOnly` (sem `enum` ou `namespace`; use uniões de strings).
6. **Qualidade:** `npm run check` (`tsc -b` + Biome com `--error-on-warnings`) e `npm test` (Vitest + Testing Library) devem passar antes de abrir PR. Mudanças no fluxo de compra também passam pelo `npm run test:e2e` (Playwright). `npm run format` corrige o estilo.
7. **Idioma:** textos de interface, comentários e rotas em português do Brasil.
8. **Estabilidade visual (RNF-25, VER-118):** o texto usa `"Roboto Variable", "Roboto Fallback", sans-serif`. A "Roboto Fallback" (em `index.css`) é a Arial com `size-adjust` e métricas ajustadas para ocupar o mesmo espaço da Roboto enquanto a fonte web carrega; se trocar a fonte, recalibre essa face. Imagens fora de caixas de proporção fixa levam `width` e `height` intrínsecos. Durante o carregamento de um loader, mantenha montados os blocos que já ocupam espaço (contador, paginação), escondendo com `invisible` ou desativando, em vez de desmontá-los.

---

## 10. Limitações conhecidas

- **O E2E depende da `main` do backend.** O job E2E do CI baixa o repositório do backend e sobe a API real; uma mudança incompatível lá pode quebrar o E2E do frontend. A versão pode ser fixada com a variável `E2E_BACKEND_REF` (ver [CICD.md](CICD.md)).
- **O `POST /vendas/checkout` devolve a entidade crua da venda** (pagamento como objeto, itens sem `product_name`), diferente do `GET /vendas/:id`. Por isso a tela de pedido confirmado busca o pedido pelo ID em vez de usar a resposta do checkout. Corrigir na origem é tarefa do backend.
- **Rota órfã:** `/produtos/busca` é linkada na busca mobile do Header, mas não existe e cai na página 404 (sugerido como próximo passo no `ANDAMENTO.md`).
- **Cálculo de frete e rotas:** o frontend não realiza cálculos matemáticos de distância/frete nem armazena credenciais do OpenRouteService (ORS) ou coordenadas de produtores. Todos os valores de frete (`shipping`, `shipping_details` com `shipping_cost`, `distance_km`, `duration_min`, `within_radius`, `origin` e `route`), totais e polilinhas GeoJSON vêm exclusivamente da API (`GET /carrinho` e `POST /frete/calcular-rota`). Carrinho e checkout não chamam o endpoint de calcular rota desnecessariamente; consomem os dados já calculados e presentes em `shipping_details`. O mapa Leaflet é carregado sob demanda via `React.lazy` (`DeliveryRouteMap`) e só é renderizado quando há rota traçada (frete fixo não exibe o mapa). Em modalidade Entrega, o carrinho e o checkout bloqueiam a finalização quando `shipping_status !== "OK"`.
- **Sem refresh token** (ver seção 6).
- **Mapa da rota de entrega:** disponível no carrinho, checkout e simulador da PDP via `DeliveryRouteMap` quando a rota estiver presente nos detalhes de frete; o detalhe do pedido do vendedor ainda mostra só o endereço, sem o mapa (RF-54, sugerido como próximo passo no `ANDAMENTO.md`).
- **Hooks customizados:** a pasta `src/hooks/` abriga hooks compartilhados de infraestrutura visual e reatividade (como `useVisualViewport` para teclado virtual e redimensionamento no mobile).

---

## 11. Setup local e execução

### Pré-requisitos
- Node.js 20 ou superior
- Backend do VerdeAr em execução (padrão `http://localhost:3000`)

### Passos
```bash
cp .env.example .env     # defina VITE_API_BASEURL=http://localhost:3000
npm install
npm run dev              # http://localhost:5173
```

Build de produção: `npm run build` (executa `tsc -b` e `vite build`); prévia local com `npm run preview`.

### Docker
```bash
docker build --build-arg VITE_API_BASEURL=https://api.seudominio.com -t verdear-frontend .
docker run -p 8080:80 verdear-frontend
```

O `nginx.conf` faz fallback de SPA, cache de um ano para assets estáticos, `no-store` para o `index.html` e compressão gzip. Lembre-se de incluir a origem do frontend em `CORS_ORIGIN` no backend.

---

## 12. Fluxo de trabalho

Branches seguem o GitLab Flow, descrito em [GITFLOW.md](GITFLOW.md), e cada branch usa o ID da própria tarefa (`<tipo>/VER-<ID>-<descricao-curta-em-portugues>`). Commits seguem Conventional Commits, em português, com o mesmo ID e até 100 caracteres (`feat(carrinho): [VER-105] cria seletor de quantidade`). O fluxo opcional de trabalho com agentes de IA está em `.agents/README.md` (configuração) e `.agents/AGENTS.md` (protocolo). O Pull Request precisa de revisão por pares (os responsáveis ficam no arquivo `CODEOWNERS`, vazio desde o encerramento de 2026 até o novo grupo cadastrar os seus) e do CI verde (Qualidade, Testes unitários e E2E, descritos em [CICD.md](CICD.md)). O andamento das tarefas está em [ANDAMENTO.md](ANDAMENTO.md).
