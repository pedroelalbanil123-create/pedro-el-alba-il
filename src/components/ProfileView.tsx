import React, { useState } from 'react';
import { User, Heart, Clock, MapPin, Award, Star, Compass, ShoppingBag, Eye } from 'lucide-react';
import { Product, Manga, Poster, Order } from '../types';

interface ProfileViewProps {
  userEmail: string;
  orderHistory: Order[];
  favoriteItems: { id: string; type: 'product' | 'manga' | 'poster' }[];
  allProducts: Product[];
  allMangas: Manga[];
  allPosters: Poster[];
  onSelectProduct: (product: Product) => void;
  setCurrentTab: (tab: string) => void;
}

export default function ProfileView({
  userEmail,
  orderHistory,
  favoriteItems,
  allProducts,
  allMangas,
  allPosters,
  onSelectProduct,
  setCurrentTab
}: ProfileViewProps) {
  const [activeSection, setActiveSection] = useState<'favorites' | 'history' | 'addresses'>('favorites');

  // Find actual items for favorites
  const resolvedFavorites = favoriteItems.map(fav => {
    if (fav.type === 'product') {
      return { item: allProducts.find(p => p.id === fav.id), type: fav.type };
    } else if (fav.type === 'manga') {
      return { item: allMangas.find(m => m.id === fav.id), type: fav.type };
    } else {
      return { item: allPosters.find(p => p.id === fav.id), type: fav.type };
    }
  }).filter(fav => fav.item !== undefined) as { item: any; type: 'product' | 'manga' | 'poster' }[];

  const totalSpent = orderHistory.reduce((acc, o) => acc + o.total, 0);

  // Determine collector tier
  let collectorTier = 'Coleccionista Novicio';
  let tierColor = 'text-gray-400 border-gray-400/20';
  if (totalSpent > 3000) {
    collectorTier = 'Shogun Supremo (VIP Platinum)';
    tierColor = 'text-gold-400 border-gold-400/40 bg-gold-400/5';
  } else if (totalSpent > 1000) {
    collectorTier = 'Samurái de Élite';
    tierColor = 'text-[#bd00ff] border-[#bd00ff]/30 bg-[#bd00ff]/5';
  } else if (totalSpent > 0) {
    collectorTier = 'Coleccionista Honorario';
    tierColor = 'text-[#00e5ff] border-[#00e5ff]/30 bg-[#00e5ff]/5';
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:px-8 space-y-8" id="user-profile-view">
      
      {/* Upper Premium Profile Card */}
      <div className="relative bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 md:p-8 overflow-hidden shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-gold-500/5 blur-[120px] pointer-events-none" />

        <div className="flex items-center gap-5">
          {/* Custom Avatar with premium border */}
          <div className="relative shrink-0">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-gold-500 to-[#bd00ff] opacity-60 animate-pulse"></div>
            <div className="relative w-16 h-16 md:w-20 md:h-20 bg-black rounded-full flex items-center justify-center border border-white/20 text-gold-400">
              <User className="w-8 h-8 md:w-10 md:h-10 text-gold-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-widest text-[#00e5ff] font-bold block">Conserjería de Miembros</span>
            <h2 className="font-serif text-xl md:text-3xl font-black text-white leading-tight">
              Valentino <span className="text-xs font-sans text-gray-500 block md:inline font-normal">({userEmail || 'valentino@akiiba.io'})</span>
            </h2>
            <div className={`mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] uppercase tracking-widest font-bold ${tierColor}`}>
              <Award className="w-3.5 h-3.5" /> {collectorTier}
            </div>
          </div>
        </div>

        {/* Dynamic collector stats */}
        <div className="grid grid-cols-3 gap-3 md:gap-6 border-t border-white/5 md:border-none pt-4 md:pt-0 font-mono text-center md:text-right">
          <div>
            <span className="text-[9px] text-gray-500 uppercase block">Obras Adquiridas</span>
            <span className="text-lg md:text-xl font-bold text-white">
              {orderHistory.reduce((acc, o) => acc + o.items.length, 0)}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-gray-500 uppercase block">Total Coleccionado</span>
            <span className="text-lg md:text-xl font-bold text-gold-400">
              ${totalSpent.toLocaleString()} USD
            </span>
          </div>
          <div>
            <span className="text-[9px] text-gray-500 uppercase block">Favoritos</span>
            <span className="text-lg md:text-xl font-bold text-[#bd00ff]">
              {favoriteItems.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main layout with sections navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Navigation panel */}
        <div className="lg:col-span-3 space-y-2">
          <button
            onClick={() => setActiveSection('favorites')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-3 border ${
              activeSection === 'favorites'
                ? 'bg-gold-500/10 border-gold-400/40 text-gold-400'
                : 'bg-[#0f0f0f] border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Heart className="w-4 h-4 shrink-0" /> Mi Vitrina de Favoritos
          </button>

          <button
            onClick={() => setActiveSection('history')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-3 border ${
              activeSection === 'history'
                ? 'bg-gold-500/10 border-gold-400/40 text-gold-400'
                : 'bg-[#0f0f0f] border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" /> Historial de Adquisición
          </button>

          <button
            onClick={() => setActiveSection('addresses')}
            className={`w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-3 border ${
              activeSection === 'addresses'
                ? 'bg-gold-500/10 border-gold-400/40 text-gold-400'
                : 'bg-[#0f0f0f] border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <MapPin className="w-4 h-4 shrink-0" /> Dirección de Entrega
          </button>
        </div>

        {/* Content displays */}
        <div className="lg:col-span-9 bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 min-h-[400px]">
          
          {activeSection === 'favorites' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <h3 className="font-serif text-lg font-bold text-white tracking-widest uppercase">Mi Vitrina Reservada</h3>
                <span className="text-xs text-gray-500">Coleccionables guardados para seguimiento</span>
              </div>

              {resolvedFavorites.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mx-auto">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">No has guardado ninguna pieza en tu vitrina todavía.</p>
                    <p className="text-[10px] text-gray-500">Navega por el catálogo y oprime el ícono de corazón para guardar piezas únicas.</p>
                  </div>
                  <button
                    onClick={() => setCurrentTab('catalog')}
                    className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded transition"
                  >
                    Ver Catálogo
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resolvedFavorites.map(({ item, type }) => {
                    const itemName = 'name' in item ? item.name : item.title;
                    const itemImage = 'images' in item ? item.images[0] : item.coverImage || item.image;
                    return (
                      <div
                        key={item.id}
                        className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex flex-col justify-between hover:border-gold-500/20 transition-all group"
                      >
                        <div className="space-y-2">
                          <div className="aspect-square w-full rounded overflow-hidden bg-black relative">
                            <img src={itemImage} alt={itemName} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition duration-500" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-mono tracking-widest text-[#00e5ff]">
                              {type === 'product' ? 'Figura/Estatua' : type === 'manga' ? 'Manga' : 'Poster'}
                            </span>
                            <h4 className="text-xs font-bold text-white truncate">{itemName}</h4>
                            <p className="text-xs font-mono text-gold-400 font-medium">${item.price} USD</p>
                          </div>
                        </div>

                        <div className="pt-3 mt-3 border-t border-white/5 flex gap-2">
                          {type === 'product' && (
                            <button
                              onClick={() => onSelectProduct(item)}
                              className="flex-1 py-1.5 bg-[#141414] hover:bg-gold-500 hover:text-black border border-white/10 text-gold-400 hover:border-gold-500 text-[10px] font-display uppercase tracking-widest font-bold rounded transition"
                            >
                              Ver Ficha Técnica
                            </button>
                          )}
                          {type !== 'product' && (
                            <button
                              onClick={() => setCurrentTab('catalog')}
                              className="flex-1 py-1.5 bg-[#141414] hover:bg-gold-500 hover:text-black border border-white/10 text-gold-400 hover:border-gold-500 text-[10px] font-display uppercase tracking-widest font-bold rounded transition"
                            >
                              Ver Catálogo
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSection === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <h3 className="font-serif text-lg font-bold text-white tracking-widest uppercase">Historial de Transacciones</h3>
                <span className="text-xs text-gray-500">Pedidos certificados por AKIIBA</span>
              </div>

              {orderHistory.length === 0 ? (
                <div className="text-center py-20 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mx-auto">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-400">Aún no has realizado adquisiciones bajo esta cuenta.</p>
                    <p className="text-[10px] text-gray-500">Agrega productos al carrito y finaliza el checkout simulado para ver tus facturas en tiempo real.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {orderHistory.map((order) => (
                    <div key={order.id} className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-4 font-mono text-xs hover:border-white/10 transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                        <div>
                          <span className="text-gray-500 text-[10px] uppercase mr-2">Id Pedido</span>
                          <span className="text-gold-400 font-bold">{order.id}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 text-[10px] uppercase mr-2">Fecha</span>
                          <span className="text-white">{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 text-[10px] uppercase mr-2">Estado</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                            order.status === 'delivered' ? 'bg-green-950/40 border border-green-500/30 text-green-400' :
                            order.status === 'shipped' ? 'bg-[#00e5ff]/10 border border-[#00e5ff]/30 text-[#00e5ff]' :
                            'bg-amber-950/40 border border-amber-500/30 text-amber-400'
                          }`}>
                            {order.status === 'pending' ? 'Borrador / Pendiente' :
                             order.status === 'processing' ? 'Preparando Embalaje' :
                             order.status === 'shipped' ? 'En Tránsito Blindado' : 'Entregado Real'}
                          </span>
                        </div>
                      </div>

                      {/* Items row */}
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-gold-400">✓</span>
                              <span className="text-white font-medium max-w-[250px] truncate">{item.name}</span>
                              <span className="text-gray-500 text-[10px]">(x{item.quantity})</span>
                            </div>
                            <span className="text-white font-bold">${item.price * item.quantity} USD</span>
                          </div>
                        ))}
                      </div>

                      {/* Summary calculations */}
                      <div className="pt-2 border-t border-white/5 flex flex-col items-end space-y-1 text-[11px] text-gray-500">
                        {order.discount > 0 && (
                          <div className="flex gap-4">
                            <span>Descuento Aplicado:</span>
                            <span className="text-green-400">-${order.discount} USD</span>
                          </div>
                        )}
                        <div className="flex gap-4 text-xs font-bold text-white">
                          <span>Total de Factura:</span>
                          <span className="text-gold-400">${order.total} USD</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <h3 className="font-serif text-lg font-bold text-white tracking-widest uppercase">Domicilio Autorizado</h3>
                <span className="text-xs text-gray-500">Ubicaciones guardadas para el envío blindado</span>
              </div>

              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500 font-mono uppercase font-bold block">Domicilio Primario (Estándar)</span>
                    <p className="text-sm text-white font-medium">Calle Real 452, Col. Coleccionistas</p>
                    <p className="text-xs text-gray-400">Ciudad de México, CP 06700 - México</p>
                  </div>
                </div>

                <div className="p-3.5 bg-blue-950/10 border border-blue-500/20 rounded-lg text-xs text-gray-400 leading-relaxed font-sans">
                  ℹ Esta dirección es utilizada por defecto para certificar las entregas físicas con escolta autorizada de AKIIBA. Puedes actualizarla libremente durante el flujo de checkout en el carrito.
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
