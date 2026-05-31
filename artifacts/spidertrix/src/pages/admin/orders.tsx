import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { useListOrders, useUpdateOrderStatus, OrderStatusUpdateStatus } from '@workspace/api-client-react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  // Note: API might not support string filter directly in hook type, casting if needed
  const { data: ordersData, isLoading } = useListOrders({ 
    page, 
    status: statusFilter as any || undefined 
  });
  
  const updateStatus = useUpdateOrderStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleStatusChange = (orderId: number, newStatus: OrderStatusUpdateStatus) => {
    updateStatus.mutate({ id: orderId, data: { status: newStatus } }, {
      onSuccess: () => {
        toast({ title: 'ESTADO ACTUALIZADO', description: `Registro #${orderId} modificado.` });
        queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      }
    });
  };

  const statusColors: Record<string, string> = {
    pending: 'text-yellow-400 border-yellow-400',
    production: 'text-blue-400 border-blue-400',
    shipped: 'text-purple-400 border-purple-400',
    delivered: 'text-primary border-primary',
    cancelled: 'text-destructive border-destructive',
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 border-b border-primary/20 pb-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text">Gestión de Pedidos</h1>
            <p className="text-primary font-mono text-sm mt-1">Registro central de síntesis</p>
          </div>
          
          <div className="flex gap-4 w-full md:w-auto font-mono text-sm">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-black border border-primary/30 text-white p-2 focus:border-primary focus:outline-none uppercase"
            >
              <option value="">Todos los Estados</option>
              <option value="pending">Pendientes</option>
              <option value="production">En Producción</option>
              <option value="shipped">Enviados</option>
              <option value="delivered">Entregados</option>
              <option value="cancelled">Cancelados</option>
            </select>
          </div>
        </div>

        <div className="bg-card border border-primary/20">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-mono text-muted-foreground uppercase bg-black/50 border-b border-primary/30">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Operador / Enlace</th>
                  <th className="px-4 py-3">Artefactos</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="font-mono text-white divide-y divide-primary/10">
                {isLoading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-primary animate-pulse">Cargando registros...</td></tr>
                ) : ordersData?.items.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">Sin registros encontrados.</td></tr>
                ) : ordersData?.items.map((order) => (
                  <tr key={order.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-4 py-3 text-primary font-bold">#{order.id.toString().padStart(6, '0')}</td>
                    <td className="px-4 py-3">{new Date(order.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div>{order.customerName}</div>
                      <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs">
                        {order.items.map(i => <div key={i.id}>{i.quantity}x {i.productName}</div>)}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold">${order.total.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-[10px] uppercase border ${statusColors[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatusUpdateStatus)}
                        disabled={updateStatus.isPending}
                        className="bg-black border border-primary/30 text-white text-xs uppercase p-1 focus:border-primary outline-none"
                      >
                        <option value="pending">Pendiente</option>
                        <option value="production">Producción</option>
                        <option value="shipped">Enviado</option>
                        <option value="delivered">Entregado</option>
                        <option value="cancelled">Cancelar</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-primary/20 flex justify-between items-center text-xs font-mono text-muted-foreground">
            <div>Total: {ordersData?.total || 0}</div>
            <div className="flex gap-2">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 border border-primary/30 hover:border-primary disabled:opacity-50"
              >
                Anterior
              </button>
              <button 
                disabled={!ordersData || page * 10 >= ordersData.total}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border border-primary/30 hover:border-primary disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
