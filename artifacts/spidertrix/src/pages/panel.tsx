import React from 'react';
import { Layout } from '../components/Layout';
import { useListOrders, useListDesigns } from '@workspace/api-client-react';
import { Package, Palette, User, FileText, ExternalLink } from 'lucide-react';
import { Link } from 'wouter';

export default function Panel() {
  const [activeTab, setActiveTab] = React.useState('pedidos');
  
  const { data: orders, isLoading: loadingOrders } = useListOrders({ page: 1 });
  const { data: designs, isLoading: loadingDesigns } = useListDesigns();

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="sticky top-24 bg-card border border-primary/20 p-6">
            <h2 className="font-heading font-bold uppercase tracking-wider text-white mb-6 border-b border-primary/20 pb-4">Centro de Control</h2>
            
            <nav className="space-y-2">
              <button 
                onClick={() => setActiveTab('pedidos')}
                className={`w-full flex items-center gap-3 font-mono text-sm px-4 py-3 transition-colors ${activeTab === 'pedidos' ? 'bg-primary/20 text-primary border border-primary/50' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`}
              >
                <Package className="w-4 h-4" />
                <span>Mis Pedidos</span>
              </button>
              <button 
                onClick={() => setActiveTab('disenos')}
                className={`w-full flex items-center gap-3 font-mono text-sm px-4 py-3 transition-colors ${activeTab === 'disenos' ? 'bg-primary/20 text-primary border border-primary/50' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`}
              >
                <Palette className="w-4 h-4" />
                <span>Diseños Guardados</span>
              </button>
              <button 
                onClick={() => setActiveTab('perfil')}
                className={`w-full flex items-center gap-3 font-mono text-sm px-4 py-3 transition-colors ${activeTab === 'perfil' ? 'bg-primary/20 text-primary border border-primary/50' : 'text-muted-foreground hover:text-white hover:bg-white/5'}`}
              >
                <User className="w-4 h-4" />
                <span>Mi Perfil</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'pedidos' && (
            <div>
              <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text mb-6">Mis Pedidos</h1>
              
              {loadingOrders ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-24 bg-card border border-primary/10 animate-pulse" />)}
                </div>
              ) : orders?.items.length === 0 ? (
                <div className="text-center py-20 border border-primary/20 bg-card/50">
                  <FileText className="w-12 h-12 text-primary/30 mx-auto mb-4" />
                  <p className="font-mono text-muted-foreground uppercase">Sin registros de síntesis</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders?.items.map(order => (
                    <div key={order.id} className="bg-card border border-primary/20 p-6 flex flex-col sm:flex-row justify-between gap-4 hover:border-primary/50 transition-colors">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono font-bold text-white text-lg">#{order.id.toString().padStart(6, '0')}</span>
                          <span className={`px-2 py-1 text-xs font-mono uppercase ${order.status === 'delivered' ? 'bg-primary/20 text-primary border border-primary' : 'bg-white/10 text-muted-foreground border border-white/20'}`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="text-sm font-mono text-muted-foreground mb-1">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-white">
                          {order.items.length} {order.items.length === 1 ? 'artefacto' : 'artefactos'}
                        </div>
                      </div>
                      <div className="flex flex-col justify-between sm:items-end">
                        <div className="font-mono font-bold text-primary text-xl">
                          ${order.total.toFixed(2)}
                        </div>
                        <button className="text-xs font-mono uppercase text-muted-foreground hover:text-white flex items-center gap-1 mt-4 sm:mt-0">
                          <ExternalLink className="w-3 h-3" /> Ver detalles
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'disenos' && (
            <div>
              <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text mb-6">Diseños Guardados</h1>
              
              {loadingDesigns ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map(i => <div key={i} className="aspect-square bg-card border border-primary/10 animate-pulse" />)}
                </div>
              ) : designs?.length === 0 ? (
                <div className="text-center py-20 border border-primary/20 bg-card/50">
                  <Palette className="w-12 h-12 text-primary/30 mx-auto mb-4" />
                  <p className="font-mono text-muted-foreground uppercase">Sin patrones guardados</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {designs?.map(design => (
                    <div key={design.id} className="bg-card border border-primary/20 p-4 group hover:border-primary/50 transition-colors">
                      <div className="aspect-square bg-black mb-4 relative overflow-hidden">
                        <img src={design.thumbnailUrl} alt={design.name} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform" />
                      </div>
                      <h3 className="font-heading font-bold text-white truncate">{design.name}</h3>
                      <p className="font-mono text-xs text-muted-foreground mt-1 truncate">{design.productName}</p>
                      <Link href={`/personalizar/${design.productId}`} className="mt-4 block text-center w-full bg-black border border-primary text-primary font-mono text-sm py-2 hover:bg-primary/20 transition-colors uppercase">
                        Sintetizar
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'perfil' && (
            <div>
              <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text mb-6">Mi Perfil</h1>
              <div className="bg-card border border-primary/20 p-8 max-w-2xl">
                <div className="space-y-6">
                  <div>
                    <label className="block font-mono text-xs text-muted-foreground uppercase mb-2">Identificador (Nombre)</label>
                    <div className="bg-black border border-primary/30 p-3 text-white font-mono">Operador_Alpha</div>
                  </div>
                  <div>
                    <label className="block font-mono text-xs text-muted-foreground uppercase mb-2">Enlace de Comunicación (Email)</label>
                    <div className="bg-black border border-primary/30 p-3 text-white font-mono">alpha@spidertrix.sys</div>
                  </div>
                  <div className="pt-6 border-t border-primary/20">
                    <button className="bg-destructive text-destructive-foreground font-heading font-bold px-6 py-3 uppercase text-sm hover:bg-destructive/90 transition-colors">
                      Desconectar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
