import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { useListCoupons, useCreateCoupon, CouponInputType } from '@workspace/api-client-react';
import { Plus, Ticket } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminCoupons() {
  const { data: coupons, isLoading } = useListCoupons();
  const createCoupon = useCreateCoupon();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage' as CouponInputType,
    value: 10,
    maxUsage: 100,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 30 days from now
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCoupon.mutate({ 
      data: {
        ...formData,
        expiresAt: new Date(formData.expiresAt).toISOString()
      } 
    }, {
      onSuccess: () => {
        toast({ title: 'CÓDIGO GENERADO', description: 'Nuevo protocolo de anulación creado.' });
        setIsModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ['/api/coupons'] });
        setFormData({...formData, code: ''});
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 border-b border-primary/20 pb-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text">Códigos de Anulación</h1>
            <p className="text-primary font-mono text-sm mt-1">Gestión de cupones y descuentos</p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-black px-4 py-2 font-heading font-bold uppercase text-sm hover:bg-white transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Generar Código
          </button>
        </div>

        <div className="bg-card border border-primary/20">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-mono text-muted-foreground uppercase bg-black/50 border-b border-primary/30">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Tipo / Valor</th>
                  <th className="px-4 py-3">Usos</th>
                  <th className="px-4 py-3">Expiración</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="font-mono text-white divide-y divide-primary/10">
                {isLoading ? (
                  <tr><td colSpan={5} className="text-center py-8 text-primary animate-pulse">Cargando base de datos...</td></tr>
                ) : coupons?.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">No existen códigos activos.</td></tr>
                ) : coupons?.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-4 py-3 font-heading font-bold text-primary tracking-widest">{coupon.code}</td>
                    <td className="px-4 py-3">
                      {coupon.type === 'percentage' ? `${coupon.value}% OFF` : `$${coupon.value.toFixed(2)} OFF`}
                    </td>
                    <td className="px-4 py-3">
                      <div className="w-24 h-2 bg-black border border-primary/30 overflow-hidden relative">
                        <div 
                          className="absolute left-0 top-0 h-full bg-primary" 
                          style={{ width: `${Math.min(100, (coupon.usageCount / coupon.maxUsage) * 100)}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">{coupon.usageCount} / {coupon.maxUsage}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">{new Date(coupon.expiresAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-[10px] uppercase border ${coupon.isActive && new Date(coupon.expiresAt) > new Date() && coupon.usageCount < coupon.maxUsage ? 'text-primary border-primary' : 'text-destructive border-destructive'}`}>
                        {coupon.isActive && new Date(coupon.expiresAt) > new Date() && coupon.usageCount < coupon.maxUsage ? 'Operativo' : 'Agotado'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="bg-card border border-primary/50 text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading uppercase text-xl text-primary border-b border-primary/20 pb-2 flex items-center gap-2">
                <Ticket className="w-5 h-5" />
                Sintetizar Código
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4 font-mono mt-4">
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground uppercase">Código (Texto)</label>
                <div className="flex gap-2">
                  <Input 
                    value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary uppercase tracking-widest text-primary font-bold"
                  />
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, code: Math.random().toString(36).substring(2, 10).toUpperCase()})}
                    className="px-3 border border-primary/30 hover:border-primary text-xs uppercase"
                  >
                    Auto
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Tipo</label>
                  <select 
                    value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as CouponInputType})}
                    className="w-full bg-black border border-primary/30 p-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Fijo ($)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Valor</label>
                  <Input 
                    type="number" min="1" max={formData.type === 'percentage' ? 100 : undefined}
                    value={formData.value} onChange={e => setFormData({...formData, value: parseInt(e.target.value)})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Usos Máximos</label>
                  <Input 
                    type="number" min="1"
                    value={formData.maxUsage} onChange={e => setFormData({...formData, maxUsage: parseInt(e.target.value)})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground uppercase">Vencimiento</label>
                  <Input 
                    type="date"
                    value={formData.expiresAt} onChange={e => setFormData({...formData, expiresAt: e.target.value})}
                    required className="bg-black border-primary/30 focus-visible:ring-primary"
                  />
                </div>
              </div>
              
              <div className="pt-4 border-t border-primary/20 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-primary/30 text-white uppercase text-sm hover:bg-white/5">
                  Abortar
                </button>
                <button type="submit" disabled={createCoupon.isPending} className="px-6 py-2 bg-primary text-black font-heading font-bold uppercase text-sm hover:bg-white transition-colors">
                  Generar
                </button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
