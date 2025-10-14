import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Traduções
const resources = {
  'pt-BR': {
    translation: {
      // Navegação
      home: 'Início',
      products: 'Produtos',
      categories: 'Categorias',
      about: 'Sobre',
      contact: 'Contato',
      login: 'Entrar',
      register: 'Cadastrar',
      logout: 'Sair',
      profile: 'Perfil',
      dashboard: 'Dashboard',
      messages: 'Mensagens',
      notifications: 'Notificações',
      
      // Comum
      search: 'Buscar',
      filter: 'Filtrar',
      sort: 'Ordenar',
      price: 'Preço',
      stock: 'Estoque',
      description: 'Descrição',
      save: 'Salvar',
      cancel: 'Cancelar',
      delete: 'Deletar',
      edit: 'Editar',
      view: 'Ver',
      back: 'Voltar',
      next: 'Próximo',
      previous: 'Anterior',
      loading: 'Carregando...',
      error: 'Erro',
      success: 'Sucesso',
      
      // Produtos
      'product.title': 'Título',
      'product.price': 'Preço',
      'product.stock': 'Estoque',
      'product.category': 'Categoria',
      'product.seller': 'Vendedor',
      'product.buy': 'Comprar',
      'product.addToCart': 'Adicionar ao Carrinho',
      'product.outOfStock': 'Fora de Estoque',
      'product.digital': 'Produto Digital',
      'product.physical': 'Produto Físico',
      
      // Autenticação
      'auth.email': 'Email',
      'auth.password': 'Senha',
      'auth.confirmPassword': 'Confirmar Senha',
      'auth.name': 'Nome',
      'auth.forgotPassword': 'Esqueceu a senha?',
      'auth.noAccount': 'Não tem conta?',
      'auth.hasAccount': 'Já tem conta?',
      'auth.registerNow': 'Cadastre-se agora',
      'auth.loginNow': 'Entre agora',
      
      // KYC
      'kyc.title': 'Verificação KYC',
      'kyc.pending': 'Pendente',
      'kyc.approved': 'Aprovado',
      'kyc.rejected': 'Rejeitado',
      'kyc.uploadDocument': 'Enviar Documento',
      'kyc.uploadSelfie': 'Enviar Selfie',
      'kyc.required': 'KYC obrigatório para vender',
      
      // Pagamentos
      'payment.method': 'Método de Pagamento',
      'payment.pix': 'Pix',
      'payment.crypto': 'Criptomoeda',
      'payment.mercadoPago': 'Mercado Pago',
      'payment.pending': 'Pendente',
      'payment.paid': 'Pago',
      'payment.released': 'Liberado',
      'payment.cancelled': 'Cancelado',
      'payment.dispute': 'Disputa',
      
      // Mensagens
      'message.send': 'Enviar',
      'message.type': 'Digite uma mensagem...',
      'message.noMessages': 'Nenhuma mensagem',
      'message.startConversation': 'Iniciar conversa',
      
      // Admin
      'admin.dashboard': 'Dashboard Admin',
      'admin.users': 'Usuários',
      'admin.products': 'Produtos',
      'admin.transactions': 'Transações',
      'admin.kyc': 'Verificações KYC',
      'admin.settings': 'Configurações',
      'admin.reports': 'Relatórios',
      'admin.logs': 'Logs de Segurança'
    }
  },
  'en-US': {
    translation: {
      // Navigation
      home: 'Home',
      products: 'Products',
      categories: 'Categories',
      about: 'About',
      contact: 'Contact',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      profile: 'Profile',
      dashboard: 'Dashboard',
      messages: 'Messages',
      notifications: 'Notifications',
      
      // Common
      search: 'Search',
      filter: 'Filter',
      sort: 'Sort',
      price: 'Price',
      stock: 'Stock',
      description: 'Description',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      view: 'View',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      
      // Products
      'product.title': 'Title',
      'product.price': 'Price',
      'product.stock': 'Stock',
      'product.category': 'Category',
      'product.seller': 'Seller',
      'product.buy': 'Buy',
      'product.addToCart': 'Add to Cart',
      'product.outOfStock': 'Out of Stock',
      'product.digital': 'Digital Product',
      'product.physical': 'Physical Product',
      
      // Authentication
      'auth.email': 'Email',
      'auth.password': 'Password',
      'auth.confirmPassword': 'Confirm Password',
      'auth.name': 'Name',
      'auth.forgotPassword': 'Forgot password?',
      'auth.noAccount': "Don't have an account?",
      'auth.hasAccount': 'Already have an account?',
      'auth.registerNow': 'Register now',
      'auth.loginNow': 'Login now',
      
      // KYC
      'kyc.title': 'KYC Verification',
      'kyc.pending': 'Pending',
      'kyc.approved': 'Approved',
      'kyc.rejected': 'Rejected',
      'kyc.uploadDocument': 'Upload Document',
      'kyc.uploadSelfie': 'Upload Selfie',
      'kyc.required': 'KYC required to sell',
      
      // Payments
      'payment.method': 'Payment Method',
      'payment.pix': 'Pix',
      'payment.crypto': 'Cryptocurrency',
      'payment.mercadoPago': 'Mercado Pago',
      'payment.pending': 'Pending',
      'payment.paid': 'Paid',
      'payment.released': 'Released',
      'payment.cancelled': 'Cancelled',
      'payment.dispute': 'Dispute',
      
      // Messages
      'message.send': 'Send',
      'message.type': 'Type a message...',
      'message.noMessages': 'No messages',
      'message.startConversation': 'Start conversation',
      
      // Admin
      'admin.dashboard': 'Admin Dashboard',
      'admin.users': 'Users',
      'admin.products': 'Products',
      'admin.transactions': 'Transactions',
      'admin.kyc': 'KYC Verifications',
      'admin.settings': 'Settings',
      'admin.reports': 'Reports',
      'admin.logs': 'Security Logs'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'pt-BR',
    fallbackLng: 'pt-BR',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;

