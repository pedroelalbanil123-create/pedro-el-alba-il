import React, { useState } from 'react';
import { ShoppingBag, Heart, Search, User, ShieldAlert, Sparkles } from 'lucide-react';
import { Product, Manga, Poster } from '../types';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  cartCount: number;
  favoritesCount: number;
  onOpenCart: () => void;
  allProducts: Product[];
  allMangas: Manga[];
  allPosters: Poster[];
  onSelectProduct: (product: Product) => void;
  isAdminLoggedIn: boolean;
  onOpenAdminLogin: () => void;
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  cartCount,
  favoritesCount,
  onOpenCart,
  allProducts,
  allMangas,
  allPosters,
  onSelectProduct,
  isAdminLoggedIn,
  onOpenAdminLogin
}: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Combine products, mangas, and posters for search
  const searchableItems = [
    ...allProducts.map(p => ({ ...p, type: 'product' as const })),
    ...allMangas.map(m => ({ ...m, type: 'manga' as const })),
    ...allPosters.map(p => ({ ...p, type: 'poster' as const }))
  ];

  const filteredSuggestions = searchQuery.trim() !== '' 
    ? searchableItems.filter(item => {
        const name = 'name' in item ? item.name : item.title;
        return name.toLowerCase().includes(searchQuery.toLowerCase());
      }).slice(0, 5)
    : [];

  const handleSuggestionClick = (item: any) => {
    setSearchQuery('');
    setShowSuggestions(false);
    if (item.type === 'product') {
      onSelectProduct(item);
    } else {
      // Direct catalog or detail view can be opened
      setCurrentTab('catalog');
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass-nav px-4 py-4 md:px-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand Logo & Japanese Kanji Accent */}
        <div className="flex items-center justify-between">
          <div 
            onClick={() => setCurrentTab('home')} 
            className="flex items-center gap-3 cursor-pointer group"
            id="brand-logo"
          >
            <div className="relative">
              <div className="absolute -inset-1 rounded-md bg-gradient-to-r from-gold-400 to-[#00e5ff] opacity-40 blur-sm group-hover:opacity-70 transition duration-300"></div>
              <div className="relative bg-[#050505] border border-white/10 px-3 py-1 text-center rounded">
                <span className="font-serif text-sm font-black tracking-widest text-gold-400">秋葉</span>
              </div>
            </div>
            <div>
              <h1 className="font-serif text-xl font-extrabold tracking-wider text-white group-hover:text-gold-300 transition-colors">
                AKIIBA<span className="gold-accent font-sans">.</span>
                <span className="text-zinc-500 font-sans text-[9px] tracking-[0.25em] block font-semibold uppercase mt-0.5">PREMIUM COLLECTORS</span>
              </h1>
            </div>
          </div>

          {/* Mobile Right Icons */}
          <div className="flex items-center gap-3 md:hidden">
            <button 
              onClick={onOpenCart} 
              className="relative p-2 text-zinc-400 hover:text-white"
              id="mobile-cart-btn"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#00e5ff] text-black text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => setCurrentTab('profile')} 
              className={`p-2 rounded-full ${currentTab === 'profile' ? 'text-white' : 'text-zinc-400'}`}
              id="mobile-profile-btn"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-center md:justify-start overflow-x-auto py-1 scrollbar-none gap-2 sm:gap-4 md:gap-8 border-t border-b border-white/5 md:border-none">
          <button
            onClick={() => setCurrentTab('home')}
            className={`px-1 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] transition-all ${
              currentTab === 'home' 
                ? 'text-white border-b-2 border-cyan-400' 
                : 'text-zinc-400 hover:text-white'
            }`}
            id="nav-tab-home"
          >
            Inicio
          </button>
          <button
            onClick={() => setCurrentTab('catalog')}
            className={`px-1 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] transition-all ${
              currentTab === 'catalog' 
                ? 'text-white border-b-2 border-cyan-400' 
                : 'text-zinc-400 hover:text-white'
            }`}
            id="nav-tab-catalog"
          >
            Catálogo
          </button>
          <button
            onClick={() => setCurrentTab('profile')}
            className={`px-1 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] transition-all ${
              currentTab === 'profile' 
                ? 'text-white border-b-2 border-cyan-400' 
                : 'text-zinc-400 hover:text-white'
            }`}
            id="nav-tab-profile"
          >
            Mi Colección
          </button>
          
          {isAdminLoggedIn ? (
            <button
              onClick={() => setCurrentTab('admin')}
              className={`px-1 py-1.5 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-1.5 ${
                currentTab === 'admin' 
                  ? 'text-white border-b-2 border-cyan-400' 
                  : 'text-zinc-400 hover:text-cyan-400'
              }`}
              id="nav-tab-admin"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Admin
            </button>
          ) : (
            <button
              onClick={onOpenAdminLogin}
              className="px-2.5 py-1 text-[9px] uppercase tracking-widest font-bold text-zinc-500 hover:text-white flex items-center gap-1 border border-white/10 rounded-full transition hover:bg-white/5"
              id="nav-btn-admin-login"
            >
              <User className="w-2.5 h-2.5" />
              Admin
            </button>
          )}
        </div>

        {/* Search Engine & Actions */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Smart Search Bar */}
          <div className="relative flex-1 md:w-56 max-w-sm">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-zinc-500" />
            </span>
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/20 transition-all font-sans"
              id="search-input"
            />
            
            {/* Auto-suggestions panel */}
            {showSuggestions && searchQuery.trim() !== '' && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#121212] border border-gold-500/20 rounded-xl overflow-hidden shadow-2xl z-50 max-h-72 overflow-y-auto">
                <div className="p-2 border-b border-white/5 bg-black/40 text-[10px] uppercase tracking-widest text-gold-400 flex items-center justify-between">
                  <span>Sugerencias Encontradas</span>
                  <button onClick={() => setShowSuggestions(false)} className="hover:text-white">Cerrar</button>
                </div>
                {filteredSuggestions.length > 0 ? (
                  filteredSuggestions.map((item) => {
                    const itemName = 'name' in item ? item.name : item.title;
                    const itemType = item.type;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSuggestionClick(item)}
                        className="p-3 hover:bg-white/5 border-b border-white/5 cursor-pointer flex items-center gap-3 transition-colors"
                      >
                        <img 
                          src={(item as any).images ? (item as any).images[0] : ((item as any).coverImage || (item as any).image || '')} 
                          alt={itemName} 
                          className="w-8 h-8 rounded object-cover border border-white/10"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{itemName}</p>
                          <span className="text-[10px] text-gold-400 uppercase tracking-widest font-mono">
                            {itemType === 'product' ? 'Figura/Estatua' : itemType === 'manga' ? 'Manga' : 'Poster'}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-white font-medium">
                          ${item.price}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-4 text-center text-xs text-gray-500">
                    No se encontraron coleccionables
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Controls */}
          <div className="hidden md:flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00e5ff] animate-pulse"></div>
              <span className="text-[9px] font-mono tracking-[0.15em] text-cyan-400 font-semibold uppercase">SUPABASE CONEXIÓN LIVE</span>
            </div>

            <button 
              onClick={() => setCurrentTab('profile')}
              className={`relative p-2 rounded-full border border-white/5 bg-white/5 transition-colors ${
                currentTab === 'profile' ? 'text-white border-white/20' : 'text-zinc-400 hover:text-white hover:border-white/15'
              }`}
              title="Favoritos y Perfil"
              id="favorites-btn"
            >
              <Heart className="w-4 h-4" />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#00e5ff] text-black text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                  {favoritesCount}
                </span>
              )}
            </button>

            <button 
              onClick={onOpenCart} 
              className="relative p-2 rounded-full border border-white/10 bg-white/5 text-white hover:border-white/20 transition-all flex items-center gap-2 px-3"
              id="desktop-cart-btn"
            >
              <ShoppingBag className="w-4 h-4 text-zinc-400" />
              <span className="text-xs tracking-wider font-semibold uppercase">Carrito</span>
              {cartCount > 0 && (
                <span className="bg-[#00e5ff] text-black text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
