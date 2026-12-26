# VerdeAr — Frontend

> Do campo à sua mesa — produtos orgânicos e da agricultura familiar, com quem produz de verdade.

Aplicação web (SPA) do **VerdeAr**, marketplace que conecta produtores familiares e orgânicos a consumidores conscientes. Este repositório substitui a camada de visualização do monolito legado [`VerdeAr/Verdear`](https://github.com/VerdeAr/Verdear), com interface responsiva e mobile-first. A API consumida é o repositório [`VerdeAr/backend`](https://github.com/VerdeAr/backend).

> [!NOTE]
> **Situação em 26/12/2026:** o desenvolvimento do segundo semestre de 2026 foi encerrado, e os ambientes publicados foram desligados. Todo o código está na `main`. O resumo do que foi entregue e os próximos passos para o próximo grupo estão em [docs/ANDAMENTO.md](docs/ANDAMENTO.md).

## Perfis e funcionalidades

**Cliente**
- Vitrine com banner rotativo, busca em tempo real, filtro por categoria e paginação.
- Página do produto com galeria, avaliações, perfil do produtor e simulador de frete por CEP com mapa da rota.
- Carrinho persistente com escolha entre **entrega** (frete calculado pela API) e **retirada** no produtor.
- Checkout com forma de pagamento (Cartão, PIX, Dinheiro, Boleto) e tela de sucesso com instruções.
- Histórico de compras com avaliação dos pedidos concluídos e resposta a propostas de ajuste.
- Chat em tempo real com o produtor.
- Edição de perfil com endereço por CEP (ViaCEP), troca e recuperação de senha por e-mail.

**Vendedor (produtor rural)** — tudo o que o cliente faz, mais:
- Catálogo próprio com cadastro e edição de produtos (foto enviada para a Cloudflare R2, categoria, unidade de medida, estoque).
- Ativar ou desativar produtos sem excluí-los.
- Controle de pedidos recebidos, com filtro por status (Recebido, Em preparação, A caminho, Aguardando cliente, Concluído e Cancelado).
- Página de detalhe do pedido com linha do tempo, dados do cliente, avanço de etapas e proposta de ajuste de quantidade ou pesagem, que o cliente aceita ou recusa em Minhas Compras.
- Configuração do frete: taxa fixa ou por distância (origem marcada no mapa, taxa base, preço por km e raio máximo).

### Telas

| Tela | Acesso |
|---|---|
| Vitrine (Home), com busca, categorias e paginação | Público |
| Detalhe do produto (`/produtos/:id`) | Público |
| Perfil público do produtor (`/vendedores/:id`) | Público |
| Login e Cadastro | Público (usuário já logado é redirecionado para a Home) |
| Recuperação e Redefinição de Senha (`/esqueci-senha`, `/redefinir-senha`) | Público |
| Carrinho, Finalizar Pedido e Pedido confirmado | Logado |
| Minha Conta (dados, senha, histórico de compras) | Logado |
| Chat: caixa de entrada (`/chat`) e conversa (`/chat/:id`) | Logado |
| Página 404 (qualquer rota inexistente) | Público |
| Abas de Catálogo de produtos, Controle de pedidos e Frete (dentro de Minha Conta) | Somente Vendedor |
| Detalhe do pedido do vendedor (`/vendedor/pedidos/:id`) | Somente Vendedor |

A vitrine pode ser navegada sem login. Ao tentar adicionar um produto ao carrinho, o visitante é enviado para o Login e volta à página de origem depois de autenticar.

## Stack

| Camada | Tecnologia |
|---|---|
| Build | Vite 8 + npm |
| Linguagem | TypeScript (strict) |
| UI | React 19 |
| Estilo | Tailwind CSS v4 |
| Componentes | shadcn / Base UI |
| Rotas | React Router 8 (data mode, loaders) |
| Formulários | React Hook Form + Zod |
| Estado global | Zustand (`auth`, `cart`) |
| HTTP | Axios com `withCredentials` (sessão por cookie HTTP-Only) |
| Validação de CPF/CNPJ | cpf-cnpj-validator |
| Qualidade | Biome |
| Testes | Vitest + Testing Library (jsdom) e Playwright (E2E) |
| Git hooks | Husky + Commitlint |
| Container | Docker multi-stage (Nginx Alpine) |
| CI/CD | GitHub Actions, imagem no GHCR e Dependabot |

## Pré-requisitos

- Node.js 20+ (a imagem Docker usa 22)
- Backend do VerdeAr em execução (por padrão em `http://localhost:3000`)

## Ambientes

O projeto usa dois ambientes, cada um ligado a uma branch:

| Ambiente | Branch | O que é publicado |
|---|---|---|
| **Homologação** | `main` | A SPA, apontando para a API de homologação |
| **Produção** | `prod` | O mesmo, depois de validado na homologação, apontando para a API de produção |

> [!IMPORTANT]
> **Ambientes desligados.** Os ambientes do segundo semestre de 2026 (`verdear-dev.pedmesa.com.br` e `verdear.pedmesa.com.br`) foram desligados no encerramento. Para publicar de novo, o grupo precisa publicar o backend e configurar os GitHub Environments deste repositório, conforme [docs/CICD.md](docs/CICD.md).

Cada ambiente tem a sua imagem Docker, porque a URL da API fica gravada no build. Com os ambientes configurados, o GitHub lista cada um em **Deployments**, na lateral da página do repositório.

## Como executar

```bash
# 1. Variáveis de ambiente
cp .env.example .env

# 2. Defina a URL da API no .env
#    VITE_API_BASEURL=http://localhost:3000

# 3. Dependências
npm install

# 4. Servidor de desenvolvimento (http://localhost:5173)
npm run dev
```

O backend libera por padrão a origem `http://localhost:5173` via `CORS_ORIGIN`.

### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `VITE_API_BASEURL` | URL base da API. É embutida no build, então precisa estar definida **antes** de `npm run build`. |

## Scripts

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento Vite |
| `npm run build` | Type check (`tsc -b`) e build de produção em `dist/` |
| `npm run preview` | Serve a build localmente |
| `npm run check` | Type check (`tsc -b`) + Biome com `--error-on-warnings` |
| `npm test` | Executa os testes automatizados uma vez (Vitest) |
| `npm run test:watch` | Executa os testes em modo interativo, reexecutando ao salvar |
| `npm run test:e2e` | Executa os testes E2E (Playwright); exige a API local com banco de testes no ar |
| `npm run format` | Formata e corrige com Biome |

## Testes

Os testes unitários e de componentes usam [Vitest](https://vitest.dev) com [Testing Library](https://testing-library.com) em ambiente jsdom. Não precisam do backend nem de internet: as chamadas à API são simuladas.

```bash
# Roda todos os testes uma vez (é o que o CI executa)
npm test

# Modo interativo durante o desenvolvimento
npm run test:watch

# Apenas um arquivo ou um nome de teste
npx vitest run src/stores/cart.store.test.ts
npx vitest run -t "redireciona para o login"
```

| Área | O que é testado |
|---|---|
| `src/lib/` | Formatadores, máscaras e `cn` |
| `src/stores/` | `auth.store` (login, cadastro, logout, restauração da sessão pelo cookie, persistência sem token) e `cart.store` (ações e seletores), com os serviços simulados |
| `src/lib/api.test.ts` | Cliente Axios: `withCredentials`, sem cabeçalho `Authorization` e logout automático em resposta 401 |
| `src/components/` | `ProtectedRoute`, `ProductActionsBar` e validação e envio do `LoginForm` |

Convenções:

- O arquivo de teste fica ao lado do código testado, com o sufixo `.test.ts` ou `.test.tsx`.
- A configuração está em [vitest.config.ts](vitest.config.ts) e o setup global (jest-dom e limpeza do `localStorage` entre testes) em [src/test/setup.ts](src/test/setup.ts).
- Dados de exemplo tipados (usuário, produto, carrinho) ficam em [src/test/fixtures.ts](src/test/fixtures.ts).
- Para componentes, consulte elementos pelo papel ou pelo texto que o usuário vê (`getByRole`, `getByLabelText`) e simule a interação com `userEvent`.
- Serviços HTTP são simulados com `vi.mock("@/services/...")`; nenhum teste deve chamar a API real.

## Testes E2E (Playwright)

O teste de ponta a ponta percorre o caminho feliz no navegador (Chromium): cadastro, login, vitrine, página do produto, carrinho com entrega, checkout e pedido confirmado. O vendedor e o produto são criados por chamadas diretas à API, e o resto passa pela interface. Ele usa a API de verdade, então precisa de um **banco de testes** (nunca o de homologação).

### Pré-requisitos

- Docker (o PostgreSQL de testes roda em um contêiner) e o repositório do backend ao lado deste.
- Chromium do Playwright, instalado uma vez: `npx playwright install chromium`.
- A porta `5173` livre. O E2E sobe o preview do build nela, que é a origem liberada no CORS do backend. Feche o `npm run dev` antes.

### Passo a passo

```bash
# 1. Banco de testes descartável (porta 5433, dados em memória), na pasta do backend
cd ../backend
docker compose -f docker-compose.test.yml up -d --wait

# 2. Migrations e seed no banco de testes, e a API na porta 3000
export DB_HOST=localhost DB_PORT=5433 DB_USER=postgres DB_PASS=postgres \
       DB_NAME=verdear_test JWT_SECRET=test_secret \
       CORS_ORIGIN=http://localhost:5173 PORT=3000
npm run migration:run
npm run seed
npm run dev          # deixe rodando neste terminal

# 3. Em outro terminal, na pasta do frontend
npm run test:e2e
```

No PowerShell, defina as variáveis com `$env:DB_HOST="localhost"` (uma linha por variável) em vez de `export`.

Defina **todas** as variáveis `DB_*`: o backend lê o `.env` apenas para o que faltar, e o `.env` do seu dia a dia pode apontar para a homologação. Para encerrar: `docker compose -f docker-compose.test.yml down` na pasta do backend.

### Como funciona

- O Playwright faz o build do frontend em `dist-e2e/` (sem tocar no `dist/`) e o serve com `vite preview` na porta 5173. O build embute a URL da API (`VITE_API_BASEURL`).
- `E2E_API_URL` define a API usada (padrão `http://localhost:3000`). **Só aceita `localhost` ou `127.0.0.1`**: com qualquer outro endereço, o Playwright falha antes do build, para que o E2E nunca rode contra a homologação.
- Antes dos testes, o `e2e/global-setup.ts` confere se a API responde em `/ready` (inclui a conexão com o banco).
- Cada execução cria vendedor, produto e cliente com dados únicos (e-mail, CPF e CNPJ), então o banco não precisa ser limpo entre execuções.
- No CI (variável `CI` definida), o Playwright tenta cada teste até 3 vezes e gera o relatório HTML em `playwright-report/`. O trace da falha fica em `test-results/`. No GitHub, o job **E2E** monta o mesmo ambiente sozinho (ver [docs/CICD.md](docs/CICD.md)).
- Para depurar: `npx playwright test --headed` ou `npx playwright test --ui`.

| Caminho | Conteúdo |
|---|---|
| `playwright.config.ts` | Chromium, `webServer` (build e preview) e `globalSetup` |
| `e2e/main-flow.spec.ts` | Fluxo do caminho feliz |
| `e2e/helpers/api.ts` | Cadastro de vendedor, frete e produto por chamada à API |
| `e2e/helpers/data.ts` | Dados únicos de teste (e-mail, CPF, CNPJ numérico) |
| `e2e/helpers/env.ts` | Leitura de `E2E_API_URL` com a trava contra ambientes remotos |

## Docker

```bash
docker build --build-arg VITE_API_BASEURL=https://api.seudominio.com -t verdear-frontend .
docker run -p 8080:80 verdear-frontend
```

A imagem serve os arquivos estáticos com Nginx, com a configuração de SPA em [nginx.conf](nginx.conf). A URL da API fica gravada no build; por isso o pipeline constrói uma imagem por ambiente.

## CI/CD

Os workflows ficam em `.github/workflows/`:

| Workflow | O que faz |
|---|---|
| `ci.yml` | Em todo Pull Request para `main` ou `prod`: **Qualidade** (`npm run check` e `npm run build`), **Testes unitários** (`npm test`) e **E2E** (Playwright com a API e o PostgreSQL no próprio runner) |
| `deploy.yml` | Push na `main` (homologação) ou na `prod` (produção): roda o CI, publica a imagem no GHCR com a `API_BASE_URL` do ambiente, implanta (`webhook` ou `ssh`) e verifica a aplicação |
| `monitoring.yml` | Confere se a aplicação de cada ambiente responde. Hoje roda só manualmente; o agendamento a cada 15 minutos foi desativado junto com os ambientes e pode ser reativado no próprio arquivo |

O Dependabot abre PRs de atualização de npm, GitHub Actions e Docker. A configuração dos Environments, as variáveis (`API_BASE_URL`, `APP_BASE_URL`, `DEPLOY_METHOD`...), o rollback e os problemas comuns estão em [docs/CICD.md](docs/CICD.md).

## Estrutura do projeto

```
src/
├── components/
│   ├── account/    # Perfil, senha, frete e histórico de compras
│   ├── auth/       # Login, registro, ProtectedRoute e RoleRoute
│   ├── cart/       # Itens, resumo, seletor de entrega
│   ├── catalog/    # Vitrine, carrossel, filtros e busca
│   ├── chat/       # Conversas, bolhas, digitação e status da conexão
│   ├── checkout/   # Resumo, endereço, pagamento
│   ├── common/     # Reutilizáveis: paginação, quantidade, estado vazio e mapa da rota
│   ├── layout/     # Header, Footer, RootLayout
│   ├── orders/     # Status, timeline, ações e ajuste do pedido
│   ├── pdp/        # Página do produto: galeria, informações, produtor e simulador de frete
│   ├── producer/   # Perfil público do produtor (hero, história, vitrine, avaliações e contato)
│   ├── reviews/    # Estrelas e modal de avaliação do pedido
│   ├── seller/     # Catálogo e pedidos do produtor
│   └── ui/         # Primitivos (Button, Dialog, Input, Badge...)
├── hooks/          # Hooks compartilhados (ex.: useVisualViewport)
├── lib/            # Instância Axios, formatadores, máscaras, utils
├── pages/          # Páginas que apenas orquestram componentes
├── router/         # Rotas e loaders de dados
├── schemas/        # Schemas Zod (adjustment, auth, chat, person, product, review)
├── services/       # Chamadas tipadas à API REST
├── stores/         # Zustand (auth.store, cart.store, chat.store)
├── test/           # Setup do Vitest e dados de exemplo dos testes
└── types/          # Modelos e contratos TypeScript

e2e/                # Testes de ponta a ponta (Playwright) e seus helpers
```

### Diretrizes

- **Mobile-first:** layouts pensados para 375–430px e ampliados com `md:` e `lg:`; áreas de toque com no mínimo 44px.
- **Páginas orquestradoras:** `src/pages/` compõe componentes isolados; formulários complexos ficam em componentes próprios.
- **Type safety:** `any` é proibido; rode `npm run check` e `npm test` antes de abrir o PR.
- **Controle de acesso:** Home, detalhe do produto, perfil do produtor, Login, Cadastro e recuperação de senha são públicos; Minha Conta, Carrinho, Checkout, Pedido confirmado e Chat ficam sob `ProtectedRoute`. As abas de vendedor em Minha Conta só aparecem para `role === "VENDEDOR"`, a página `/vendedor/pedidos/:id` fica sob `RoleRoute`, e o backend valida o papel em cada rota de vendedor.

## Fluxo de contribuição

- **Branches:** GitLab Flow. Crie `<tipo>/VER-<ID>-<descricao-curta-em-portugues>` a partir de `main` (ex.: `feat/VER-105-validacao-pagamento`), usando o ID da própria tarefa. Ver [docs/GITFLOW.md](docs/GITFLOW.md).
- **Commits:** Conventional Commits com o ID da subtarefa do Jira, validados pelo Commitlint:
  ```
  feat(carrinho): [VER-105] descricao concisa da alteracao
  ```
  Redigidos em português, no imperativo, com no máximo 100 caracteres. Prefixos: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`.
- **Pull Request:** revisado por pares e com o CI verde (`npm run check`, `npm test` e o E2E). Rode `npm run check` e `npm test` localmente antes de abrir o PR; mudanças no fluxo de compra também devem passar no `npm run test:e2e`. O `CODEOWNERS` está vazio desde o encerramento de 2026: cadastre nele os revisores do novo grupo.
- **Agentes de IA (opcional):** o fluxo com agentes usado no projeto (protocolo, plano por tarefa e conectores MCP com Jira, GitHub e Notion) está em [.agents/README.md](.agents/README.md).
- **Segurança:** nunca comite tokens, senhas ou URLs fixas; use o `.env`.
- **Definition of Done:** critérios de aceite do Jira atendidos, commits no padrão, sem credenciais expostas, testes validados pelo QA com evidências, subtarefas concluídas e PR aprovado.

## Documentação adicional

- [docs/ARQUITETURA.md](docs/ARQUITETURA.md) — arquitetura, rotas, estado, fluxos e limitações conhecidas
- [docs/REQUISITOS.md](docs/REQUISITOS.md) — requisitos funcionais e não funcionais, com o estado de cada um
- [docs/ANDAMENTO.md](docs/ANDAMENTO.md) — resumo do que foi entregue e próximos passos sugeridos
- [.agents/README.md](.agents/README.md) — desenvolvimento com agentes de IA (opcional)
- [docs/GITFLOW.md](docs/GITFLOW.md) — fluxo de versionamento
- [docs/CICD.md](docs/CICD.md) — pipelines de CI, deploy e monitoramento, e como configurar o GitHub
