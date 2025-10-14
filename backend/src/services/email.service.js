const nodemailer = require('nodemailer');

/**
 * Configurar transporter do Nodemailer
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

/**
 * Enviar email genérico
 */
const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'SafeMarket <noreply@safemarket.com>',
      to,
      subject,
      html
    });
    
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Email de boas-vindas
 */
const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #7c3aed;">Bem-vindo ao SafeMarket!</h1>
      <p>Olá ${user.name || user.email},</p>
      <p>Obrigado por se cadastrar no SafeMarket, a plataforma de marketplace mais segura.</p>
      <p>Para começar a vender, você precisa completar a verificação KYC (Know Your Customer).</p>
      <p>
        <a href="${process.env.FRONTEND_URL}/kyc" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Completar Verificação KYC
        </a>
      </p>
      <p>Se você tiver alguma dúvida, entre em contato com nosso suporte.</p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(user.email, 'Bem-vindo ao SafeMarket', html);
};

/**
 * Email de aprovação KYC
 */
const sendKYCApprovedEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #10b981;">KYC Aprovado!</h1>
      <p>Olá ${user.name || user.email},</p>
      <p>Sua verificação KYC foi aprovada com sucesso! 🎉</p>
      <p>Agora você pode começar a vender produtos no SafeMarket.</p>
      <p>
        <a href="${process.env.FRONTEND_URL}/seller/dashboard" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Ir para Painel do Vendedor
        </a>
      </p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(user.email, 'KYC Aprovado - SafeMarket', html);
};

/**
 * Email de rejeição KYC
 */
const sendKYCRejectedEmail = async (user, reason) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #ef4444;">KYC Rejeitado</h1>
      <p>Olá ${user.name || user.email},</p>
      <p>Infelizmente, sua verificação KYC foi rejeitada.</p>
      <p><strong>Motivo:</strong> ${reason}</p>
      <p>Por favor, envie novos documentos para análise.</p>
      <p>
        <a href="${process.env.FRONTEND_URL}/kyc" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Reenviar Documentos
        </a>
      </p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(user.email, 'KYC Rejeitado - SafeMarket', html);
};

/**
 * Email de nova venda
 */
const sendNewSaleEmail = async (seller, transaction, product) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #10b981;">Nova Venda Realizada!</h1>
      <p>Olá ${seller.name || seller.email},</p>
      <p>Você realizou uma nova venda! 🎉</p>
      <p><strong>Produto:</strong> ${product.title}</p>
      <p><strong>Valor:</strong> R$ ${transaction.amount.toFixed(2)}</p>
      <p><strong>Taxa da Plataforma:</strong> R$ ${transaction.platformFee.toFixed(2)}</p>
      <p><strong>Você Receberá:</strong> R$ ${transaction.sellerAmount.toFixed(2)}</p>
      <p>O pagamento está em escrow e será liberado após a confirmação do comprador.</p>
      <p>
        <a href="${process.env.FRONTEND_URL}/seller/sales" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Ver Detalhes da Venda
        </a>
      </p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(seller.email, 'Nova Venda - SafeMarket', html);
};

/**
 * Email de nova compra
 */
const sendNewPurchaseEmail = async (buyer, transaction, product) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #7c3aed;">Compra Confirmada!</h1>
      <p>Olá ${buyer.name || buyer.email},</p>
      <p>Sua compra foi confirmada com sucesso! 🎉</p>
      <p><strong>Produto:</strong> ${product.title}</p>
      <p><strong>Valor:</strong> R$ ${transaction.amount.toFixed(2)}</p>
      <p><strong>Método de Pagamento:</strong> ${transaction.paymentMethod}</p>
      <p>O vendedor foi notificado e entrará em contato em breve.</p>
      <p>
        <a href="${process.env.FRONTEND_URL}/purchases" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Ver Minhas Compras
        </a>
      </p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(buyer.email, 'Compra Confirmada - SafeMarket', html);
};

/**
 * Email de nova mensagem
 */
const sendNewMessageEmail = async (recipient, sender) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #7c3aed;">Nova Mensagem</h1>
      <p>Olá ${recipient.name || recipient.email},</p>
      <p>Você recebeu uma nova mensagem de ${sender.name || sender.email}.</p>
      <p>
        <a href="${process.env.FRONTEND_URL}/messages" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Ver Mensagens
        </a>
      </p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(recipient.email, 'Nova Mensagem - SafeMarket', html);
};

/**
 * Email de recuperação de senha
 */
const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #7c3aed;">Recuperação de Senha</h1>
      <p>Olá ${user.name || user.email},</p>
      <p>Você solicitou a recuperação de senha da sua conta SafeMarket.</p>
      <p>Clique no botão abaixo para redefinir sua senha:</p>
      <p>
        <a href="${resetUrl}" 
           style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Redefinir Senha
        </a>
      </p>
      <p>Este link expira em 1 hora.</p>
      <p>Se você não solicitou esta recuperação, ignore este email.</p>
      <p>Atenciosamente,<br>Equipe SafeMarket</p>
    </div>
  `;
  
  return sendEmail(user.email, 'Recuperação de Senha - SafeMarket', html);
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendKYCApprovedEmail,
  sendKYCRejectedEmail,
  sendNewSaleEmail,
  sendNewPurchaseEmail,
  sendNewMessageEmail,
  sendPasswordResetEmail
};

