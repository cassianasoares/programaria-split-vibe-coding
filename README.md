# Personal Dashboard

Dashboard pessoal que centraliza treinos, e-mails e agenda em uma única interface — integrando diretamente com as APIs do Google sem nenhum backend.

---

## Visão Geral

O Personal Dashboard nasceu com uma proposta clara: **tudo no front-end**. Sem servidor, sem banco de dados, sem infraestrutura para manter. A ideia era criar uma experiência de dashboard real, conectada às contas Google da usuária, rodando inteiramente no navegador.

A interface reúne:

- Treinos da semana com controle de conclusão
- E-mails recentes do Gmail com categorização automática
- Eventos do Google Calendar com calendário interativo
- Lista de tarefas sincronizada com os treinos do dia
- Perfil conectado à conta Google

---

## Funcionalidades

### Autenticação
Login com Google OAuth 2.0 via Google Identity Services. O token de acesso é gerenciado no lado do cliente e os dados do usuário ficam em `sessionStorage` durante a sessão. O código evita armazenar o token em cache permanente; ele nunca é gravado em `localStorage` nem em arquivos. Ao sair, o token é revogado via `google.accounts.oauth2.revoke` e o `sessionStorage` é limpo. Além disso, os dados importados da planilha são validados com a rotina `sanitizeWorkout`, que remove caracteres perigosos, garante tipos corretos e gera avisos visíveis ao usuário.

### Treinos
- Listagem completa dos treinos da semana
- Criação, edição e exclusão local ou sincronizada com Google Sheets
- Badge **"Treino do Dia"** automática para treinos com a data de hoje
- Todos os treinos do dia aparecem automaticamente na Home e no TodoList
- Marcar o treino como concluído reflete na tarefa, e vice-versa
- Importação de treinos via Google Sheets com mapeamento flexível de colunas

### Gmail
- Carrega os últimos 50 e-mails da caixa de entrada
- Categorização automática por palavras-chave: `work`, `personal`, `newsletter`, `social`
- Exibe remetente, assunto, prévia, data e status de leitura
- Contador de e-mails e não lidos da semana na Home

### Google Calendar
- Carrega eventos da semana atual ao fazer login
- Calendário interativo com destaque para o dia atual e dias com eventos
- Ao clicar em um dia, filtra os compromissos na lista abaixo
- Navegação por mês recarrega os eventos do período selecionado

### TodoList
- Adicionar, editar, marcar como concluída e excluir tarefas
- Tarefas persistidas em `sessionStorage`
- Tarefas de treino são inseridas automaticamente e sincronizadas — não podem ser excluídas manualmente

### Perfil
- Exibe foto, nome e e-mail da conta Google conectada

---

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Roteamento | React Router DOM 7 |
| Ícones | Lucide React |
| Estilização | CSS Modules customizados com variáveis CSS |
| Autenticação | Google Identity Services (GIS) |
| APIs | Gmail API, Google Calendar API, Google Sheets API |
| Estado global | React Context API (AuthContext, WorkoutsContext) |
| Persistência | sessionStorage (sem backend) |

---

## Configuração

### Pré-requisitos

- Node.js 18+
- Uma conta Google
- Um projeto no [Google Cloud Console](https://console.cloud.google.com)

### 1. Clonar o repositório

```bash
git clone <url-do-repositorio>
cd dasboardpersonal
npm install
```

### 2. Criar o projeto no Google Cloud

1. Acesse o [Google Cloud Console](https://console.cloud.google.com)
2. Crie um novo projeto
3. Vá em **APIs e Serviços → Biblioteca** e ative:
   - Gmail API
   - Google Calendar API
   - Google Sheets API
   - Google Drive API (necessária para o picker de planilhas)
4. Vá em **APIs e Serviços → Credenciais**
5. Clique em **Criar credenciais → ID do cliente OAuth**
6. Tipo de aplicativo: **Aplicativo da Web**
7. Em **Origens JavaScript autorizadas**, adicione:
   - `http://localhost:5173` (desenvolvimento)
   - Seu domínio de produção, se houver
8. Copie o **ID do cliente**

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
```

> O `.env` já está no `.gitignore`. Nunca o comite.

### 4. Tela de consentimento OAuth

Em **APIs e Serviços → Tela de consentimento OAuth**:

1. Tipo de usuário: **Externo**
2. Preencha nome do app, e-mail de suporte e contato do desenvolvedor
3. Em **Escopos**, adicione:
   - `gmail.readonly`
   - `calendar.readonly`
   - `spreadsheets`
   - `drive.readonly`
   - `userinfo.profile`
   - `userinfo.email`
   - `openid`
4. Em **Usuários de teste**, adicione o e-mail da conta que vai usar o app (enquanto estiver em modo de teste)

### 5. Rodar o projeto

```bash
npm run dev
```

Acesse `http://localhost:5173`, faça login com Google e o dashboard estará conectado.

### Scripts disponíveis

```bash
npm run dev      # servidor de desenvolvimento
npm run build    # build de produção
npm run preview  # visualizar o build localmente
npm run lint     # verificar erros de lint
```

---

## Trade-offs: Front-end Only

A proposta central do projeto era construir tudo sem backend — sem servidor Node, sem banco de dados, sem nenhuma infraestrutura de nuvem para gerenciar. Isso traz vantagens reais, mas impõe limitações que valem ser documentadas.

### Vantagens

**Zero infraestrutura.** Não há servidor para manter, escalar ou pagar. O app pode ser hospedado em qualquer serviço de arquivos estáticos (Vercel, Netlify, GitHub Pages).

**Sem vazamento de dados pelo servidor.** Os tokens OAuth e os dados do usuário nunca passam por um servidor intermediário — ficam no navegador e vão direto para as APIs do Google.

**Deploy simples.** Um `npm run build` gera arquivos estáticos prontos para servir.

---

### Limitações

**Sem refresh token.** Tokens de acesso do Google expiram em 1 hora. Sem backend para gerenciar o ciclo de vida do token com `refresh_token`, quando ele expira o usuário precisa fazer login novamente. Não há renovação automática.

**Dados não persistem entre sessões.** O uso de `sessionStorage` significa que ao fechar o navegador (ou a aba), todos os dados carregados somem. Um backend com banco de dados manteria o estado entre sessões. A cada novo acesso é necessário fazer login e recarregar os dados.

**Limites de quota da API Google.** As chamadas às APIs do Gmail, Calendar e Sheets são feitas diretamente do navegador com as credenciais do usuário. Não há cache de longa duração nem controle de rate limiting — o usuário fica sujeito às cotas padrão da API por projeto.

**App em modo de teste no OAuth.** Enquanto o projeto não passar pela verificação do Google, apenas usuários adicionados manualmente como "usuários de teste" no Cloud Console conseguem fazer login. Para uso público, seria necessário submeter o app para verificação — um processo que o Google exige para apps que acessam dados sensíveis como Gmail.

**Google Sheets como banco de dados.** A funcionalidade de importar treinos via planilha é uma solução criativa, mas o Sheets não foi feito para isso. Não há validação de schema, controle de concorrência ou transações. Funciona bem para uso pessoal; não escalaria para múltiplos usuários.

---

## Estrutura do Projeto

```text
src/
├── assets/               # Imagens estáticas
├── components/           # Componentes reutilizáveis
│   ├── EmailCard/
│   ├── Schedule/
│   ├── Sidebar/
│   ├── TodoList/
│   └── WorkoutCard/
├── contexts/             # Estado global via Context API
│   ├── AuthContext.tsx
│   └── WorkoutsContext.tsx
├── data/                 # Definições de tipos e interfaces
│   └── data.ts
├── services/             # Integração com APIs externas
│   └── googleApi.ts
├── utils/                # Funções auxiliares (ex.: sanitização)
│   └── sanitizeWorkout.ts
├── pages/                # Páginas da aplicação
│   ├── Home/
│   ├── Perfil/
│   └── Training/
└── App.tsx               # Componente raiz e roteamento
```
