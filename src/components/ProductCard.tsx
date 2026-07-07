import React from 'react';
import { Eye, ShoppingCart, Heart, Sparkles, Scale, Info } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onAddToCart: (item: any) => void;
  onSelect: (product: Product) => void;
  isFavorite: boolean;
  onToggleFavorite: (itemId: string, itemType: 'product' | 'manga' | 'poster') => void;
  animeName: string;
  manufacturerName: string;
}

export default function ProductCard({
  product,
  onAddToCart,
  onSelect,
  isFavorite,
  onToggleFavorite,
  animeName,
  manufacturerName
}: ProductCardProps) {
  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart({
      id: `cart-prod-${product.id}`,
      itemType: 'product',
      itemId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      quantity: 1,
      stockLimit: product.stock,
      extraDetails: product.scale ? `Escala ${product.scale}` : animeName
    });
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(product.id, 'product');
  };

  return (
    <div 
      onClick={() => onSelect(product)}
      className="product-card group relative rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
      id={`product-card-${product.id}`}
    >
      {/* Decorative neon linear overlay on hover */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Top badges & absolute controls */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
        {product.isExclusive && (
          <span className="badge-exclusive px-2.5 py-0.5 text-[9px] font-bold tracking-widest uppercase rounded">
            Exclusivo
          </span>
        )}
        {product.isNew && (
          <span className="px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase bg-[#00e5ff] text-black rounded flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            Nuevo
          </span>
        )}
        {product.isOffer && (
          <span className="px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase bg-red-500 text-white rounded">
            Oferta
          </span>
        )}
      </div>

      {/* Favorite Button */}
      <button
        onClick={handleFavoriteClick}
        className={`absolute top-3 right-3 z-20 p-2 rounded-full border transition-all ${
          isFavorite 
            ? 'bg-red-500 border-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]' 
            : 'bg-black/60 border-white/10 text-zinc-400 hover:text-white hover:bg-black/95'
        }`}
        title={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
        id={`fav-btn-${product.id}`}
      >
        <Heart className="w-4 h-4 fill-current" />
      </button>

      {/* Product Image & Hover Action Overlay */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#070707]">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        
        {/* Shadow Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

        {/* Action icons pop-up on image hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button 
            onClick={(e) => { e.stopPropagation(); onSelect(product); }}
            className="p-3 bg-[#111] hover:bg-[#00e5ff] hover:text-black text-white rounded-full transition-all hover:scale-110 border border-white/10"
            title="Vista Rápida"
            id={`quickview-btn-${product.id}`}
          >
            <Eye className="w-5 h-5" />
          </button>
          
          {product.stock > 0 ? (
            <button 
              onClick={handleAddToCartClick}
              className="p-3 bg-[#111] hover:bg-[#00e5ff] hover:text-black text-white rounded-full transition-all hover:scale-110 border border-white/10"
              title="Agregar al Carrito"
              id={`addcart-btn-${product.id}`}
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          ) : (
            <span className="text-xs bg-red-950/80 border border-red-500/30 text-red-400 px-3 py-1.5 rounded uppercase font-bold">Sin Stock</span>
          )}
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          {/* Category, Scale & Manufacturer Row */}
          <div className="flex items-center justify-between text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
            <span>{manufacturerName}</span>
            {product.scale && (
              <span className="flex items-center gap-1 text-gold-400 font-bold">
                <Scale className="w-2.5 h-2.5" />
                {product.scale}
              </span>
            )}
          </div>

          {/* Anime Title Accent */}
          <span className="text-[10px] uppercase tracking-widest text-[#00e5ff] font-bold block">
            {animeName}
          </span>

          {/* Product Name */}
          <h3 className="font-bold text-sm text-zinc-200 group-hover:text-gold-400 transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </div>

        {/* Pricing, stock, rating, and CTA footer */}
        <div className="pt-3 border-t border-white/5 flex items-end justify-between mt-auto">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-mono font-bold text-white">${product.price}</span>
              {product.previousPrice && (
                <span className="text-xs font-mono text-zinc-500 line-through">${product.previousPrice}</span>
              )}
            </div>
            
            {/* Stock status indicator */}
            <div className="mt-1 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${product.stock > 0 ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-red-500'}`} />
              <span className="text-[10px] text-zinc-500 font-mono">
                {product.stock > 3 ? `${product.stock} unidades` : product.stock > 0 ? `¡Solo ${product.stock} disp.!` : 'Agotado'}
              </span>
            </div>
          </div>

          {/* Quick interactive buy button */}
          {product.stock > 0 ? (
            <button
              onClick={handleAddToCartClick}
              className="px-3 py-1.5 bg-white/5 hover:bg-[#00e5ff] hover:text-black border border-white/10 text-zinc-300 hover:border-[#00e5ff] text-[10px] uppercase tracking-widest font-black rounded transition duration-300"
              id={`buy-shortcut-${product.id}`}
            >
              Comprar
            </button>
          ) : (
            <span className="text-[10px] text-red-500 font-mono font-bold uppercase">Agotado</span>
          )}
        </div>
      </div>
    </div>
  );
}
