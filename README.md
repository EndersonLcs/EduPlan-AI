# EduPlan AI

Plataforma inteligente para gestão de planos de aula com suporte a IA generativa.

## Tecnologias e Escolhas Técnicas
- **Backend:** Node.js com Express e Prisma ORM (escolhido pela tipagem forte e produtividade).
- **Frontend:** React com TailwindCSS e Lucide Icons (foco em performance e interface responsiva).
- **IA:** Integração com Google Gemini 2.5 para geração automatizada de planos.
- **Banco de Dados:** PostgreSQL (robustez para dados relacionais).
- **DevOps:** Docker & Docker Compose para garantir que o ambiente rode igual em qualquer máquina.

## Como rodar o projeto
Certifique-se de ter o Docker instalado e o Node.js na sua máquina.

1. Clone o repositório:
   `git clone <url-do-seu-repo>`
2. Acesse a pasta do projeto:
   `cd <nome-da-pasta>`
3. Configure as variáveis de ambiente:
   `cp .env.example .env` (preencha o arquivo `.env` com sua `AI_API_KEY`)
4. Suba o backend (API e Banco) com Docker:
   `docker-compose up --build`
5. Em um **novo terminal**, acesse o frontend e inicie a interface:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
6. Acesse a aplicação em: http://localhost:5173

## Diferenciais Implementados (Bônus)
**Busca Parcial Inteligente:** Filtro de tags que permite busca por fragmentos (ex: "prog" encontra "programação").

**Observabilidade:** Logs estruturados no backend para monitoramento de latência e erros.

**UX Robusta:** Interface com estados de carregamento, tratamento de erros no Modal e paginação eficiente.

**Validação de Dados:** Uso de Zod para garantir que apenas dados válidos entrem no banco.