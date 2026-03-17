# AmzProject

Plataforma SaaS para gestão de operações de e-commerce. Gerencie pedidos, contas e acompanhe métricas do negócio.

---

## Tecnologias

**Back end:** Node.js + Express, Drizzle ORM, PostgreSQL, TypeScript  
**Front end:** React 19 + Vite, Tailwind CSS, TanStack Query, TypeScript

---

## Pré-requisitos

1. **Node.js** v18 ou superior → https://nodejs.org
2. **PostgreSQL** instalado e rodando → https://www.postgresql.org/download/

Após instalar o PostgreSQL, crie um banco de dados:
```sql
CREATE DATABASE amzproject;
```

---

## Configuração e execução

### 1. Back end

```bash
# Entre na pasta
cd "back end"

# Instale as dependências
npm install

# Configure as variáveis de ambiente
# Copie o arquivo .env.example e renomeie para .env
# Depois edite o .env com a URL do seu banco PostgreSQL

# Crie as tabelas no banco de dados
npm run db:push

# (Opcional) Popula o banco com dados de exemplo
npm run db:seed

# Inicie o servidor
npm run dev
```

O servidor vai rodar em: **http://localhost:3001**

---

### 2. Front end

Abra um **novo terminal** e:

```bash
# Entre na pasta
cd "front end"

# Instale as dependências
npm install

# Inicie o app
npm run dev
```

O app vai abrir em: **http://localhost:5173**

---

## Estrutura das pastas

```
AmzProject/
│
├── back end/
│   ├── src/
│   │   ├── routes/         # Rotas da API (orders, accounts, dashboard)
│   │   ├── app.ts          # Configuração do Express
│   │   └── index.ts        # Ponto de entrada do servidor
│   │
│   ├── database/           # TUDO relacionado ao banco de dados
│   │   ├── schema/
│   │   │   ├── orders.ts   # Tabela de pedidos
│   │   │   ├── accounts.ts # Tabela de contas
│   │   │   └── index.ts    # Exportações
│   │   ├── index.ts        # Conexão com o banco (Pool + Drizzle)
│   │   ├── drizzle.config.ts # Configuração do Drizzle Kit
│   │   ├── seed.ts         # Dados de exemplo para popular o banco
│   │   └── migrations/     # Migrações geradas automaticamente
│   │
│   ├── .env.example        # Modelo de variáveis de ambiente
│   └── package.json
│
├── front end/
│   ├── src/
│   │   ├── pages/          # Dashboard, Pedidos, Contas, ContaDetalhe
│   │   ├── components/     # Componentes reutilizáveis e UI
│   │   ├── lib/
│   │   │   └── api-client/ # Cliente gerado para consumir a API
│   │   └── App.tsx
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## Comandos do banco de dados

Todos os comandos são executados dentro da pasta `back end/`:

| Comando | O que faz |
|---------|-----------|
| `npm run db:push` | Cria/atualiza as tabelas no banco |
| `npm run db:seed` | Popula o banco com dados de exemplo |
| `npm run db:studio` | Abre interface visual para ver os dados |

---

## Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /api/orders | Listar pedidos |
| POST | /api/orders | Criar pedido |
| PUT | /api/orders/:id | Editar pedido |
| DELETE | /api/orders/:id | Excluir pedido |
| GET | /api/accounts | Listar contas |
| POST | /api/accounts | Criar conta |
| PUT | /api/accounts/:id | Editar conta |
| DELETE | /api/accounts/:id | Excluir conta |
| GET | /api/accounts/:id/orders | Pedidos de uma conta |
| GET | /api/dashboard | Métricas do dashboard |

---

## Solução de problemas

**Erro "DATABASE_URL não definido":**
- Verifique se o arquivo `.env` existe na pasta `back end/` (não `.env.example`)
- Confirme que o `DATABASE_URL` está preenchido corretamente

**Tabelas não existem no banco:**
- Execute `npm run db:push` dentro da pasta `back end/`

**Front end não carrega dados:**
- Verifique se o back end está rodando na porta 3001
- O proxy do Vite redireciona `/api` automaticamente para `http://localhost:3001`

**Erro de conexão PostgreSQL:**
- Confirme que o PostgreSQL está rodando na sua máquina
- Verifique usuário e senha no `.env`
