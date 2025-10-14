require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Socket.IO para chat em tempo real
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware de segurança
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos (uploads)
app.use('/uploads', express.static('uploads'));

// Rotas
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/transactions', require('./routes/transaction.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
app.use('/api/messages', require('./routes/message.routes'));
app.use('/api/comments', require('./routes/comment.routes'));
app.use('/api/tickets', require('./routes/ticket.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

// Rota de health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    sandboxMode: process.env.SANDBOX_MODE === 'true'
  });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({ 
    message: 'SafeMarket API',
    version: '1.0.0',
    documentation: '/api/docs'
  });
});

// Socket.IO para chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Entrar em sala privada (chat entre dois usuários)
  socket.on('join_chat', (data) => {
    const { userId, otherUserId } = data;
    const roomId = [userId, otherUserId].sort().join('_');
    socket.join(roomId);
    console.log(`User ${userId} joined room ${roomId}`);
  });
  
  // Enviar mensagem
  socket.on('send_message', (data) => {
    const { senderId, receiverId, message } = data;
    const roomId = [senderId, receiverId].sort().join('_');
    io.to(roomId).emit('receive_message', {
      senderId,
      message,
      timestamp: new Date()
    });
  });
  
  // Notificação de digitação
  socket.on('typing', (data) => {
    const { senderId, receiverId } = data;
    const roomId = [senderId, receiverId].sort().join('_');
    socket.to(roomId).emit('user_typing', { userId: senderId });
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Middleware de erro global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 SafeMarket API running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🧪 Sandbox mode: ${process.env.SANDBOX_MODE === 'true' ? 'ON' : 'OFF'}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

// Exportar io para uso em outros módulos
module.exports = { app, io };

