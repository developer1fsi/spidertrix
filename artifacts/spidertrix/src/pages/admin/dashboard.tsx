import React from 'react';
import { Layout } from '../../components/Layout';
import { useGetDashboardStats, useGetSalesChart, useGetTopProducts, useGetRecentOrders } from '@workspace/api-client-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, DollarSign, Package, Users, ShoppingCart } from 'lucide-react';
import { Link } from 'wouter';

export default function AdminDashboard() {
  const { data: stats, isLoading: loadingStats } = useGetDashboardStats();
  const { data: salesData } = useGetSalesChart();
  const { data: topProducts } = useGetTopProducts();
  const { data: recentOrders } = useGetRecentOrders();

  const StatCard = ({ title, value, icon: Icon, colorClass = "text-primary" }: any) => (
    <div className="bg-card border border-primary/20 p-6 flex items-center justify-between hover:border-primary/50 transition-colors">
      <div>
        <h3 className="font-mono text-sm text-muted-foreground uppercase mb-2">{title}</h3>
        <div className={`text-3xl font-heading font-bold ${colorClass}`}>
          {loadingStats ? <span className="animate-pulse">...</span> : value}
        </div>
      </div>
      <div className={`p-4 bg-black/50 rounded-full border border-primary/10 ${colorClass}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-end mb-8 border-b border-primary/20 pb-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-white uppercase neon-text">Sistema Central</h1>
            <p className="text-primary font-mono text-sm mt-1">Nivel de Acceso: ADMINISTRADOR</p>
          </div>
          <div className="flex gap-4">
            <Link href="/admin/productos" className="font-mono text-xs uppercase border border-primary text-primary px-4 py-2 hover:bg-primary/20 transition-colors">Productos</Link>
            <Link href="/admin/pedidos" className="font-mono text-xs uppercase border border-primary text-primary px-4 py-2 hover:bg-primary/20 transition-colors">Pedidos</Link>
            <Link href="/admin/cupones" className="font-mono text-xs uppercase border border-primary text-primary px-4 py-2 hover:bg-primary/20 transition-colors">Cupones</Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Ingresos (Mes)" value={`$${stats?.monthlyRevenue?.toFixed(2) || '0.00'}`} icon={DollarSign} />
          <StatCard title="Ventas Hoy" value={stats?.salesToday || 0} icon={Activity} />
          <StatCard title="Órdenes Pendientes" value={stats?.pendingOrders || 0} icon={ShoppingCart} colorClass="text-[#FFD700]" />
          <StatCard title="Nodos Activos" value={stats?.totalUsers || 0} icon={Users} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Sales Chart */}
          <div className="lg:col-span-2 bg-card border border-primary/20 p-6">
            <h2 className="font-heading font-bold text-white uppercase mb-6">Flujo de Ingresos</h2>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a4a00" vertical={false} />
                  <XAxis dataKey="date" stroke="#e8ffe0" fontSize={12} fontFamily="Share Tech Mono" tickMargin={10} />
                  <YAxis stroke="#e8ffe0" fontSize={12} fontFamily="Share Tech Mono" tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#050505', border: '1px solid #39FF14', fontFamily: 'Share Tech Mono' }}
                    itemStyle={{ color: '#39FF14' }}
                  />
                  <Line type="monotone" dataKey="sales" stroke="#39FF14" strokeWidth={2} dot={{ r: 4, fill: '#050505', stroke: '#39FF14' }} activeDot={{ r: 6, fill: '#39FF14' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-card border border-primary/20 p-6">
            <h2 className="font-heading font-bold text-white uppercase mb-6">Artefactos Óptimos</h2>
            <div className="space-y-4">
              {topProducts?.map((product, idx) => (
                <div key={product.id} className="flex items-center gap-4 bg-black/50 p-3 border border-primary/10">
                  <div className="w-8 font-heading font-bold text-xl text-primary/50">0{idx + 1}</div>
                  <div className="w-12 h-12 bg-black border border-primary/20 flex-shrink-0">
                    {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-heading font-bold text-white truncate">{product.name}</h4>
                    <div className="text-xs font-mono text-muted-foreground">{product.salesCount} síntesis</div>
                  </div>
                  <div className="text-primary font-mono text-sm font-bold">
                    ${product.revenue.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-card border border-primary/20 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-heading font-bold text-white uppercase">Registros Recientes</h2>
            <Link href="/admin/pedidos" className="text-xs font-mono text-primary hover:text-white uppercase">Ver todos →</Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-mono text-muted-foreground uppercase bg-black/50 border-b border-primary/30">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Operador</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="font-mono text-white divide-y divide-primary/10">
                {recentOrders?.map((order) => (
                  <tr key={order.id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-4 py-3 text-primary">#{order.id.toString().padStart(6, '0')}</td>
                    <td className="px-4 py-3">{order.customerName}</td>
                    <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-[10px] uppercase border ${order.status === 'delivered' ? 'text-primary border-primary' : order.status === 'cancelled' ? 'text-destructive border-destructive' : 'text-yellow-400 border-yellow-400'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">${order.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
