import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { useListProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useListCategories } from '@workspace/api-client-react';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  
  const { data: productsData, isLoading } = useListProducts({ search: search || undefined, page, limit: 10 });
  const { data: categories } = useListCategories();
  
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    basePrice: 0,
    customizationPrice: 0,
    stock: 0,
    images: [''],
    isActive: true
  });

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        category: product.category,
        basePrice: product.basePrice,
        customizationPrice: product.customizationPrice,
        stock: product.stock,
        images: product.images?.length ? product.images : [''],
        isActive: product.isActive
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        category: categories?.[0]?.slug || '',
        basePrice: 0,
        customizationPrice: 0,
        stock: 0,
        images: [''],
        isActive: true
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      images: formData.images.filter(url => url.trim() !== '')
    };

    if (editingProduct) {
      updateProduct.mutate({ id: editingProduct.id, data: payload }, {
        onSuccess: () => {
          toast({ title: 'ÉXITO', description: 'Artefacto actualizado correctamente.' });
          setIsModalOpen(false);
          queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        }
      });
    } else {
      createProduct.mutate({ data: payload }, {
        onSuccess: () => {
          toast({ title: 'ÉXITO', description: 'Nuevo artefacto creado en la matriz.' });
          setIsModalOpen(false);
          queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm('¿Confirmar eliminación de este artefacto? Esta acción es irreversible.')) {
      deleteProduct.mutate({ id }, {
        onSuccess: () => {
          toast({ title: 'ELIMINADO', description: 'Artefacto purgado del sistema.' });
          queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        }
      });
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 border-b border-primary/20 pb-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text">Gestión de Artefactos</h1>
            <p className="text-primary font-mono text-sm mt-1">Control de catálogo base</p>
          </div>
          
          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..." 
                className="pl-10 bg-black border-primary/30 font-mono text-white"
              />
            </div>
            <button 
              onClick={() => handleOpenModal()}
              className="bg-primary text-black px-4 py-2 font-heading font-bold uppercase text-sm hover:bg-white transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Nuevo
            </button>
          </div>
        </div>

        <div className="bg-card border border-primary/20">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-mono text-muted-foreground uppercase bg-black/50 border-b border-primary/30">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Imagen</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Precio Base</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="font-mono text-white divide-y divide-primary/10">
                {isLoading ? (
                  <tr><td colSpan={8} className="text-center py-8 text-primary animate-pulse">Cargando datos...</td></tr>
                ) : productsData?.items.map((product) => (
                  <tr key={product.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-4 py-3 text-primary">#{product.id}</td>
                    <td className="px-4 py-3">
                      <div className="w-10 h-10 bg-black border border-primary/20">
                        {product.images?.[0] && <img src={product.images[0]} alt="" className="w-full h-full object-cover" />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-heading font-bold">{product.name}</td>
                    <td className="px-4 py-3 uppercase text-xs">{product.category}</td>
                    <td className="px-4 py-3">${product.basePrice.toFixed(2)}</td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-[10px] uppercase border ${product.isActive ? 'text-primary border-primary' : 'text-muted-foreground border-muted-foreground'}`}>
                        {product.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(product)} className="p-1 text-muted-foreground hover:text-primary transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-1 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination could go here */}
          <div className="p-4 border-t border-primary/20 flex justify-between items-center text-xs font-mono text-muted-foreground">
            <div>Total: {productsData?.total || 0}</div>
            <div className="flex gap-2">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 border border-primary/30 hover:border-primary disabled:opacity-50"
              >
                Anterior
              </button>
              <button 
                disabled={!productsData || page * 10 >= productsData.total}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border border-primary/30 hover:border-primary disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>

        {/* Create/Edit Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="bg-card border border-primary/50 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-heading uppercase text-xl text-primary border-b border-primary/20 pb-2">
                {editingProduct ? 'Modificar Artefacto' : 'Nuevo Artefacto'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4 font-mono mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Nombre</label>
                  <Input 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Categoría</label>
                  <select 
                    value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-black border border-primary/30 p-2 text-sm focus:border-primary focus:outline-none" required
                  >
                    {categories?.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Precio Base ($)</label>
                  <Input 
                    type="number" step="0.01" value={formData.basePrice} onChange={e => setFormData({...formData, basePrice: parseFloat(e.target.value)})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Precio Personalización ($)</label>
                  <Input 
                    type="number" step="0.01" value={formData.customizationPrice} onChange={e => setFormData({...formData, customizationPrice: parseFloat(e.target.value)})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Stock</label>
                  <Input 
                    type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2 flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})}
                      className="accent-primary w-4 h-4"
                    />
                    <span className="text-sm uppercase">Artefacto Activo</span>
                  </label>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground uppercase">Descripción</label>
                <textarea 
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-black border border-primary/30 p-2 text-sm focus:border-primary focus:outline-none min-h-[100px]"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground uppercase">URL de Imagen</label>
                <Input 
                  value={formData.images[0]} onChange={e => setFormData({...formData, images: [e.target.value]})}
                  className="bg-black border-primary/30 focus-visible:ring-primary" placeholder="https://..."
                />
              </div>
              
              <div className="pt-4 border-t border-primary/20 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-primary/30 text-white uppercase text-sm hover:bg-white/5">
                  Cancelar
                </button>
                <button type="submit" disabled={createProduct.isPending || updateProduct.isPending} className="px-6 py-2 bg-primary text-black font-heading font-bold uppercase text-sm hover:bg-white transition-colors">
                  {editingProduct ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
