import React from 'react';
import { Product } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { SpiderSymbol } from './SpiderSymbol';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="group relative bg-card border border-primary/20 rounded-lg overflow-hidden hover:border-primary/80 transition-all duration-300 hover:neon-glow">
      <div className="aspect-[4/5] relative overflow-hidden bg-black/50">
        <div className="absolute inset-0 flex items-center justify-center text-primary/20 group-hover:scale-110 transition-transform duration-500">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <SpiderSymbol className="w-24 h-24" />
          )}
        </div>
        
        {/* Overlay buttons */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/80 to-transparent">
          <Link href={`/personalizar/${product.id}`} className="w-full block text-center bg-primary text-black font-heading font-bold py-3 uppercase tracking-wider hover:bg-primary/90 transition-colors">
            Personalizar
          </Link>
        </div>
      </div>
      
      <div className="p-4">
        <div className="text-xs text-primary/70 font-mono mb-1">{product.category}</div>
        <h3 className="font-heading font-bold text-lg text-white mb-2">{product.name}</h3>
        <div className="flex justify-between items-center font-mono">
          <div className="text-muted-foreground text-sm">Desde</div>
          <div className="text-primary font-bold">${product.basePrice.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}
