# 🎮 CirclePlay — Jogos com Amigos

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Backend-green?style=for-the-badge&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

> **CirclePlay** é uma plataforma e rede social privada voltada para gamificação e interação entre amigos. O ecossistema permite que usuários se conectem por meio de códigos únicos, gerenciem grupos personalizados, interajam em tempo real e disputem partidas em jogos clássicos como **Quiz**, **Stop (Adedonha)** e **Perguntas Pessoais**.

---

## 🚀 Demonstração Básica

* **Dashboard Principal:** Painel intuitivo com renderização híbrida de dados (SSR para performance e controle de sessão, e componentes isolados de hidratação no Client-side para interatividade instantânea).
* **Sistema de Amizades:** Cada usuário possui um código randômico único de identificação para envio e recebimento de solicitações.

---

## 🛠️ Stack Tecnológica & Arquitetura

O projeto foi estruturado utilizando conceitos modernos do ecossistema React e Next.js para garantir escalabilidade, segurança e excelente Core Web Vitals.

* **Frontend:**
  * **Next.js 15 (App Router):** Utilização estratégica de **Server Components (RSC)** para busca de dados direta no banco, reduzindo o bundle enviado ao cliente, combinados com **Client Components** para interações dinâmicas.
  * **TypeScript:** Tipagem estática estrita em toda a aplicação, reduzindo bugs em tempo de execução.
  * **Tailwind CSS & Shadcn/ui:** Componentização baseada em acessibilidade, consistência visual (Dark Mode nativo) e design utilitário.
  * **Lucide React:** Pacote de ícones otimizado e componentizado.

* **Backend & Infraestrutura (BaaS):**
  * **Supabase Auth:** Fluxo seguro de autenticação (Cadastro, Login e Persistência de Sessão).
  * **Supabase Database (PostgreSQL):** Modelagem relacional completa abrangendo tabelas de perfis (`profiles`), amizades (`friendships`) e membros de grupos (`group_members`).
  * **Realtime Engine:** Gatilhos e canais via WebSocket para atualizações instantâneas na camada de jogos e mensagens.

---

## 🧠 Conceitos de Engenharia Aplicados

Para os recrutadores e engenheiros de software avaliando o repositório, os seguintes padrões arquiteturais foram implementados:

1. **Hybrid Rendering Architecture:** Separação clara entre lógica de persistência e apresentação. Componentes pesados de dados rodam do lado do servidor (`server-side`), enquanto componentes interativos (ex: botões de cópia baseados em `navigator.clipboard`, triggers de modais) utilizam a diretiva `'use client'`.
2. **Database Relational Integrity:** Uso avançado de Queries Relacionais no PostgreSQL do Supabase, incluindo filtros condicionais compostos (`.or()`, `.and()`) para computar contagens exatas de amizades aceitas ou pendentes de forma performática.
3. **Defensive Programming:** Prevenção de quebras de interface usando encadeamento opcional (*Optional Chaining* — `profile?.friend_code`) e fallbacks estáticos em tempo de renderização.

---

## ⚙️ Como Executar o Projeto Localmente

### Pré-requisitos
* Node.js instalado (versão v18 ou superior recomendada)
* Uma conta ou projeto configurado no Supabase

### 1. Clonar o repositório
```bash
git clone [https://github.com/seu-usuario/circleplay.git](https://github.com/seu-usuario/circleplay.git)
cd circleplay
```

### 2. Instalar as dependências 
```bash
npm install
# ou
yarn install
```

### 3. Configurar as variáveis de ambiente 
Crie um arquivo .env.local na raiz do projeto e adicione suas chaves do Supabase:
```bash
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
```

### 4. Rodar em ambiente de desenvolvimento
```bash
npm run dev
# ou
yarn dev
```

<p align="center">
Desenvolvido com foco em UI/UX e performance. Pronto para escalar! 🚀
</p>

