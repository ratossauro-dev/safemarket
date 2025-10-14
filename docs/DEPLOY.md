# Guia de Deploy - SafeMarket

Este guia cobre diferentes opções de deploy para o SafeMarket.

## Opção 1: Render

### Backend

1. Crie uma conta no [Render](https://render.com)
2. Crie um novo **Web Service**
3. Conecte seu repositório GitHub
4. Configure:
   - **Build Command:** `cd backend && npm install && npx prisma generate`
   - **Start Command:** `cd backend && npm start`
   - **Environment:** Node
5. Adicione as variáveis de ambiente do `.env.example`
6. Crie um banco **PostgreSQL** no Render
7. Copie a `DATABASE_URL` para as variáveis de ambiente
8. Deploy!

### Frontend

1. Crie um novo **Static Site**
2. Configure:
   - **Build Command:** `cd frontend && pnpm install && pnpm run build`
   - **Publish Directory:** `frontend/dist`
3. Adicione `VITE_API_URL` apontando para a URL do backend
4. Deploy!

## Opção 2: Railway

### Backend

1. Crie uma conta no [Railway](https://railway.app)
2. Crie um novo projeto
3. Adicione um serviço **PostgreSQL**
4. Adicione um serviço **Node.js**
5. Conecte seu repositório
6. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy`
   - **Start Command:** `npm start`
7. Adicione as variáveis de ambiente
8. Deploy!

### Frontend

1. Adicione outro serviço no mesmo projeto
2. Configure:
   - **Root Directory:** `frontend`
   - **Build Command:** `pnpm install && pnpm run build`
   - **Start Command:** `pnpm run preview`
3. Adicione `VITE_API_URL`
4. Deploy!

## Opção 3: Vercel (Frontend) + Render (Backend)

### Backend no Render
Siga os passos da "Opção 1: Render - Backend"

### Frontend no Vercel

1. Crie uma conta no [Vercel](https://vercel.com)
2. Importe seu repositório
3. Configure:
   - **Root Directory:** `frontend`
   - **Build Command:** `pnpm run build`
   - **Output Directory:** `dist`
4. Adicione variável de ambiente:
   - `VITE_API_URL`: URL do backend no Render
5. Deploy!

## Opção 4: VPS (Ubuntu)

### Preparar o Servidor

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Instalar PM2
sudo npm install -g pm2

# Instalar Nginx
sudo apt install -y nginx
```

### Configurar PostgreSQL

```bash
sudo -u postgres psql

CREATE DATABASE safemarket;
CREATE USER safemarket WITH PASSWORD 'sua-senha-segura';
GRANT ALL PRIVILEGES ON DATABASE safemarket TO safemarket;
\q
```

### Deploy da Aplicação

```bash
# Clone o repositório
cd /var/www
sudo git clone <seu-repositorio> safemarket
cd safemarket

# Instalar dependências
sudo npm install

# Configurar .env
sudo cp .env.example .env
sudo nano .env
# Edite com suas configurações

# Backend
cd backend
sudo npm install
sudo npx prisma generate
sudo npx prisma migrate deploy
sudo npm run prisma:seed

# Frontend
cd ../frontend
sudo pnpm install
sudo pnpm run build

# Iniciar com PM2
cd ..
sudo pm2 start backend/src/server.js --name safemarket-backend
sudo pm2 startup
sudo pm2 save
```

### Configurar Nginx

```bash
sudo nano /etc/nginx/sites-available/safemarket
```

Adicione:

```nginx
# Backend
server {
    listen 80;
    server_name api.seudominio.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name seudominio.com www.seudominio.com;

    root /var/www/safemarket/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Ativar e reiniciar:

```bash
sudo ln -s /etc/nginx/sites-available/safemarket /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL com Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d seudominio.com -d www.seudominio.com -d api.seudominio.com
```

## Opção 5: Docker

### Criar Dockerfile para Backend

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npx prisma generate

EXPOSE 3001

CMD ["npm", "start"]
```

### Criar Dockerfile para Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install -g pnpm
RUN pnpm install

COPY . .
RUN pnpm run build

FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: safemarket
      POSTGRES_USER: safemarket
      POSTGRES_PASSWORD: senha-segura
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://safemarket:senha-segura@postgres:5432/safemarket
      NODE_ENV: production
    depends_on:
      - postgres
    volumes:
      - ./uploads:/app/uploads

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    environment:
      VITE_API_URL: http://localhost:3001/api
    depends_on:
      - backend

volumes:
  postgres_data:
```

Executar:

```bash
docker-compose up -d
```

## Checklist Pós-Deploy

- [ ] Testar registro de usuário
- [ ] Testar login
- [ ] Testar upload de imagens
- [ ] Testar criação de produto
- [ ] Testar compra
- [ ] Testar chat
- [ ] Testar painel admin
- [ ] Configurar backup do banco de dados
- [ ] Configurar monitoramento (Sentry, LogRocket, etc.)
- [ ] Configurar analytics (Google Analytics, Plausible, etc.)
- [ ] Testar emails
- [ ] Configurar domínio customizado
- [ ] Configurar SSL/HTTPS
- [ ] Testar em dispositivos móveis

## Troubleshooting

### Erro de conexão com banco de dados
- Verifique se a `DATABASE_URL` está correta
- Verifique se o PostgreSQL está rodando
- Execute `npx prisma migrate deploy`

### Erro 404 no frontend (SPA)
- Configure o servidor para redirecionar todas as rotas para `index.html`
- No Nginx: `try_files $uri $uri/ /index.html;`

### CORS Error
- Verifique se `FRONTEND_URL` no backend está correto
- Verifique se o CORS está configurado corretamente

### Upload de arquivos não funciona
- Verifique permissões da pasta `uploads`
- Verifique `MAX_FILE_SIZE` no .env
- Verifique se o Multer está configurado corretamente

## Monitoramento

### PM2 (VPS)

```bash
# Ver logs
pm2 logs safemarket-backend

# Monitorar
pm2 monit

# Restart
pm2 restart safemarket-backend
```

### Logs

- Backend: `backend/logs/`
- Nginx: `/var/log/nginx/`
- PostgreSQL: `/var/log/postgresql/`

## Backup

### Banco de Dados

```bash
# Backup
pg_dump -U safemarket safemarket > backup_$(date +%Y%m%d).sql

# Restore
psql -U safemarket safemarket < backup_20250114.sql
```

### Arquivos

```bash
# Backup uploads
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz uploads/
```

---

**Dica:** Configure backups automáticos diários usando cron jobs!

