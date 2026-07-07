import React, { useState } from 'react';
import { X, ShoppingCart, Heart, Scale, ShieldCheck, Ruler, Truck, Star, Sparkles, Send } from 'lucide-react';
import { Product, Review } from '../types';
import { REVIEWS_POOL } from '../data';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (item: any) => void;
  isFavorite: boolean;
  onToggleFavorite: (itemId: string, itemType: 'product' | 'manga' | 'poster') => void;
  animeName: string;
  manufacturerName: string;
  relatedProducts: Product[];
  onSelectRelated: (product: Product) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  animeName,
  manufacturerName,
  relatedProducts,
  onSelectRelated
}: ProductDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});
  
  // Custom reviews state
  const [reviews, setReviews] = useState<Review[]>(() => {
    // Return mock reviews + random generated
    return REVIEWS_POOL.map((r, i) => ({
      id: r.id,
      productId: product.id,
      profileId: `prof-${i}`,
      username: r.username,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt
    }));
  });

  // Review Form state
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.8)'
    });
  };

  const handleImageMouseLeave = () => {
    setZoomStyle({
      transform: 'scale(1)',
      transformOrigin: 'center'
    });
  };

  const handleAddToCart = () => {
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

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewComment.trim()) return;

    const addedReview: Review = {
      id: `rev-custom-${Date.now()}`,
      productId: product.id,
      profileId: 'prof-user',
      username: newReviewAuthor.trim(),
      rating: newReviewRating,
      comment: newReviewComment.trim(),
      createdAt: new Date().toISOString()
    };

    setReviews([addedReview, ...reviews]);
    setNewReviewAuthor('');
    setNewReviewComment('');
    setReviewSuccess(true);
    setTimeout(() => setReviewSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      {/* Outer frame styling */}
      <div className="relative w-full max-w-6xl bg-[#0b0b0b] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]" id={`product-detail-modal-${product.id}`}>
        
        {/* Glow behind modal */}
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-gold-500/5 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#00e5ff]/5 blur-[120px] pointer-events-none" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 text-zinc-400 hover:text-[#00e5ff] hover:bg-white/5 rounded-full transition-all"
          id="close-detail-modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal content body (Scrollable) */}
        <div className="overflow-y-auto p-6 md:p-10 space-y-12">
          
          {/* Main info row: Images + Core Facts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            
            {/* Left side: Interactive image gallery (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              
              {/* Main zoomable display frame */}
              <div 
                className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#070707] border border-white/5 cursor-zoom-in"
                onMouseMove={handleImageMouseMove}
                onMouseLeave={handleImageMouseLeave}
              >
                <img
                  src={product.images[activeImageIndex]}
                  alt={product.name}
                  style={zoomStyle}
                  className="w-full h-full object-cover transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
                
                {/* Floating zoom tooltip */}
                <div className="absolute bottom-3 right-3 bg-black/70 border border-white/10 px-2 py-1 rounded text-[9px] uppercase tracking-widest text-zinc-400 pointer-events-none flex items-center gap-1">
                  <Ruler className="w-3 h-3" /> Pasa el mouse para hacer zoom
                </div>
              </div>

              {/* Thumbnail carousel selector */}
              {product.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto py-1 scrollbar-none">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImageIndex(i)}
                      className={`relative w-16 h-16 rounded-lg overflow-hidden border bg-[#050505] shrink-0 transition-all ${
                        activeImageIndex === i ? 'border-gold-400 ring-1 ring-gold-400/40' : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img src={img} alt={`Vista ${i + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right side: Title, Description, Ficha Técnica, Actions (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              
              {/* Core headers */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase tracking-widest font-mono font-bold text-gold-400">
                    {manufacturerName}
                  </span>
                  <div className="h-3 w-px bg-white/10" />
                  <span className="text-xs uppercase tracking-widest font-display font-medium text-[#00e5ff]">
                    {animeName}
                  </span>
                </div>

                <h1 className="font-serif text-2xl md:text-3.5xl font-black text-white leading-tight tracking-wider">
                  {product.name}
                </h1>

                {/* Rating score badge */}
                <div className="flex items-center gap-2 text-xs">
                  <div className="flex items-center gap-0.5 text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} />
                    ))}
                  </div>
                  <span className="font-mono text-white font-medium">{product.rating}</span>
                  <span className="text-gray-500">({reviews.length} valoraciones de coleccionistas)</span>
                </div>
              </div>

              {/* Price row */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">Precio Coleccionista</span>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-mono font-black text-white">${product.price} USD</span>
                    {product.previousPrice && (
                      <span className="text-sm font-mono text-gray-500 line-through">${product.previousPrice} USD</span>
                    )}
                  </div>
                </div>

                {/* Stock status detail */}
                <div className="text-right sm:text-left">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">Disponibilidad</span>
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {product.stock > 0 ? `¡En Stock! (${product.stock} disponibles)` : 'Sin Stock Temporal'}
                  </span>
                </div>
              </div>

              {/* Exclusivity/Description */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase tracking-widest text-gray-400 font-bold font-display">Historia del Personaje & Descripción</h4>
                <p className="text-sm text-gray-300 leading-relaxed font-light">
                  {product.description}
                </p>
              </div>

              {/* Ficha técnica table */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase tracking-widest text-gray-400 font-bold font-display">Ficha Técnica de Exposición</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-[#090909] border border-white/5 p-4 rounded-xl font-mono">
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase">Fabricante</span>
                    <span className="text-white font-medium">{manufacturerName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px] uppercase">Escala</span>
                    <span className="text-gold-400 font-medium">{product.scale || 'N/A'}</span>
                  </div>
                  {product.height && (
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase">Altura</span>
                      <span className="text-white font-medium">{product.height}</span>
                    </div>
                  )}
                  {product.dimensions && (
                    <div className="col-span-2">
                      <span className="text-gray-500 block text-[10px] uppercase">Medidas</span>
                      <span className="text-white font-medium">{product.dimensions}</span>
                    </div>
                  )}
                  {product.weight && (
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase">Peso Neto</span>
                      <span className="text-white font-medium">{product.weight}</span>
                    </div>
                  )}
                  {product.material && (
                    <div className="col-span-2 md:col-span-3">
                      <span className="text-gray-500 block text-[10px] uppercase">Materiales</span>
                      <span className="text-white font-medium">{product.material}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Primary action buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {product.stock > 0 ? (
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 min-w-[200px] flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded shadow-[0_0_20px_rgba(197,141,43,0.3)] hover:scale-102 transition duration-300"
                    id="modal-add-to-cart-btn"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Adquirir Pieza Premium
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex-1 min-w-[200px] py-3.5 bg-red-950/40 border border-red-500/20 text-red-400 text-xs uppercase font-bold tracking-widest rounded"
                  >
                    Agotado para Reservación
                  </button>
                )}

                <button
                  onClick={() => onToggleFavorite(product.id, 'product')}
                  className={`p-3.5 rounded border transition-all ${
                    isFavorite
                      ? 'bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]'
                      : 'bg-[#121212] border-white/10 text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                  }`}
                  id="modal-toggle-favorite-btn"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>

              {/* Trust assurances icons */}
              <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-500 pt-2 text-center border-t border-white/5">
                <div className="flex flex-col items-center gap-1 p-2 bg-[#0d0d0d] rounded-lg">
                  <ShieldCheck className="w-4 h-4 text-gold-500" />
                  <span className="text-white font-bold">100% Auténtico</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-[#0d0d0d] rounded-lg">
                  <Scale className="w-4 h-4 text-gold-500" />
                  <span className="text-white font-bold">Embalaje Blindado</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-[#0d0d0d] rounded-lg">
                  <Truck className="w-4 h-4 text-gold-500" />
                  <span className="text-white font-bold">Seguro Completo</span>
                </div>
              </div>

            </div>
          </div>

          {/* Bullet points Features details */}
          {product.features && product.features.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-white/5">
              <h3 className="font-serif text-lg font-bold text-white tracking-wider">Detalles de Exposición y Manufactura</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex gap-2 text-xs text-gray-400 font-light bg-white/[0.01] border border-white/5 p-3 rounded-lg">
                    <span className="text-gold-400 font-mono font-bold shrink-0">0{idx + 1}.</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Related items grid */}
          {relatedProducts.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-white/5">
              <h3 className="font-serif text-lg font-bold text-white tracking-wider">Obras Relacionadas Recomendadas</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {relatedProducts.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectRelated(rel)}
                    className="p-3 bg-[#0d0d0d] border border-white/5 rounded-lg hover:border-gold-500/20 cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="aspect-square w-full rounded overflow-hidden bg-black relative">
                      <img src={rel.images[0]} alt={rel.name} className="w-full h-full object-cover group-hover:scale-105 transition" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white truncate group-hover:text-gold-300 transition">{rel.name}</h4>
                      <span className="text-[10px] text-gray-500 font-mono">${rel.price} USD</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews list & Writing review form */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-8 border-t border-white/5">
            
            {/* Reviews list */}
            <div className="md:col-span-7 space-y-4">
              <h3 className="font-serif text-lg font-bold text-white tracking-wider">Cuaderno de Opiniones ({reviews.length})</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-gold-400" />
                        {rev.username}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5 text-gold-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'fill-current' : ''}`} />
                      ))}
                    </div>

                    <p className="text-xs text-gray-400 font-light leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Writing review form */}
            <div className="md:col-span-5 bg-[#0d0d0d] border border-white/5 p-6 rounded-xl space-y-4 h-fit">
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-gold-400">Firmar Cuaderno de Coleccionistas</h3>
              
              {reviewSuccess && (
                <div className="p-3 bg-green-950/50 border border-green-500/30 text-green-400 text-xs rounded">
                  ✓ Tu opinión ha sido firmada y catalogada con éxito.
                </div>
              )}

              <form onSubmit={handleAddReview} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Nombre / Pseudónimo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Kurosaki_Zen"
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Calificación de la Obra</label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setNewReviewRating(val)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-5 h-5 ${val <= newReviewRating ? 'text-gold-400 fill-current' : 'text-gray-600'}`} />
                      </button>
                    ))}
                    <span className="text-xs text-white font-mono font-medium">{newReviewRating} / 5</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Tu Reseña Crítica</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe el ensamble, la pintura, los efectos de luz o el empaque..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg py-2 px-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-all font-sans"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-[11px] uppercase tracking-widest font-bold rounded hover:shadow-lg transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Enviar Reseña Real
                </button>
              </form>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
