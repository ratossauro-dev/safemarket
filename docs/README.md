# SafeMarket - Documentação Completa

## Visão Geral

SafeMarket é uma plataforma de marketplace completa desenvolvida com as seguintes tecnologias:

### Backend
- **Node.js** + **Express** - Framework web
- **Prisma ORM** - ORM para PostgreSQL
- **PostgreSQL** - Banco de dados relacional
- **Socket.IO** - Chat em tempo real
- **JWT** - Autenticação
- **Multer** - Upload de arquivos
- **Nodemailer** - Envio de emails

### Frontend
- **React 19** - Framework UI
- **Tailwind CSS** - Estilização
- **React Router** - Roteamento
- **Zustand** - Gerenciamento de estado
- **React Query** - Gerenciamento de dados
- **i18next** - Internacionalização (PT-BR/EN-US)
- **Socket.IO Client** - Chat em tempo real

## Estrutura do Projeto

```
/safemarket
 ┣ /frontend            → React + Tailwind + i18next
 ┣ /backend             → Node.js + Express + Prisma + PostgreSQL
 ┣ /shared              → Tipos, helpers, configs comuns
 ┣ /uploads             → Arquivos de produtos, imagens, documentos
 ┣ /scripts             → Scripts de build e deploy
 ┗ /docs                → Documentação
```

## Instalação

### Pré-requisitos
- Node.js 18+
- PostgreSQL 14+
- npm ou pnpm

### Passo a Passo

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
cd backend
npx prisma migrate dev
npx prisma generate

# Execute o seed (dados de exemplo)
npm run prisma:seed
```

4. **Inicie o projeto**

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
pnpm run dev
```

## URLs

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **Prisma Studio:** `cd backend && npx prisma studio`

## Credenciais de Teste

Após executar o seed, você pode usar:

- **Admin:** admin@safemarket.com / admin123
- **Vendedor:** seller@safemarket.com / admin123
- **Comprador:** buyer@safemarket.com / admin123

## Funcionalidades Principais

### 1. Sistema de Autenticação
- Registro e login com email/senha
- JWT com refresh tokens
- Recuperação de senha
- OAuth opcional (Google, Discord, GitHub)

### 2. Verificação KYC
- Upload de documento e selfie
- Aprovação/rejeição manual pelo admin
- Obrigatório para vendedores

### 3. Produtos
- CRUD completo
- Upload de múltiplas imagens
- Categorias pré-definidas
- Busca e filtros
- Produtos digitais e físicos

### 4. Sistema de Pagamentos
- **Pix** - Pagamento instantâneo brasileiro
- **Criptomoedas** - BTC, ETH, USDT
- **Mercado Pago** - Gateway brasileiro
- **Ghosts Pay** - Gateway configurável
- **Mongo Pay** - Gateway configurável

### 5. Sistema de Escrow
- Pagamentos seguros
- Liberação manual ou automática
- Proteção para comprador e vendedor

### 6. Chat em Tempo Real
- Socket.IO
- Mensagens privadas entre comprador e vendedor
- Notificações de digitação
- Histórico de conversas

### 7. Sistema de Reputação
- Níveis: Bronze, Prata, Ouro, Diamante
- Baseado em vendas e avaliações
- Comentários e ratings nos produtos

### 8. Painel Administrativo
- Dashboard com gráficos
- Aprovação de KYC
- Gerenciamento de usuários, produtos e categorias
- Resolução de disputas
- Configurações da plataforma
- Logs de segurança
- Relatórios de vendas e usuários

### 9. Modo Sandbox
- Testes sem pagamentos reais
- Simula todo o fluxo de compra
- Ative no .env: `SANDBOX_MODE="true"`

### 10. Multi-idioma
- Português (PT-BR)
- Inglês (EN-US)
- Fácil adicionar novos idiomas

## Rotas da API

### Autenticação (`/api/auth`)
- `POST /register` - Registrar usuário
- `POST /login` - Login
- `POST /logout` - Logout
- `POST /refresh` - Renovar token
- `POST /forgot-password` - Recuperar senha
- `POST /reset-password` - Redefinir senha
- `GET /me` - Dados do usuário autenticado

### Usuários (`/api/users`)
- `GET /profile/:id` - Perfil público
- `PUT /profile` - Atualizar perfil
- `POST /kyc` - Enviar documentos KYC
- `GET /kyc/status` - Status do KYC
- `PUT /upgrade-to-seller` - Tornar-se vendedor
- `GET /stats` - Estatísticas do usuário

### Produtos (`/api/products`)
- `GET /` - Listar produtos
- `GET /featured` - Produtos em destaque
- `GET /search` - Buscar produtos
- `GET /:slug` - Detalhes do produto
- `POST /` - Criar produto (vendedor)
- `PUT /:id` - Atualizar produto (vendedor)
- `DELETE /:id` - Deletar produto (vendedor)
- `GET /seller/my-products` - Produtos do vendedor

### Categorias (`/api/categories`)
- `GET /` - Listar categorias
- `GET /:slug` - Categoria por slug
- `POST /` - Criar categoria (admin)
- `PUT /:id` - Atualizar categoria (admin)
- `DELETE /:id` - Deletar categoria (admin)

### Transações (`/api/transactions`)
- `GET /` - Listar transações do usuário
- `GET /:id` - Detalhes da transação
- `POST /` - Criar transação (compra)
- `PUT /:id/release` - Liberar escrow
- `PUT /:id/dispute` - Abrir disputa
- `PUT /:id/cancel` - Cancelar transação

### Pagamentos (`/api/payments`)
- `GET /methods` - Métodos disponíveis
- `POST /pix` - Gerar pagamento Pix
- `POST /crypto` - Gerar pagamento cripto
- `POST /mercadopago` - Criar pagamento Mercado Pago
- `POST /ghosts-pay` - Criar pagamento Ghosts Pay
- `POST /mongo-pay` - Criar pagamento Mongo Pay

### Mensagens (`/api/messages`)
- `GET /` - Listar conversas
- `GET /:userId` - Mensagens com usuário
- `POST /` - Enviar mensagem
- `PUT /:id/read` - Marcar como lida
- `DELETE /:id` - Deletar mensagem

### Comentários (`/api/comments`)
- `GET /product/:productId` - Comentários do produto
- `POST /` - Criar comentário
- `PUT /:id` - Atualizar comentário
- `DELETE /:id` - Deletar comentário

### Tickets (`/api/tickets`)
- `GET /` - Listar tickets do usuário
- `GET /:id` - Detalhes do ticket
- `POST /` - Criar ticket
- `PUT /:id/respond` - Responder ticket (admin)
- `PUT /:id/close` - Fechar ticket

### Admin (`/api/admin`)
- `GET /dashboard` - Dados do dashboard
- `GET /kyc/pending` - KYCs pendentes
- `PUT /kyc/:userId/approve` - Aprovar KYC
- `PUT /kyc/:userId/reject` - Rejeitar KYC
- `GET /settings` - Configurações
- `PUT /settings` - Atualizar configurações
- `GET /security-logs` - Logs de segurança
- `GET /reports/sales` - Relatório de vendas
- `GET /reports/users` - Relatório de usuários
- `PUT /products/:id/suspend` - Suspender produto
- `PUT /disputes/:id/resolve` - Resolver disputa

## Variáveis de Ambiente

### Backend (.env)

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/safemarket"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server
NODE_ENV="development"
PORT=3001
FRONTEND_URL="http://localhost:3000"

# Email (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Payment Gateways
MERCADO_PAGO_ACCESS_TOKEN=""
PIX_KEY="your-pix-key@email.com"
CRYPTO_BTC_ADDRESS=""
CRYPTO_ETH_ADDRESS=""
CRYPTO_USDT_ADDRESS=""
GHOSTS_PAY_API_KEY=""
MONGO_PAY_API_KEY=""

# Platform Settings
PLATFORM_FEE_PERCENTAGE=5
ESCROW_MODE="manual"
SANDBOX_MODE="false"
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001
```

## Deploy

### Render / Railway / Vercel

1. Configure as variáveis de ambiente
2. Configure o banco de dados PostgreSQL
3. Execute as migrações: `npx prisma migrate deploy`
4. Build: `npm run build`
5. Start: `npm start`

### VPS

1. Clone o repositório
2. Configure o .env
3. Instale as dependências: `npm install`
4. Execute as migrações: `cd backend && npx prisma migrate deploy`
5. Build: `npm run build`
6. Use PM2 para gerenciar: `pm2 start npm --name "safemarket" -- start`

## Segurança

- ✅ Helmet para headers HTTP seguros
- ✅ CORS configurado
- ✅ Rate limiting
- ✅ Sanitização de dados
- ✅ JWT com refresh tokens
- ✅ Senhas com bcrypt
- ✅ Validação de entrada com express-validator
- ✅ Logs de segurança
- ✅ Detecção de IP duplicado
- ✅ Sistema antifraude

## Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## Licença

MIT License - veja o arquivo LICENSE para detalhes.

## Suporte

- Email: support@safemarket.com
- Discord: https://discord.gg/safemarket
- GitHub Issues: https://github.com/safemarket/issues

---

**SafeMarket** - Marketplace seguro e confiável 🛡️

