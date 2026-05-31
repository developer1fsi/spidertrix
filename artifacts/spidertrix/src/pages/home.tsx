import React from 'react';
import { Layout } from '../components/Layout';
import { SpiderSymbol } from '../components/SpiderSymbol';
import { Link } from 'wouter';
import { useGetFeaturedProducts } from '@workspace/api-client-react';
import { ProductCard } from '../components/ProductCard';
import { motion } from 'framer-motion';

export default function Home() {
  const { data: featuredProducts, isLoading } = useGetFeaturedProducts();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 flex flex-col items-center"
        >
          <SpiderSymbol className="w-64 h-64 text-primary mb-8" animated />
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white text-center mb-6 tracking-wider neon-text uppercase">
            Sintetiza Tu Estilo
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl text-center mb-10 font-mono">
            Interfaz de creación activada. Materializa tus diseños con tecnología de punta.
          </p>
          <div className="flex gap-4">
            <Link href="/catalogo" className="bg-primary text-black font-heading font-bold px-8 py-4 uppercase tracking-widest hover:bg-white hover:text-black transition-all hover:neon-glow">
              Iniciar Interfaz
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Featured Products */}
      <section className="py-20 container mx-auto px-4 border-t border-primary/20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-heading font-bold text-white uppercase neon-text">Nodos Destacados</h2>
            <div className="text-primary font-mono text-sm mt-2">{'//'} ARTEFACTOS DE ALTA FRECUENCIA</div>
          </div>
          <Link href="/catalogo" className="hidden md:flex items-center gap-2 text-primary font-mono hover:text-white transition-colors">
            Ver Todos los Datos <span className="text-xl">→</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-card border border-primary/10 aspect-[4/5] animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts?.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="py-20 container mx-auto px-4 border-t border-primary/20">
        <h2 className="text-3xl font-heading font-bold text-white uppercase text-center mb-16 neon-text">Protocolo de Síntesis</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { step: '01', title: 'SELECCIÓN DE NÚCLEO', desc: 'Elige el artefacto base para tu diseño. Desde textiles hasta carcasas rígidas.' },
            { step: '02', title: 'INYECCIÓN DE DATOS', desc: 'Sube tus patrones, ajusta parámetros y visualiza en la matriz holográfica.' },
            { step: '03', title: 'MATERIALIZACIÓN', desc: 'Nuestros sistemas imprimen tu código con precisión atómica. Envío inmediato.' }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="relative p-8 border border-primary/20 bg-card hover:border-primary transition-colors group"
            >
              <div className="text-6xl font-heading font-bold text-primary/10 absolute top-4 right-4 group-hover:text-primary/20 transition-colors">
                {item.step}
              </div>
              <SpiderSymbol className="w-12 h-12 text-primary mb-6 opacity-50 group-hover:opacity-100 transition-opacity" />
              <h3 className="text-xl font-heading font-bold text-white mb-4">{item.title}</h3>
              <p className="text-muted-foreground font-mono text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
