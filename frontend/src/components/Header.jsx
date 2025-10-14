import { Link } from 'react-router-dom';
import { useAuthStore } from '../lib/store';
import { useTranslation } from 'react-i18next';
import { Button } from './ui/button';
import { ShoppingCart, User, LogOut, Menu, Search } from 'lucide-react';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { t } = useTranslation();
  
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">S</span>
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              SafeMarket
            </span>
          </Link>
          
          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={t('search')}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          
          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            <Link to="/products">
              <Button variant="ghost">{t('products')}</Button>
            </Link>
            
            {isAuthenticated ? (
              <>
                <Link to="/messages">
                  <Button variant="ghost" size="icon">
                    <ShoppingCart className="h-5 w-5" />
                  </Button>
                </Link>
                
                <Link to="/profile">
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </Link>
                
                <Button variant="ghost" size="icon" onClick={logout}>
                  <LogOut className="h-5 w-5" />
                </Button>
                
                {user?.role === 'SELLER' && (
                  <Link to="/seller/dashboard">
                    <Button variant="default">Painel Vendedor</Button>
                  </Link>
                )}
                
                {user?.role === 'ADMIN' && (
                  <Link to="/admin/dashboard">
                    <Button variant="default">Admin</Button>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">{t('login')}</Button>
                </Link>
                <Link to="/register">
                  <Button variant="default">{t('register')}</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

