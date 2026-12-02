# 📚 Sistema de Biblioteca Escolar

Aplicação web full-stack desenvolvida para a disciplina de **Programação para Web** para gerenciamento de acervo bibliográfico, usuários, categorias, autores e controle de empréstimos. O sistema conta com interface web renderizada no servidor (EJS) protegida por sessão e uma API REST autenticada via JWT com documentação interativa no Swagger.

---

## 🚀 Tecnologias Utilizadas

* **Back-end:** Node.js, Express 5
* **Front-end (Views):** EJS, Method-Override (suporte a métodos HTTP `PUT` e `DELETE` em formulários HTML)
* **Banco de Dados & ORM:** SQLite 3, Sequelize
* **Autenticação & Segurança:** `express-session` (interface web), `jsonwebtoken` / JWT (API REST), `bcrypt` (hash de senhas)
* **Documentação da API:** Swagger UI (`swagger-ui-express`)
* **Ferramentas de Desenvolvimento:** `dotenv`, `nodemon`

---

## 📁 Estrutura do Projeto

```text
biblioteca-escolar/
├── config/          # Configuração da conexão com o banco de dados SQLite
├── controllers/     # Regras de negócio e controle das requisições
├── docs/            # Especificação da documentação Swagger
├── middlewares/     # Middlewares de autenticação e controle de acesso por perfil (RBAC)
├── models/          # Modelos e relacionamentos do Sequelize (Usuario, Livro, Autor, Categoria, Emprestimo)
├── routes/          # Definição das rotas web (EJS) e rotas da API REST
├── views/           # Templates HTML/EJS da interface do usuário
├── .env.example     # Modelo de variáveis de ambiente
├── app.js           # Ponto de entrada da aplicação e configuração do servidor Express
├── seed.js          # Script para popular o banco de dados com registros iniciais
└── package.json     # Dependências e scripts do projeto
```

---

## ⚙️ Como Configurar e Rodar o Projeto

### 1. Pré-requisitos

Certifique-se de ter o **Node.js** (versão 18 ou superior recomendada) e o **npm** instalados em sua máquina.

### 2. Clonar o repositório

```bash
git clone [https://github.com/joaodanielski/biblioteca-escolar.git](https://github.com/joaodanielski/biblioteca-escolar.git)
cd biblioteca-escolar
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto a partir do arquivo de exemplo `.env.example`:

* **No Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
* **No Linux / macOS / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Edite o arquivo `.env` e defina suas chaves secretas:

```env
PORT=3000
SESSION_SECRET=sua-chave-secreta-de-sessao
JWT_SECRET=sua-chave-secreta-jwt
```

### 5. Iniciar o servidor

* **Modo de desenvolvimento (com reinicialização automática via Nodemon):**
  ```bash
  npm run dev
  ```
* **Modo padrão:**
  ```bash
  npm start
  ```

> **Nota:** Ao iniciar pela primeira vez, o sistema criará automaticamente o arquivo `database.sqlite` na raiz do projeto, sincronizará as tabelas e executará o `seed.js` para popular o banco com usuários, categorias, autores e livros de exemplo.

Acesse a aplicação em: `http://localhost:3000`

---

## 🔐 Credenciais de Teste (Seed)

O script `seed.js` cadastra automaticamente perfis de acesso distintos para testar as permissões do sistema (todos utilizam a senha `123456`):

| Perfil | E-mail | Senha | Permissões Principais |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@biblioteca.com` | `123456` | Acesso completo (usuários, acervo, autores, categorias e empréstimos) |
| **Bibliotecário** | `biblio@biblioteca.com` | `123456` | Gestão de acervo (livros, autores, categorias) e controle de empréstimos |
| **Aluno** | `aluno@biblioteca.com` | `123456` | Consulta do acervo e visualização de empréstimos |

---

## 🗺️ Rotas Principais e Documentação

### Interface Web (Autenticação via Sessão)

* `/` — Página inicial / Dashboard (requer login)
* `/livros` — Listagem, cadastro, edição e exclusão de livros
* `/autores` — Gerenciamento de autores
* `/categorias` — Gerenciamento de categorias literárias
* `/emprestimos` — Registro de empréstimos e devoluções de exemplares
* `/usuarios` — Administração de contas e perfis de usuários

### API REST & Swagger (Autenticação via JWT)

* `http://localhost:3000/api-docs` — Interface interativa do Swagger UI para testar os endpoints da API.
* `/api` — Prefixo base dos endpoints REST. Para acessar rotas protegidas, realize login na rota de autenticação da API para obter o token JWT e envie-o no cabeçalho `Authorization: Bearer <seu_token>`.