import React from 'react';
import { Link } from 'wouter';
import { SpiderSymbol } from './SpiderSymbol';
import { Background } from './Background';
import { ShoppingCart, User, Menu } from 'lucide-react';
import { useSpiderStore } from '../lib/store';

export function Layout({ children }: { children: React.ReactNode }) {
  const cart = useSpiderStore(state => state.cart);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <Background />
      
      <header className="sticky top-0 z-50 border-b border-primary/20 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <SpiderSymbol className="w-10 h-10 text-primary group-hover:animate-pulse" animated />
            <span className="font-heading font-bold text-xl tracking-wider text-white group-hover:neon-text transition-all">SPIDERTRIX</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/catalogo" className="text-sm font-medium hover:text-primary transition-colors uppercase tracking-widest">Catálogo</Link>
            <Link href="/personalizar/1" className="text-sm font-medium hover:text-primary transition-colors uppercase tracking-widest">Personalizar</Link>
          </nav>
          
          <div className="flex items-center gap-4">
            <Link href="/login" className="p-2 hover:bg-primary/10 rounded-full text-white hover:text-primary transition-colors">
              <User className="w-5 h-5" />
            </Link>
            <Link href="/carrito" className="p-2 hover:bg-primary/10 rounded-full text-white hover:text-primary transition-colors relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button className="md:hidden p-2 text-white hover:text-primary">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>
      
      <main className="flex-1">
        {children}
      </main>
      
      <footer className="border-t border-primary/20 bg-background py-12 mt-20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-3 mb-4">
              <SpiderSymbol className="w-8 h-8 text-primary" />
              <span className="font-heading font-bold text-lg text-white">SPIDERTRIX</span>
            </Link>
            <p className="text-sm text-muted-foreground font-mono">
              Tecnología alienígena. Expresión personal. Configuración completada.
            </p>
          </div>
          <div>
            <h3 className="font-heading text-sm text-white mb-4">SISTEMA</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/catalogo" className="hover:text-primary">Catálogo</Link></li>
              <li><Link href="/personalizar/1" className="hover:text-primary">Personalizar</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm text-white mb-4">USUARIO</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/panel" className="hover:text-primary">Panel</Link></li>
              <li><Link href="/login" className="hover:text-primary">Conectar</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading text-sm text-white mb-4">ESTADO</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
              Sistemas en línea
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
