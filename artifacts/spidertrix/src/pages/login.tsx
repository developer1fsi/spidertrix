import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { SpiderSymbol } from '../components/SpiderSymbol';
import { Input } from '@/components/ui/input';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center p-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-card/80 backdrop-blur-xl border border-primary/30 p-8 shadow-[0_0_30px_rgba(57,255,20,0.1)]"
        >
          <div className="flex justify-center mb-8">
            <SpiderSymbol className="w-16 h-16 text-primary" animated />
          </div>
          
          <h1 className="text-2xl font-heading font-bold text-white text-center uppercase tracking-widest mb-8">
            {isLogin ? 'Autenticación' : 'Registro de Nodo'}
          </h1>
          
          <div className="flex border-b border-primary/20 mb-8">
            <button 
              className={`flex-1 pb-4 font-mono text-sm uppercase transition-colors ${isLogin ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-white'}`}
              onClick={() => setIsLogin(true)}
            >
              Ingresar
            </button>
            <button 
              className={`flex-1 pb-4 font-mono text-sm uppercase transition-colors ${!isLogin ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-white'}`}
              onClick={() => setIsLogin(false)}
            >
              Nuevo Usuario
            </button>
          </div>
          
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            {!isLogin && (
              <div className="space-y-2">
                <label className="font-mono text-xs text-primary uppercase">Identificador</label>
                <Input className="bg-black border-primary/30 text-white font-mono focus-visible:ring-primary" placeholder="Nombre de usuario" />
              </div>
            )}
            
            <div className="space-y-2">
              <label className="font-mono text-xs text-primary uppercase">Enlace de Comunicación</label>
              <Input type="email" className="bg-black border-primary/30 text-white font-mono focus-visible:ring-primary" placeholder="Correo electrónico" />
            </div>
            
            <div className="space-y-2">
              <label className="font-mono text-xs text-primary uppercase">Código de Acceso</label>
              <Input type="password" className="bg-black border-primary/30 text-white font-mono focus-visible:ring-primary" placeholder="Contraseña" />
            </div>
            
            <button className="w-full bg-primary text-black font-heading font-bold py-4 uppercase tracking-widest hover:bg-white hover:text-black transition-all mt-4">
              {isLogin ? 'INICIAR ENLACE' : 'CREAR NODO'}
            </button>
            
            {isLogin && (
              <div className="text-center mt-6">
                <a href="#" className="font-mono text-xs text-muted-foreground hover:text-primary transition-colors">
                  ¿Señal de acceso perdida?
                </a>
              </div>
            )}
            
            <div className="mt-8 text-center pt-6 border-t border-primary/10">
              <p className="font-mono text-xs text-muted-foreground">Acceso nivel administrador:</p>
              <Link href="/admin" className="font-mono text-xs text-primary hover:text-white uppercase mt-2 inline-block">
                Conectar al Sistema Central
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    </Layout>
  );
}
