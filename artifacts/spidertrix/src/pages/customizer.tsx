import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useGetProduct } from '@workspace/api-client-react';
import { useRoute } from 'wouter';
import { Stage, Layer, Image as KonvaImage, Rect, Transformer } from 'react-konva';
import useImage from 'use-image';
import { Upload, Save, ShoppingCart, RotateCcw, RotateCw } from 'lucide-react';
import { useSpiderStore } from '../lib/store';
import { useToast } from '@/hooks/use-toast';

export default function Customizer() {
  const [, params] = useRoute('/personalizar/:id');
  const productId = parseInt(params?.id || '0', 10);
  
  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: ['getProduct', productId] }
  });
  
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null);
  const [userImage] = useImage(userImageUrl || '');
  const [productImage] = useImage(product?.images?.[0] || '');
  
  const [imageProps, setImageProps] = useState({
    x: 150,
    y: 150,
    width: 200,
    height: 200,
    rotation: 0
  });
  const [selected, setSelected] = useState(false);
  const trRef = React.useRef<any>(null);
  const imgRef = React.useRef<any>(null);
  
  const addToCart = useSpiderStore(state => state.addToCart);
  const { toast } = useToast();

  useEffect(() => {
    if (selected && trRef.current && imgRef.current) {
      trRef.current.nodes([imgRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [selected]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.URL.createObjectURL(e.target.files[0]);
      setUserImageUrl(url);
      setSelected(true);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCart({
      id: Date.now(),
      productId: product.id,
      productName: product.name,
      quantity: 1,
      price: product.basePrice + product.customizationPrice,
      image: product.images?.[0] || '',
      customizationData: JSON.stringify(imageProps)
    });
    
    toast({
      title: "INYECCIÓN COMPLETADA",
      description: "Artefacto añadido a la cola de síntesis.",
    });
  };

  if (isLoading) {
    return <Layout><div className="h-screen flex items-center justify-center text-primary font-mono animate-pulse">CARGANDO MATRIZ...</div></Layout>;
  }

  if (!product) {
    return <Layout><div className="h-screen flex items-center justify-center text-destructive font-mono">ERROR: ARTEFACTO NO ENCONTRADO</div></Layout>;
  }

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
        {/* Left Panel: Controls */}
        <div className="w-full lg:w-1/3 bg-card border-r border-primary/20 overflow-y-auto flex flex-col">
          <div className="p-6 border-b border-primary/20">
            <h1 className="font-heading text-2xl font-bold text-white uppercase neon-text mb-2">{product.name}</h1>
            <div className="text-primary font-mono text-sm mb-4">{product.category}</div>
            <p className="text-muted-foreground text-sm font-sans mb-6">{product.description}</p>
            
            <div className="flex justify-between items-center bg-black p-4 border border-primary/30">
              <div className="font-mono text-sm text-muted-foreground uppercase">Coste Total</div>
              <div className="font-mono font-bold text-xl text-primary">${(product.basePrice + product.customizationPrice).toFixed(2)}</div>
            </div>
          </div>
          
          <div className="p-6 flex-1">
            <h2 className="font-mono font-bold text-white mb-4 uppercase">Interfaz de Inyección</h2>
            
            {!userImageUrl ? (
              <label className="border-2 border-dashed border-primary/30 hover:border-primary bg-black/50 hover:bg-primary/5 transition-all p-8 flex flex-col items-center justify-center cursor-pointer mb-8">
                <Upload className="w-10 h-10 text-primary mb-4" />
                <span className="font-mono text-sm text-white uppercase text-center">Seleccionar Patrón</span>
                <span className="font-mono text-xs text-muted-foreground mt-2">Formatos soportados: JPG, PNG, SVG</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            ) : (
              <div className="space-y-6 mb-8">
                <div className="flex items-center gap-4">
                  <button className="flex-1 bg-black border border-primary text-primary font-mono py-2 hover:bg-primary/10 transition-colors uppercase text-sm">
                    Reemplazar Patrón
                  </button>
                  <label className="hidden"><input type="file" accept="image/*" onChange={handleImageUpload} /></label>
                </div>
                
                <div>
                  <label className="font-mono text-xs text-muted-foreground mb-2 block uppercase">Ajuste de Escala</label>
                  <input 
                    type="range" 
                    min="50" max="500" 
                    value={imageProps.width}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      const ratio = imageProps.height / imageProps.width;
                      setImageProps({...imageProps, width: val, height: val * ratio});
                    }}
                    className="w-full accent-primary"
                  />
                </div>
                
                <div>
                  <label className="font-mono text-xs text-muted-foreground mb-2 block uppercase">Rotación</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setImageProps({...imageProps, rotation: imageProps.rotation - 90})}
                      className="p-2 border border-primary/30 text-white hover:text-primary hover:border-primary"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => setImageProps({...imageProps, rotation: imageProps.rotation + 90})}
                      className="p-2 border border-primary/30 text-white hover:text-primary hover:border-primary"
                    >
                      <RotateCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-6 border-t border-primary/20 bg-black/50">
            <button 
              onClick={handleAddToCart}
              className="w-full bg-primary text-black font-heading font-bold py-4 uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center gap-3"
            >
              <ShoppingCart className="w-5 h-5" />
              Sintetizar y Añadir
            </button>
          </div>
        </div>
        
        {/* Right Panel: Canvas */}
        <div className="w-full lg:w-2/3 bg-[#050505] relative flex items-center justify-center overflow-hidden pattern-bg">
          <div className="absolute inset-0 hex-grid opacity-20 pointer-events-none"></div>
          
          <div className="relative border border-primary/20 bg-card/80 shadow-[0_0_50px_rgba(57,255,20,0.1)]">
            <Stage 
              width={500} 
              height={600} 
              onMouseDown={(e) => {
                const clickedOnEmpty = e.target === e.target.getStage();
                if (clickedOnEmpty) setSelected(false);
              }}
              onTouchStart={(e) => {
                const clickedOnEmpty = e.target === e.target.getStage();
                if (clickedOnEmpty) setSelected(false);
              }}
            >
              <Layer>
                {/* Product Background Image */}
                {productImage && (
                  <KonvaImage 
                    image={productImage} 
                    width={500} 
                    height={600} 
                    opacity={0.8}
                  />
                )}
                
                {/* Printable Area Guide */}
                <Rect
                  x={100} y={150} width={300} height={300}
                  stroke="#39FF14" strokeWidth={1} dash={[5, 5]} opacity={0.5}
                />
                
                {/* User Design */}
                {userImage && (
                  <KonvaImage
                    ref={imgRef}
                    image={userImage}
                    {...imageProps}
                    draggable
                    onDragEnd={(e) => {
                      setImageProps({
                        ...imageProps,
                        x: e.target.x(),
                        y: e.target.y(),
                      });
                    }}
                    onTransformEnd={(e) => {
                      const node = imgRef.current;
                      const scaleX = node.scaleX();
                      const scaleY = node.scaleY();

                      // we will reset it back
                      node.scaleX(1);
                      node.scaleY(1);
                      
                      setImageProps({
                        ...imageProps,
                        x: node.x(),
                        y: node.y(),
                        rotation: node.rotation(),
                        width: Math.max(5, node.width() * scaleX),
                        height: Math.max(5, node.height() * scaleY),
                      });
                    }}
                    onClick={() => setSelected(true)}
                    onTap={() => setSelected(true)}
                  />
                )}
                
                {selected && (
                  <Transformer
                    ref={trRef}
                    boundBoxFunc={(oldBox, newBox) => {
                      if (newBox.width < 5 || newBox.height < 5) return oldBox;
                      return newBox;
                    }}
                    anchorStroke="#39FF14"
                    anchorFill="#050505"
                    anchorSize={10}
                    borderStroke="#39FF14"
                    borderDash={[3, 3]}
                  />
                )}
              </Layer>
            </Stage>
          </div>
          
          <div className="absolute bottom-6 right-6 flex gap-3">
            <button className="bg-black/80 border border-primary/50 text-primary p-3 hover:bg-primary/20 backdrop-blur">
              <Save className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
