const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');
  
  // Limpar dados existentes (cuidado em produção!)
  if (process.env.NODE_ENV === 'development') {
    await prisma.securityLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.message.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.ticket.deleteMany();
    await prisma.user.deleteMany();
    console.log('✅ Dados antigos removidos');
  }
  
  // Criar usuário admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.create({
    data: {
      email: 'admin@safemarket.com',
      password: hashedPassword,
      name: 'Administrador',
      role: 'ADMIN',
      kycStatus: 'APPROVED',
      isVerified: true,
      level: 'DIAMOND'
    }
  });
  console.log('✅ Admin criado:', admin.email);
  
  // Criar vendedor de exemplo
  const seller = await prisma.user.create({
    data: {
      email: 'seller@safemarket.com',
      password: hashedPassword,
      name: 'Vendedor Exemplo',
      role: 'SELLER',
      kycStatus: 'APPROVED',
      isVerified: true,
      level: 'GOLD',
      rating: 4.8,
      totalSales: 50
    }
  });
  console.log('✅ Vendedor criado:', seller.email);
  
  // Criar comprador de exemplo
  const buyer = await prisma.user.create({
    data: {
      email: 'buyer@safemarket.com',
      password: hashedPassword,
      name: 'Comprador Exemplo',
      role: 'BUYER',
      kycStatus: 'APPROVED',
      isVerified: true,
      level: 'SILVER'
    }
  });
  console.log('✅ Comprador criado:', buyer.email);
  
  // Criar categorias
  const categories = [
    { name: 'CS2', slug: 'cs2', description: 'Counter-Strike 2 - Contas, skins e serviços', order: 1 },
    { name: 'Valorant', slug: 'valorant', description: 'Valorant - Contas, skins e boost', order: 2 },
    { name: 'Fortnite', slug: 'fortnite', description: 'Fortnite - Contas e V-Bucks', order: 3 },
    { name: 'Softwares', slug: 'softwares', description: 'Licenças e softwares diversos', order: 4 },
    { name: 'Redes Sociais', slug: 'redes-sociais', description: 'Contas e seguidores', order: 5 },
    { name: 'Serviços', slug: 'servicos', description: 'Serviços digitais diversos', order: 6 },
    { name: 'Produtos Físicos', slug: 'produtos-fisicos', description: 'Produtos físicos em geral', order: 7 }
  ];
  
  for (const cat of categories) {
    await prisma.category.create({ data: cat });
  }
  console.log('✅ Categorias criadas:', categories.length);
  
  // Buscar categorias criadas
  const cs2Category = await prisma.category.findUnique({ where: { slug: 'cs2' } });
  const valorantCategory = await prisma.category.findUnique({ where: { slug: 'valorant' } });
  const softwareCategory = await prisma.category.findUnique({ where: { slug: 'softwares' } });
  
  // Criar produtos de exemplo
  const products = [
    {
      title: 'Conta CS2 Global Elite',
      slug: 'conta-cs2-global-elite',
      description: 'Conta CS2 rank Global Elite com mais de 500 horas jogadas. Inclui várias skins raras.',
      price: 299.90,
      stock: 3,
      categoryId: cs2Category.id,
      sellerId: seller.id,
      isDigital: true,
      images: JSON.stringify(['/uploads/products/cs2-1.jpg']),
      views: 150,
      sales: 5
    },
    {
      title: 'Boost Valorant Imortal',
      slug: 'boost-valorant-imortal',
      description: 'Serviço de boost para rank Imortal no Valorant. Realizado por jogadores profissionais.',
      price: 499.90,
      stock: 10,
      categoryId: valorantCategory.id,
      sellerId: seller.id,
      isDigital: true,
      images: JSON.stringify(['/uploads/products/valorant-1.jpg']),
      views: 200,
      sales: 8
    },
    {
      title: 'Licença Windows 11 Pro',
      slug: 'licenca-windows-11-pro',
      description: 'Licença original do Windows 11 Pro. Ativação vitalícia.',
      price: 89.90,
      stock: 50,
      categoryId: softwareCategory.id,
      sellerId: seller.id,
      isDigital: true,
      images: JSON.stringify(['/uploads/products/windows-1.jpg']),
      views: 500,
      sales: 30
    },
    {
      title: 'Conta Valorant Radiante',
      slug: 'conta-valorant-radiante',
      description: 'Conta Valorant rank Radiante com todas as skins de battle pass.',
      price: 899.90,
      stock: 1,
      categoryId: valorantCategory.id,
      sellerId: seller.id,
      isDigital: true,
      images: JSON.stringify(['/uploads/products/valorant-2.jpg']),
      views: 300,
      sales: 2
    },
    {
      title: 'Licença Office 365',
      slug: 'licenca-office-365',
      description: 'Licença Microsoft Office 365 por 1 ano. Inclui Word, Excel, PowerPoint e mais.',
      price: 149.90,
      stock: 100,
      categoryId: softwareCategory.id,
      sellerId: seller.id,
      isDigital: true,
      images: JSON.stringify(['/uploads/products/office-1.jpg']),
      views: 800,
      sales: 45
    }
  ];
  
  for (const prod of products) {
    await prisma.product.create({ data: prod });
  }
  console.log('✅ Produtos criados:', products.length);
  
  // Criar configurações iniciais
  const settings = [
    { key: 'PLATFORM_FEE', value: '5', description: 'Taxa da plataforma em porcentagem' },
    { key: 'ESCROW_MODE', value: 'manual', description: 'Modo de escrow: manual ou automático' },
    { key: 'SANDBOX_MODE', value: 'false', description: 'Modo sandbox para testes' },
    { key: 'MAINTENANCE_MODE', value: 'false', description: 'Modo de manutenção' }
  ];
  
  for (const setting of settings) {
    await prisma.settings.create({ data: setting });
  }
  console.log('✅ Configurações criadas:', settings.length);
  
  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('\n📝 Credenciais de acesso:');
  console.log('Admin: admin@safemarket.com / admin123');
  console.log('Vendedor: seller@safemarket.com / admin123');
  console.log('Comprador: buyer@safemarket.com / admin123');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

