import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Shield, Lock, CreditCard, MessageCircle, Star, TrendingUp } from 'lucide-react';

export default function HomePage() {
  const { t } = useTranslation();
  
  const features = [
    {
      icon: Shield,
      title: 'Verificação KYC',
      description: 'Todos os vendedores passam por verificação de identidade rigorosa'
    },
    {
      icon: Lock,
      title: 'Sistema Escrow',
      description: 'Pagamentos seguros com liberação manual ou automática'
    },
    {
      icon: CreditCard,
      title: 'Múltiplos Pagamentos',
      description: 'Pix, Criptomoedas, Mercado Pago e mais'
    },
    {
      icon: MessageCircle,
      title: 'Chat em Tempo Real',
      description: 'Converse diretamente com compradores e vendedores'
    },
    {
      icon: Star,
      title: 'Sistema de Reputação',
      description: 'Avaliações e níveis de confiança para todos os usuários'
    },
    {
      icon: TrendingUp,
      title: 'Painel Completo',
      description: 'Gerencie suas vendas e compras em um só lugar'
    }
  ];
  
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-fade-in">
          SafeMarket
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          O marketplace mais seguro para comprar e vender produtos digitais e físicos
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/products">
            <Button size="lg" className="text-lg px-8">
              Explorar Produtos
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="outline" className="text-lg px-8">
              Começar a Vender
            </Button>
          </Link>
        </div>
      </section>
      
      {/* Features */}
      <section>
        <h2 className="text-3xl font-bold text-center mb-12">Por que escolher o SafeMarket?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-lg border border-border bg-card hover:border-primary transition-colors"
            >
              <feature.icon className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Stats */}
      <section className="bg-card rounded-lg p-12 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-primary mb-2">10,000+</div>
            <div className="text-muted-foreground">Usuários Ativos</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">50,000+</div>
            <div className="text-muted-foreground">Produtos Vendidos</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">99.9%</div>
            <div className="text-muted-foreground">Satisfação</div>
          </div>
        </div>
      </section>
      
      {/* CTA */}
      <section className="text-center py-16 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
        <h2 className="text-3xl font-bold mb-4">Pronto para começar?</h2>
        <p className="text-xl text-muted-foreground mb-8">
          Junte-se a milhares de usuários que confiam no SafeMarket
        </p>
        <Link to="/register">
          <Button size="lg" className="text-lg px-12">
            Criar Conta Grátis
          </Button>
        </Link>
      </section>
    </div>
  );
}

