# Desafio Fullstack — Mini Kanban de Tarefas

Aplicação fullstack desenvolvida para o desafio técnico da **Veritas Consultoria Empresarial**: um Mini Kanban de tarefas com três colunas fixas (**A Fazer**, **Em Progresso** e **Concluídas**), com backend em **Go** e frontend em **React**.

## Tecnologias utilizadas

**Backend:** Go (net/http puro, sem framework), armazenamento em memória, CORS configurado manualmente.

**Frontend:** React 19 + Vite, JavaScript puro (sem TypeScript), CSS puro (sem bibliotecas de UI).

## Estrutura do projeto

```text
desafio-fullstack-veritas/
├── backend/
│   ├── main.go        # servidor HTTP, rotas e middleware de CORS
│   ├── handlers.go     # handlers do CRUD de tarefas
│   ├── models.go        # struct Task
│   └── go.mod
├── frontend/
│   ├── src/
│   │   ├── App.jsx      # componente principal (estado, chamadas à API, board)
│   │   ├── App.css       # estilos do Kanban
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── user-flow.png    # diagrama do fluxo do usuário (obrigatório)
│   └── user-flow.svg    # mesma versão em vetor
└── README.md
```

## Como rodar

### Backend (Go)

Pré-requisito: Go 1.21+ instalado.

```bash
cd backend
go run .
```

O servidor sobe em `http://localhost:8080`, expondo:

- `GET /tasks` — lista todas as tarefas
- `POST /tasks` — cria uma tarefa
- `PUT /tasks/{id}` — atualiza uma tarefa
- `DELETE /tasks/{id}` — remove uma tarefa

### Frontend (React)

Pré-requisito: Node.js 18+.

```bash
cd frontend
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173` e já está configurada para consumir a API em `http://localhost:8080`.

> **Importante:** suba o backend antes do frontend, ou a listagem de tarefas falhará ao carregar (a UI mostra uma mensagem de erro amigável nesse caso).

## Decisões técnicas

- **Sem framework no backend**: optei por `net/http` puro para manter a solução enxuta e deixar explícito o roteamento e o middleware de CORS, já que o escopo do desafio não exigia recursos avançados de um framework.
- **Armazenamento em memória**: atende ao requisito mínimo do desafio. A cada reinício do servidor os dados são perdidos (ver limitações abaixo).
- **Status como string fixa** (`todo`, `in_progress`, `done`): validado tanto na criação quanto na atualização da tarefa, retornando `400` para valores inválidos ou título vazio.
- **CORS**: liberado especificamente para `http://localhost:5173` (origem padrão do Vite em desenvolvimento).
- **Mover tarefas entre colunas**: implementado via botões de atalho (`← A Fazer`, `→ Em Progresso`, `→ Concluídas`) em vez de drag-and-drop, para focar no MVP dentro do prazo. Drag-and-drop está listado como melhoria futura.
- **Feedback visual**: estado de `loading` desabilita o botão de submit e exibe mensagem de carregamento; erros de rede/validação aparecem em uma caixa de alerta abaixo do formulário.

## Limitações conhecidas

- Os dados são perdidos ao reiniciar o backend (sem persistência em arquivo/banco).
- Sem autenticação — qualquer cliente que acesse a API pode ler/alterar as tarefas.
- Sem testes automatizados.
- Sem drag-and-drop; a movimentação entre colunas é feita por botões.
- CORS liberado apenas para a origem de desenvolvimento (`localhost:5173`); para produção seria necessário parametrizar por variável de ambiente.

## Melhorias futuras

- Persistência em arquivo JSON ou banco de dados (SQLite/Postgres).
- Drag-and-drop entre colunas.
- Testes unitários no backend (handlers) e testes de componente no frontend.
- Dockerfile / docker-compose para subir backend e frontend com um único comando.
- Paginação/ordenação de tarefas e busca por título.

## Documentação

- `docs/user-flow.png` — diagrama do fluxo principal do usuário (criar, visualizar, editar, mover e excluir tarefas).
