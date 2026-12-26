# Andamento do Projeto — Frontend

Resumo do que foi entregue na interface do VerdeAr e do que fica como próximos passos para o grupo que continuar o projeto.

- **Posição:** 26/12/2026, encerramento do segundo semestre de 2026.
- **Estado do código:** todo o trabalho do semestre está na `main`, e a `prod` tem o mesmo código. Não há branches nem Pull Requests pendentes.
- **Detalhes:** o estado de cada requisito está em [REQUISITOS.md](REQUISITOS.md), e como a aplicação está construída, em [ARQUITETURA.md](ARQUITETURA.md).

---

## 1. O que foi feito no semestre

As telas foram extraídas do monolito legado (`VerdeAr/Verdear`, hoje arquivado) e viraram uma SPA independente em React 19, Vite, Tailwind v4 e shadcn, que consome a API do repositório `VerdeAr/backend`.

| Área | Entregas |
|---|---|
| Base | Roteamento com data loaders do React Router, estado global com Zustand, formulários com `react-hook-form` e Zod, componentes comuns reutilizáveis, tela de erro amigável e página 404, layout mobile-first |
| Conta e acesso | Login e cadastro (Cliente e Vendedor), sessão por cookie HTTP-Only, Minha Conta com endereço por CEP (ViaCEP), troca e recuperação de senha |
| Catálogo | Vitrine com busca, filtros e paginação na URL, página de detalhe do produto, perfil público do produtor, painel de produtos do vendedor com upload de imagem para a Cloudflare R2 |
| Compra | Carrinho, checkout e confirmação de pedido, com frete calculado pela API, simulador de frete na página do produto e mapa da rota (Leaflet) |
| Pedidos | Histórico de compras, painel e detalhe do pedido do vendedor com linha do tempo, mudança de status, ajuste de itens com aprovação do cliente e aviso de pedido em status final |
| Pós-venda e comunicação | Avaliação pela interface (estrelas e modal) com reputação nos cards e no perfil, chat em tempo real com Socket.io e avisos sobre os e-mails enviados |
| Qualidade e entrega | Testes unitários e de componentes (Vitest e Testing Library), E2E do caminho de compra (Playwright), CI no GitHub Actions, deploy por imagem Docker no GHCR e monitoramento |

---

## 2. Situação dos ambientes

Os ambientes de homologação e produção e a plataforma de deploy (Coolify) usados no semestre **foram desligados** no encerramento, junto com as chaves dos serviços externos do backend. O código e os pipelines continuam prontos: para publicar de novo, siga o passo 1 da próxima seção.

---

## 3. Próximos passos

Sugestões para o próximo grupo, da mais urgente para a menos urgente. Nenhuma tem tarefa no Jira ainda.

### 1. Voltar a ter ambientes publicados

- Publicar o backend primeiro (ver o `ANDAMENTO.md` do backend), porque a imagem do frontend é construída com a URL da API de cada ambiente.
- Configurar os GitHub Environments `homologacao` e `producao` com `API_BASE_URL` e `APP_BASE_URL` e o método de deploy (ver [CICD.md](CICD.md)).
- Manter frontend e API no mesmo site (subdomínios do mesmo domínio), porque o cookie de sessão é `SameSite`.
- Reativar o agendamento do `monitoring.yml`.

### 2. Correções conhecidas

- A busca do Header no celular aponta para `/produtos/busca`, que não existe e cai na página 404. Levar a busca para a vitrine (`/?q=`) ou criar a rota.
- A tela de pedido confirmado busca o pedido pelo ID porque o `POST /vendas/checkout` devolve a venda em outro formato. Quando o backend padronizar a resposta, simplificar a tela.

### 3. Evoluções de produto

- Mapa da rota de entrega na página de detalhe do pedido do vendedor (RF-54), reaproveitando o `DeliveryRouteMap` já usado no carrinho, no checkout e na página do produto.
- Fotos de perfil e da propriedade do produtor, quando o backend liberar o upload para elas.
- Ampliar o E2E para outros fluxos além da compra (pedido do vendedor, ajuste, chat).

---

## 4. Como manter este documento

Ao concluir uma tarefa, registre a entrega na seção 1, tire o item dos próximos passos e atualize `REQUISITOS.md`, `ARQUITETURA.md` e o `README.md` quando o comportamento mudar (ver `.agents/AGENTS.md`, seção 7).

## 5. Documentos relacionados

- [REQUISITOS.md](REQUISITOS.md): o que o sistema deve fazer, com o estado de cada requisito.
- [ARQUITETURA.md](ARQUITETURA.md): como a aplicação está estruturada hoje.
- [CICD.md](CICD.md): pipelines de CI, deploy e monitoramento.
- [GITFLOW.md](GITFLOW.md): fluxo de branches e Pull Requests.
- [README.md](../README.md): setup e scripts.
- [`.agents/README.md`](../.agents/README.md): desenvolvimento com agentes de IA (opcional).
