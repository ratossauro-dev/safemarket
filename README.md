# SafeMarket

**SafeMarket** é uma plataforma de marketplace completa onde usuários podem vender produtos digitais e físicos com segurança máxima, verificação de identidade (KYC), sistema de escrow, chat integrado, comentários, painel administrativo e suporte multi-idioma.

## 🚀 Características

### Segurança
- ✅ Verificação KYC obrigatória para vendedores (documento + selfie)
- ✅ Sistema de escrow manual/automático
- ✅ Autenticação JWT com refresh tokens
- ✅ Sistema antifraude (IP duplicado, múltiplas contas)
- ✅ Rate limiting e sanitização de dados

### Pagamentos
- 💳 Múltiplos gateways configuráveis:
  - Pix
  - Criptomoedas (BTC, ETH, USDT)
  - Mercado Pago
  - Ghosts Pay
  - Mongo Pay
- 💰 Taxa da plataforma configurável (padrão: 5%)
- 📊 Histórico completo de transações

### Usuários
- 👤 Sistema de reputação (Bronze, Prata, Ouro, Diamante)
- 🔐 Login/registro com email + senha
- 🌐 OAuth opcional (Google, Discord, GitHub)
- 📧 Notificações por e-mail
- 🌍 Multi-idioma (PT-BR / EN-US)

### Produtos
- 📦 Categorias pré-definidas: CS2, Valorant, Fortnite, Softwares, Redes Sociais, Serviços, Produtos físicos
- 💬 Comentários públicos + perguntas/respostas
- 💬 Chat privado comprador ↔ vendedor
- 📸 Upload de múltiplas imagens
- 📊 Sistema de estoque

### Painel Admin
- 📈 Dashboard com gráficos (vendas, usuários, taxas)
- ✅ Aprovação manual de KYC
- ⚙️ Gerenciamento de usuários, produtos, categorias
- 💳 Configuração de gateways de pagamento
- 🎫 Sistema de tickets/suporte
- 🧪 Modo sandbox para testes

## 📁 Estrutura do Projeto

```
/safemarket
 ┣ /frontend            → React + Tailwind + i18next
 ┣ /backend             → Node.js + Express + Prisma + PostgreSQL
 ┣ /shared              → Tipos, helpers, configs comuns
 ┣ /uploads             → Arquivos de produtos, imagens, documentos
 ┣ /scripts             → Scripts de build e deploy
 ┣ /docs                → Documentação
 ┗ .env                 → Configuração do banco, gateways, chaves API
```

## 🛠️ Tecnologias

### Frontend
- React 18
- Tailwind CSS
- React Router
- i18next (multi-idioma)
- Axios
- React Query

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Helmet, CORS, Rate Limit
- Multer (upload de arquivos)
- Nodemailer (e-mails)

## 📦 Instalação

### Pré-requisitos
- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

### Passo a passo

1. **Clone o repositório**
```bash
git clone <repository-url>
cd safemarket
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure o banco de dados**
```bash
# Copie o .env.example para .env
cp .env.example .env

# Edite o .env com suas configurações
nano .env

# Execute as migrações do Prisma
npm run prisma:migrate
```

4. **Inicie o projeto**

**Modo desenvolvimento:**
```bash
npm run dev
```

**Modo produção:**
```bash
npm run build
npm start
```

## 🌐 URLs

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **Prisma Studio:** `npm run prisma:studio`

## 📚 Documentação

Consulte a pasta `/docs` para documentação detalhada sobre:
- Rotas da API
- Models do banco de dados
- Fluxo de pagamentos
- Sistema de KYC
- Configuração de gateways

## 🧪 Modo Sandbox

O SafeMarket possui um modo sandbox completo para testar:
- Compras simuladas
- Sistema de escrow
- Taxas e disputas
- Sem pagamentos reais

Ative no `.env`:
```
SANDBOX_MODE="true"
```

## 🚀 Deploy

O projeto está pronto para deploy em:
- Render
- Railway
- Vercel
- VPS própria

Consulte `/docs/DEPLOY.md` para instruções detalhadas.

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor, leia o guia de contribuição antes de submeter PRs.

## 📧 Suporte

Para suporte, entre em contato através do sistema de tickets interno ou envie um e-mail para support@safemarket.com.

---

**SafeMarket** - Marketplace seguro e confiável 🛡️

