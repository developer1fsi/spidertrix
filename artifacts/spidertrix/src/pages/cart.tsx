import React from 'react';
import { Layout } from '../components/Layout';
import { useSpiderStore } from '../lib/store';
import { Link } from 'wouter';
import { Trash2, ShoppingBag, TerminalSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useCreateOrder, useValidateCoupon } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useSpiderStore();
  const [couponCode, setCouponCode] = React.useState('');
  const [discount, setDiscount] = React.useState(0);
  const [customerName, setCustomerName] = React.useState('');
  const [customerEmail, setCustomerEmail] = React.useState('');
  
  const validateCoupon = useValidateCoupon();
  const createOrder = useCreateOrder();
  const { toast } = useToast();

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const total = subtotal - discount;

  const handleApplyCoupon = () => {
    validateCoupon.mutate({ data: { code: couponCode } }, {
      onSuccess: (res) => {
        if (res.valid) {
          setDiscount(res.discount || 0);
          toast({ title: "CÓDIGO ACEPTADO", description: res.message || "Descuento aplicado." });
        } else {
          toast({ title: "CÓDIGO INVÁLIDO", description: res.message || "Verifique e intente nuevamente.", variant: "destructive" });
          setDiscount(0);
        }
      }
    });
  };

  const handleCheckout = () => {
    if (!customerName || !customerEmail) {
      toast({ title: "FALTAN DATOS", description: "Ingrese nombre y correo para proceder.", variant: "destructive" });
      return;
    }
    
    if (cart.length === 0) return;

    createOrder.mutate({
      data: {
        customerName,
        customerEmail,
        couponCode: couponCode || undefined,
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          customizationData: item.customizationData
        }))
      }
    }, {
      onSuccess: () => {
        toast({ title: "SÍNTESIS INICIADA", description: "Su pedido ha sido registrado con éxito." });
        clearCart();
        // Redirect logic would go here
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-heading font-bold text-white uppercase neon-text mb-10 flex items-center gap-4">
          <TerminalSquare className="w-8 h-8 text-primary" />
          Cola de Síntesis
        </h1>
        
        {cart.length === 0 ? (
          <div className="text-center py-20 bg-card border border-primary/20">
            <ShoppingBag className="w-16 h-16 text-primary/30 mx-auto mb-6" />
            <h2 className="text-2xl font-heading text-white uppercase mb-4">La cola está vacía</h2>
            <Link href="/catalogo" className="inline-block bg-primary text-black font-mono font-bold px-6 py-3 hover:bg-white transition-colors">
              Explorar Artefactos
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="flex-1 space-y-6">
              {cart.map(item => (
                <div key={item.id} className="flex gap-6 p-4 border border-primary/20 bg-card hover:border-primary/50 transition-colors">
                  <div className="w-24 h-32 bg-black border border-primary/10 overflow-hidden flex-shrink-0">
                    {item.image && <img src={item.image} alt={item.productName} className="w-full h-full object-cover opacity-80" />}
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-heading text-white uppercase">{item.productName}</h3>
                      <div className="text-primary font-mono text-sm mt-1">${item.price.toFixed(2)} / unidad</div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-primary/30 bg-black">
                        <button 
                          className="px-3 py-1 text-white hover:text-primary"
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        >-</button>
                        <span className="font-mono text-white w-8 text-center">{item.quantity}</span>
                        <button 
                          className="px-3 py-1 text-white hover:text-primary"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >+</button>
                      </div>
                      
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-2"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="font-mono font-bold text-xl text-white flex items-end">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="w-full lg:w-96">
              <div className="bg-card border border-primary/20 p-6 sticky top-24">
                <h3 className="font-heading text-xl text-white uppercase mb-6 border-b border-primary/20 pb-4">Resumen de Operación</h3>
                
                <div className="space-y-4 mb-6 font-mono text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="text-white">${subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-primary">
                      <span>Descuento aplicado</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-primary/20 pt-4 flex justify-between font-bold text-lg">
                    <span className="text-white">TOTAL</span>
                    <span className="text-primary neon-text">${total.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="mb-8 space-y-2">
                  <label className="font-mono text-xs text-muted-foreground uppercase">Código de Anulación</label>
                  <div className="flex gap-2">
                    <Input 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Ingrese código..."
                      className="bg-black border-primary/30 font-mono text-white"
                    />
                    <button 
                      onClick={handleApplyCoupon}
                      className="bg-black border border-primary text-primary px-4 hover:bg-primary/20 transition-colors font-mono text-sm"
                    >
                      Aplicar
                    </button>
                  </div>
                </div>
                
                <div className="space-y-4 mb-8">
                  <h4 className="font-mono text-xs text-primary uppercase border-b border-primary/20 pb-2">Datos de Identificación</h4>
                  <Input 
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nombre Operador"
                    className="bg-black border-primary/30 font-mono text-white"
                  />
                  <Input 
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Enlace de comunicación (Email)"
                    type="email"
                    className="bg-black border-primary/30 font-mono text-white"
                  />
                </div>
                
                <button 
                  onClick={handleCheckout}
                  disabled={createOrder.isPending}
                  className="w-full bg-primary text-black font-heading font-bold py-4 uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50"
                >
                  {createOrder.isPending ? 'PROCESANDO...' : 'CONFIRMAR SÍNTESIS'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
