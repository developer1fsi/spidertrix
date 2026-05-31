import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { ProductCard } from '../components/ProductCard';
import { useListProducts, useListCategories, ListProductsSort } from '@workspace/api-client-react';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [sort, setSort] = useState<ListProductsSort>('newest');

  const { data: categories } = useListCategories();
  const { data: productData, isLoading } = useListProducts({
    search: search || undefined,
    category: category || undefined,
    sort,
    limit: 20
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="sticky top-24 bg-card border border-primary/20 p-6">
            <div className="flex items-center gap-2 mb-6 text-primary border-b border-primary/20 pb-4">
              <Filter className="w-5 h-5" />
              <h2 className="font-heading font-bold uppercase tracking-wider">Parámetros</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-mono text-sm text-muted-foreground mb-3 uppercase">Categorías</h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => setCategory(undefined)}
                    className={`block w-full text-left font-mono text-sm ${!category ? 'text-primary neon-text' : 'text-white hover:text-primary'}`}
                  >
                    [{!category ? 'x' : ' '}] Todo el Sistema
                  </button>
                  {categories?.map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => setCategory(cat.slug)}
                      className={`block w-full text-left font-mono text-sm ${category === cat.slug ? 'text-primary neon-text' : 'text-white hover:text-primary'}`}
                    >
                      [{category === cat.slug ? 'x' : ' '}] {cat.name} <span className="text-muted-foreground">({cat.productCount})</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-mono text-sm text-muted-foreground mb-3 uppercase">Ordenación</h3>
                <select 
                  value={sort}
                  onChange={(e) => setSort(e.target.value as ListProductsSort)}
                  className="w-full bg-black border border-primary/30 text-white font-mono p-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="newest">Más Recientes</option>
                  <option value="popular">Más Populares</option>
                  <option value="price_asc">Precio: Menor a Mayor</option>
                  <option value="price_desc">Precio: Mayor a Menor</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text">Matriz de Productos</h1>
              <p className="text-primary font-mono text-sm mt-1">{'//'} {productData?.total || 0} artefactos encontrados</p>
            </div>
            
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar identificador..." 
                className="pl-10 bg-black border-primary/30 font-mono text-white placeholder:text-muted-foreground focus-visible:ring-primary focus-visible:border-primary"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-card border border-primary/10 aspect-[4/5] animate-pulse"></div>
              ))}
            </div>
          ) : productData?.items.length === 0 ? (
            <div className="py-20 text-center border border-primary/20 bg-card/50">
              <SlidersHorizontal className="w-12 h-12 text-primary/50 mx-auto mb-4" />
              <h3 className="font-heading font-bold text-xl text-white mb-2">SIN RESULTADOS</h3>
              <p className="font-mono text-muted-foreground">Ajusta los parámetros de búsqueda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {productData?.items.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
