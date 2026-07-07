import React, { useState, useEffect } from 'react';
import { 
  Sparkles, ShieldCheck, Mail, Send, Award, ArrowUpRight, ShieldAlert, 
  HelpCircle, Star, Instagram, Twitter, MessageCircle, ArrowRight, Heart, X
} from 'lucide-react';

// Data and Types
import { 
  INITIAL_CATEGORIES, 
  INITIAL_ANIMES, 
  INITIAL_CHARACTERS, 
  INITIAL_MANUFACTURERS, 
  INITIAL_PRODUCTS, 
  INITIAL_MANGAS, 
  INITIAL_POSTERS, 
  INITIAL_COUPONS 
} from './data';
import { Product, Manga, Poster, CartItem, Order, Coupon, NewsletterSubscriber } from './types';

// Components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import CatalogFilters from './components/CatalogFilters';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import ProfileView from './components/ProfileView';
import AdminPanel from './components/AdminPanel';

// Supabase Connection
import { 
  getSupabaseClient,
  fetchProductsFromDb,
  fetchMangasFromDb,
  fetchPostersFromDb,
  fetchCouponsFromDb
} from './supabaseClient';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Core Global States
  const [allProducts, setAllProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [allMangas, setAllMangas] = useState<Manga[]>(INITIAL_MANGAS);
  const [allPosters, setAllPosters] = useState<Poster[]>(INITIAL_POSTERS);
  const [allCoupons, setAllCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [allSubscribers, setAllSubscribers] = useState<NewsletterSubscriber[]>([
    { id: 'sub-1', email: 'goku.collector@gmail.com', subscribedAt: '2026-06-20T10:00:00Z' }
  ]);

  // Cart & Favorites Lists
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<{ id: string; type: 'product' | 'manga' | 'poster' }[]>([]);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);

  // Authentication status
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  // Catalog Filtering States
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedAnime, setSelectedAnime] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [selectedScale, setSelectedScale] = useState('');
  const [selectedHeightBucket, setSelectedHeightBucket] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [sortBy, setSortBy] = useState('popularity');
  const [onlyExclusive, setOnlyExclusive] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyOffer, setOnlyOffer] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);

  // Newsletter Footer field
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Scroll to top when changing tab
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  // Load all data from Supabase
  const [supabaseTrigger, setSupabaseTrigger] = useState<number>(0);

  const loadAllDataFromSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) {
      console.log('Supabase client not configured. Using local state initialized with mock data.');
      return;
    }
    try {
      console.log('Fetching live data from Supabase...');
      const prods = await fetchProductsFromDb();
      if (prods !== null) setAllProducts(prods);

      const mngs = await fetchMangasFromDb();
      if (mngs !== null) setAllMangas(mngs);

      const pstrs = await fetchPostersFromDb();
      if (pstrs !== null) setAllPosters(pstrs);

      const cpns = await fetchCouponsFromDb();
      if (cpns !== null) setAllCoupons(cpns);
    } catch (err) {
      console.error('Error fetching data from Supabase:', err);
    }
  };

  const handleReloadData = () => {
    loadAllDataFromSupabase();
    setSupabaseTrigger(prev => prev + 1);
  };

  useEffect(() => {
    loadAllDataFromSupabase();

    const client = getSupabaseClient();
    if (!client) return;

    console.log('Suscribiendo canales de Realtime de Supabase en tiempo real...');
    
    // Escucha cualquier cambio en el esquema public y refresca automáticamente
    const channel = client
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        (payload) => {
          console.log('Cambio en tiempo real detectado en Supabase, refrescando catálogo...', payload);
          loadAllDataFromSupabase();
        }
      )
      .subscribe((status) => {
        console.log('Canal de tiempo real de Supabase suscrito con estado:', status);
      });

    return () => {
      client.removeChannel(channel);
    };
  }, [supabaseTrigger]);

  // Cart actions
  const handleAddToCart = (newItem: CartItem) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === newItem.id);
      if (existing) {
        return prev.map(item => item.id === newItem.id 
          ? { ...item, quantity: Math.min(item.quantity + newItem.quantity, item.stockLimit) } 
          : item
        );
      }
      return [...prev, newItem];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (cartItemId: string, newQty: number) => {
    setCartItems(prev => prev.map(item => item.id === cartItemId 
      ? { ...item, quantity: Math.max(1, newQty) } 
      : item
    ));
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== cartItemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Favorites action
  const handleToggleFavorite = (itemId: string, itemType: 'product' | 'manga' | 'poster') => {
    setFavoriteItems(prev => {
      const exists = prev.some(f => f.id === itemId && f.type === itemType);
      if (exists) {
        return prev.filter(f => !(f.id === itemId && f.type === itemType));
      } else {
        return [...prev, { id: itemId, type: itemType }];
      }
    });
  };

  // Order submission
  const handleOrderCompleted = (newOrder: Order) => {
    setOrderHistory(prev => [newOrder, ...prev]);
    
    // Deduct stock levels for items
    newOrder.items.forEach(orderItem => {
      if (orderItem.itemType === 'product') {
        setAllProducts(prevProds => prevProds.map(p => p.id === orderItem.itemId 
          ? { ...p, stock: Math.max(0, p.stock - orderItem.quantity) } 
          : p
        ));
      }
    });
  };

  // Admin login submission
  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');

    // Hardcoded credentials requested by the prompt
    if (adminUsername === 'Valentino' && adminPassword === 'lolo123') {
      setIsAdminLoggedIn(true);
      setShowAdminLoginModal(false);
      setAdminUsername('');
      setAdminPassword('');
      setCurrentTab('admin');
    } else {
      setAdminLoginError('Credenciales incorrectas de administrador.');
    }
  };

  // Reset Catalog Filters
  const handleResetFilters = () => {
    setSelectedCategory('');
    setSelectedAnime('');
    setSelectedManufacturer('');
    setMaxPrice(2000);
    setSelectedScale('');
    setSelectedHeightBucket('');
    setSelectedMaterial('');
    setSortBy('popularity');
    setOnlyExclusive(false);
    setOnlyNew(false);
    setOnlyOffer(false);
    setOnlyInStock(false);
  };

  // Filter & Sort Products for Catalog Page
  const filteredProducts = allProducts.filter(prod => {
    // Category check
    if (selectedCategory && prod.categoryId !== selectedCategory) return false;
    // Anime check
    if (selectedAnime && prod.animeId !== selectedAnime) return false;
    // Manufacturer check
    if (selectedManufacturer && prod.manufacturerId !== selectedManufacturer) return false;
    // Max price
    if (prod.price > maxPrice) return false;
    // Scale
    if (selectedScale && prod.scale !== selectedScale) {
      if (selectedScale === 'Non-Scale' && prod.scale && !prod.scale.includes('Non-Scale')) return false;
      if (selectedScale !== 'Non-Scale' && (!prod.scale || !prod.scale.includes(selectedScale))) return false;
    }
    // Height buckets
    if (selectedHeightBucket) {
      const heightVal = parseFloat(prod.height || '0');
      if (selectedHeightBucket === 'under-15' && heightVal >= 15) return false;
      if (selectedHeightBucket === '15-25' && (heightVal < 15 || heightVal > 25)) return false;
      if (selectedHeightBucket === '25-35' && (heightVal < 25 || heightVal > 35)) return false;
      if (selectedHeightBucket === 'over-35' && heightVal <= 35) return false;
    }
    // Material check
    if (selectedMaterial) {
      if (!prod.material || !prod.material.toLowerCase().includes(selectedMaterial.toLowerCase())) return false;
    }
    // Tag flags
    if (onlyExclusive && !prod.isExclusive) return false;
    if (onlyNew && !prod.isNew) return false;
    if (onlyOffer && !prod.isOffer) return false;
    if (onlyInStock && prod.stock <= 0) return false;

    return true;
  });

  // Sort Products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    // popularity / rating
    return b.rating - a.rating;
  });

  // Handle newsletter footer signup
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;

    const exists = allSubscribers.some(s => s.email.toLowerCase() === newsletterEmail.trim().toLowerCase());
    if (!exists) {
      const newSub: NewsletterSubscriber = {
        id: `sub-custom-${Date.now()}`,
        email: newsletterEmail.trim(),
        subscribedAt: new Date().toISOString()
      };
      setAllSubscribers(prev => [...prev, newSub]);
    }

    setNewsletterEmail('');
    setNewsletterSuccess(true);
    setTimeout(() => setNewsletterSuccess(false), 4000);
  };

  // Find recommendations for modal detail
  const getRelatedProducts = (prod: Product) => {
    return allProducts
      .filter(p => p.id !== prod.id && (p.animeId === prod.animeId || p.categoryId === prod.categoryId))
      .slice(0, 4);
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-gray-200 flex flex-col justify-between" id="akiiba-app-root">
      
      {/* 1. STICKY NAVBAR */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        favoritesCount={favoriteItems.length}
        onOpenCart={() => setIsCartOpen(true)}
        allProducts={allProducts}
        allMangas={allMangas}
        allPosters={allPosters}
        onSelectProduct={(p) => setSelectedProduct(p)}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdminLogin={() => setShowAdminLoginModal(true)}
      />

      {/* 2. DYNAMIC CONTENT VIEWS */}
      <main className="flex-1 pb-16">
        
        {/* VIEW: HOME PAGE */}
        {currentTab === 'home' && (
          <div className="space-y-16">
            {/* Giant Hero Slider */}
            <Hero onExplore={() => setCurrentTab('catalog')} />

            {/* Premium Highlights: Bento Categories Grid */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-6">
              <div className="text-center space-y-1.5">
                <span className="text-[10px] text-gold-400 font-mono tracking-[0.2em] font-black uppercase">Exposición Curada</span>
                <h3 className="font-serif text-2xl md:text-4xl font-black text-white tracking-widest">NUESTRAS CATEGORÍAS</h3>
                <div className="h-0.5 w-16 bg-gold-500 mx-auto" />
              </div>

              {/* Bento Grid layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                
                {/* Figuras & Estatuas (Big) */}
                <div 
                  onClick={() => { setSelectedCategory('cat-1'); setCurrentTab('catalog'); }}
                  className="md:col-span-8 h-72 rounded-2xl overflow-hidden relative cursor-pointer group border border-white/5 hover:border-gold-500/20 transition-all duration-500"
                >
                  <img src="https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1000&auto=format&fit=crop&q=80" alt="Estatua" className="w-full h-full object-cover opacity-50 group-hover:scale-103 group-hover:opacity-65 transition-all duration-700" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6">
                    <span className="text-[9px] uppercase font-mono tracking-widest text-gold-400">Edición Ultra Limitada</span>
                    <h4 className="font-serif text-lg md:text-2xl font-bold text-white tracking-wider">Estatuas Premium de Colección</h4>
                    <p className="text-xs text-gray-400 font-light max-w-md mt-1">Obras maestras esculpidas en polystone con iluminación LED y certificados numerados.</p>
                  </div>
                </div>

                {/* Posters de Autor */}
                <div 
                  onClick={() => { setSelectedCategory('cat-4'); setCurrentTab('catalog'); }}
                  className="md:col-span-4 h-72 rounded-2xl overflow-hidden relative cursor-pointer group border border-white/5 hover:border-gold-500/20 transition-all duration-500"
                >
                  <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80" alt="Poster" className="w-full h-full object-cover opacity-50 group-hover:scale-103 group-hover:opacity-65 transition-all duration-700" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6">
                    <span className="text-[9px] uppercase font-mono tracking-widest text-gold-400">Arte Gráfico Exclusivo</span>
                    <h4 className="font-serif text-lg font-bold text-white tracking-wider">Posters de Autor</h4>
                    <p className="text-xs text-gray-400 font-light mt-1">Litografías numeradas a mano con tinta UV y foil metálico.</p>
                  </div>
                </div>

                {/* Mangas Deluxe */}
                <div 
                  onClick={() => { setSelectedCategory('cat-3'); setCurrentTab('catalog'); }}
                  className="md:col-span-4 h-72 rounded-2xl overflow-hidden relative cursor-pointer group border border-white/5 hover:border-gold-500/20 transition-all duration-500"
                >
                  <img src="https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800&auto=format&fit=crop&q=80" alt="Manga" className="w-full h-full object-cover opacity-50 group-hover:scale-103 group-hover:opacity-65 transition-all duration-700" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6">
                    <span className="text-[9px] uppercase font-mono tracking-widest text-gold-400">Ediciones Especiales</span>
                    <h4 className="font-serif text-lg font-bold text-white tracking-wider">Mangas Deluxe</h4>
                    <p className="text-xs text-gray-400 font-light mt-1">Encuadernación de lujo, tomos omnibus y artbooks oficiales.</p>
                  </div>
                </div>

                {/* Accesorios y Joyas */}
                <div 
                  onClick={() => { setSelectedCategory('cat-5'); setCurrentTab('catalog'); }}
                  className="md:col-span-8 h-72 rounded-2xl overflow-hidden relative cursor-pointer group border border-white/5 hover:border-gold-500/20 transition-all duration-500"
                >
                  <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&auto=format&fit=crop&q=80" alt="Accesorio" className="w-full h-full object-cover opacity-50 group-hover:scale-103 group-hover:opacity-65 transition-all duration-700" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6">
                    <span className="text-[9px] uppercase font-mono tracking-widest text-gold-400">Réplicas Oficiales</span>
                    <h4 className="font-serif text-lg md:text-2xl font-bold text-white tracking-wider">Armas de Metal y Accesorios</h4>
                    <p className="text-xs text-gray-400 font-light max-w-md mt-1">Réplicas a escala de espadas emblemáticas, anillos de plata de ley y colgantes grabados.</p>
                  </div>
                </div>

              </div>
            </section>

            {/* Featured Products Showcase Section */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-gold-400 text-xs font-mono uppercase tracking-widest font-black block">PIEZAS DE ALTA FIDELIDAD</span>
                  <h3 className="font-serif text-2xl md:text-3.5xl font-black text-white tracking-wider">EXPOSICIÓN DE NOVEDADES</h3>
                </div>
                <button 
                  onClick={() => setCurrentTab('catalog')} 
                  className="px-5 py-2.5 bg-white/5 hover:bg-gold-500 hover:text-black text-white text-xs uppercase tracking-widest font-display font-bold border border-white/10 rounded transition-all flex items-center gap-2 shrink-0"
                >
                  Ver Catálogo Completo <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              {/* Grid of latest 4 items */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {allProducts.slice(0, 4).map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onAddToCart={handleAddToCart}
                    onSelect={(p) => setSelectedProduct(p)}
                    isFavorite={favoriteItems.some(f => f.id === prod.id && f.type === 'product')}
                    onToggleFavorite={handleToggleFavorite}
                    animeName={INITIAL_ANIMES.find(a => a.id === prod.animeId)?.name || 'Anime'}
                    manufacturerName={INITIAL_MANUFACTURERS.find(m => m.id === prod.manufacturerId)?.name || 'Fabricante'}
                  />
                ))}
              </div>
            </section>

            {/* Promotional coupon visual banner */}
            <section className="max-w-7xl mx-auto px-4 md:px-8">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-gold-950 via-[#121212] to-black border border-gold-500/30 p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-gold-400/5 blur-[80px] pointer-events-none" />
                
                <div className="space-y-3">
                  <span className="px-2.5 py-1 text-[9px] font-mono uppercase font-black tracking-widest text-gold-400 border border-gold-500/30 rounded bg-gold-950/20">
                    OFERTA DE BIENVENIDA
                  </span>
                  <h3 className="font-serif text-2xl md:text-4.5xl font-black text-white tracking-widest">
                    CÓDIGO DE INAUGURACIÓN: <span className="text-gold-400 italic">OTAKU15</span>
                  </h3>
                  <p className="text-sm text-gray-400 max-w-xl font-light">
                    Ingresa este cupón durante el checkout para recibir un <span className="text-white font-bold">15% de descuento adicional</span> y envío blindado con seguro de mercancías internacional totalmente gratis.
                  </p>
                </div>

                <button
                  onClick={() => {
                    handleAddToCart({
                      id: `cart-prod-prod-6`,
                      itemType: 'product',
                      itemId: 'prod-6',
                      name: allProducts.find(p => p.id === 'prod-6')?.name || 'Gojo Satoru 1/7 Scale',
                      price: 349,
                      image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=1000&auto=format&fit=crop&q=80',
                      quantity: 1,
                      stockLimit: 12,
                      extraDetails: 'Escala 1/7'
                    });
                  }}
                  className="px-6 py-3.5 bg-gold-500 hover:bg-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded transition duration-300 shadow-[0_0_15px_rgba(197,141,43,0.3)] self-start md:self-auto shrink-0 cursor-pointer"
                >
                  Canjear en Coleccionables
                </button>
              </div>
            </section>

            {/* Testimonials from Real Collectors */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
              <div className="text-center space-y-1.5">
                <span className="text-[10px] text-gold-400 font-mono tracking-widest uppercase">VOCES AUTORIZADAS</span>
                <h3 className="font-serif text-xl md:text-3xl font-black text-white tracking-widest">OPINIONES DE COLECCIONISTAS</h3>
                <div className="h-0.5 w-12 bg-gold-500 mx-auto" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-0.5 text-gold-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                  </div>
                  <p className="text-xs text-gray-400 font-light italic leading-relaxed">
                    "AKIIBA ha redefinido el significado de comprar figuras en internet. El embalaje blindado de madera que recibí con mi estatua de Prime 1 fue impecable, una experiencia digna de un museo."
                  </p>
                  <div>
                    <span className="text-xs font-bold text-white block">Satoru_K</span>
                    <span className="text-[10px] text-gray-500 font-mono uppercase">Coleccionista Platino, Japón</span>
                  </div>
                </div>

                <div className="p-6 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-0.5 text-gold-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                  </div>
                  <p className="text-xs text-gray-400 font-light italic leading-relaxed">
                    "La curaduría de la tienda es sublime. Encontrar el tomo de lujo de Berserk firmado y estatuas escala 1/4 bajo el mismo ecosistema premium con seguro completo es un sueño."
                  </p>
                  <div>
                    <span className="text-xs font-bold text-white block">Elena G.</span>
                    <span className="text-[10px] text-gray-500 font-mono uppercase">Expositora de Galería, España</span>
                  </div>
                </div>

                <div className="p-6 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-0.5 text-gold-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                  </div>
                  <p className="text-xs text-gray-400 font-light italic leading-relaxed">
                    "El servicio al cliente responde en minutos y el envío satelital te da una tranquilidad de otro nivel sabiendo que adquiriste una obra de colección única de miles de dólares."
                  </p>
                  <div>
                    <span className="text-xs font-bold text-white block">Marcus Vance</span>
                    <span className="text-[10px] text-gray-500 font-mono uppercase">Inversionista de Arte, EE.UU.</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* VIEW: CATALOG WITH FILTERS */}
        {currentTab === 'catalog' && (
          <div className="max-w-7xl mx-auto px-4 py-8 md:px-8 space-y-8" id="catalog-view-section">
            <div className="border-b border-white/5 pb-4">
              <span className="text-xs text-gold-400 font-mono uppercase tracking-widest block">Galería de Exposición</span>
              <h2 className="font-serif text-2xl md:text-4xl font-black text-white tracking-widest">CATÁLOGO EXCLUSIVO</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Sidebar Filters (3 cols) */}
              <div className="lg:col-span-3">
                <CatalogFilters
                  categories={INITIAL_CATEGORIES}
                  animes={INITIAL_ANIMES}
                  manufacturers={INITIAL_MANUFACTURERS}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedAnime={selectedAnime}
                  setSelectedAnime={setSelectedAnime}
                  selectedManufacturer={selectedManufacturer}
                  setSelectedManufacturer={setSelectedManufacturer}
                  maxPrice={maxPrice}
                  setMaxPrice={setMaxPrice}
                  selectedScale={selectedScale}
                  setSelectedScale={setSelectedScale}
                  selectedHeightBucket={selectedHeightBucket}
                  setSelectedHeightBucket={setSelectedHeightBucket}
                  selectedMaterial={selectedMaterial}
                  setSelectedMaterial={setSelectedMaterial}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  onlyExclusive={onlyExclusive}
                  setOnlyExclusive={setOnlyExclusive}
                  onlyNew={onlyNew}
                  setOnlyNew={setOnlyNew}
                  onlyOffer={onlyOffer}
                  setOnlyOffer={setOnlyOffer}
                  onlyInStock={onlyInStock}
                  setOnlyInStock={setOnlyInStock}
                  onReset={handleResetFilters}
                />
              </div>

              {/* Products list Grid (9 cols) */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* Result count metadata */}
                <div className="flex items-center justify-between text-xs font-mono text-gray-500">
                  <span>Mostrando {sortedProducts.length} obras de colección</span>
                  {(selectedCategory || selectedAnime || selectedManufacturer || onlyExclusive || onlyNew || onlyOffer || onlyInStock) && (
                    <button onClick={handleResetFilters} className="text-gold-400 hover:underline">Resetear Filtros</button>
                  )}
                </div>

                {sortedProducts.length === 0 ? (
                  <div className="p-16 text-center space-y-4 bg-[#0f0f0f] border border-white/5 rounded-2xl">
                    <p className="text-sm text-gray-400">No se encontraron obras bajo los filtros actuales.</p>
                    <button 
                      onClick={handleResetFilters}
                      className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded"
                    >
                      Restablecer Filtros
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedProducts.map((prod) => (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        onAddToCart={handleAddToCart}
                        onSelect={(p) => setSelectedProduct(p)}
                        isFavorite={favoriteItems.some(f => f.id === prod.id && f.type === 'product')}
                        onToggleFavorite={handleToggleFavorite}
                        animeName={INITIAL_ANIMES.find(a => a.id === prod.animeId)?.name || 'Anime'}
                        manufacturerName={INITIAL_MANUFACTURERS.find(m => m.id === prod.manufacturerId)?.name || 'Fabricante'}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW: USER PROFILE / SAVED ITEMS */}
        {currentTab === 'profile' && (
          <ProfileView
            userEmail={adminUsername ? 'Valentino (Admin)' : 'valentino@akiiba.io'}
            orderHistory={orderHistory}
            favoriteItems={favoriteItems}
            allProducts={allProducts}
            allMangas={allMangas}
            allPosters={allPosters}
            onSelectProduct={(p) => setSelectedProduct(p)}
            setCurrentTab={setCurrentTab}
          />
        )}

        {/* VIEW: PRIVATE ADMIN BOARD */}
        {currentTab === 'admin' && isAdminLoggedIn && (
          <AdminPanel
            allProducts={allProducts}
            setAllProducts={setAllProducts}
            allOrders={orderHistory}
            setAllOrders={setOrderHistory}
            allCoupons={allCoupons}
            setAllCoupons={setAllCoupons}
            allSubscribers={allSubscribers}
            categories={INITIAL_CATEGORIES}
            animes={INITIAL_ANIMES}
            characters={INITIAL_CHARACTERS}
            manufacturers={INITIAL_MANUFACTURERS}
            onReloadData={handleReloadData}
          />
        )}

      </main>

      {/* 3. CORE INTERACTIVE LIGHTING NEWSLETTER FOOTER */}
      <footer className="bg-black border-t border-white/5 py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* Main Footer Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Branding (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#050505] border border-gold-500/40 px-2.5 py-1 text-center rounded">
                  <span className="font-serif text-sm font-black tracking-widest text-gold-400">秋葉</span>
                </div>
                <h2 className="font-serif text-lg font-bold text-white tracking-widest">AKIIBA</h2>
              </div>
              <p className="text-xs text-gray-500 font-light leading-relaxed max-w-xs">
                La exposición y venta definitiva para coleccionistas de alta fidelidad. Distribuidores oficiales de Prime 1 Studio, Tsume Art, Megahouse y Kotobukiya.
              </p>
              <div className="flex gap-4 text-gray-500 pt-2">
                <a href="#instagram" className="hover:text-gold-400 transition" aria-label="Instagram"><Instagram className="w-4 h-4" /></a>
                <a href="#twitter" className="hover:text-gold-400 transition" aria-label="Twitter"><Twitter className="w-4 h-4" /></a>
                <a href="#discord" className="hover:text-gold-400 transition" aria-label="Discord"><MessageCircle className="w-4 h-4" /></a>
              </div>
            </div>

            {/* Links Catalog shortcuts (4 cols) */}
            <div className="md:col-span-4 grid grid-cols-2 gap-4 text-xs font-display">
              <div className="space-y-2.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-widest">Colección</span>
                <ul className="space-y-1.5 text-gray-500">
                  <li><button onClick={() => { setSelectedCategory('cat-1'); setCurrentTab('catalog'); }} className="hover:text-gold-300">Estatuas Premium</button></li>
                  <li><button onClick={() => { setSelectedCategory('cat-2'); setCurrentTab('catalog'); }} className="hover:text-gold-300">Figuras Escala</button></li>
                  <li><button onClick={() => { setSelectedCategory('cat-3'); setCurrentTab('catalog'); }} className="hover:text-gold-300">Mangas Deluxe</button></li>
                  <li><button onClick={() => { setSelectedCategory('cat-4'); setCurrentTab('catalog'); }} className="hover:text-gold-300">Posters de Autor</button></li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-widest">Información</span>
                <ul className="space-y-1.5 text-gray-500">
                  <li><a href="#guia" className="hover:text-gold-300">Guía de Ensamble</a></li>
                  <li><a href="#seguro" className="hover:text-gold-300">Seguro Multicapa</a></li>
                  <li><a href="#cobertura" className="hover:text-gold-300">Cobertura de Envío</a></li>
                  <li><a href="#autenticidad" className="hover:text-gold-300">Garantía Real</a></li>
                </ul>
              </div>
            </div>

            {/* Newsletter form (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-widest">Cuaderno de Suscriptores</span>
              <p className="text-xs text-gray-500 font-light">Recibe alertas exclusivas cuando demos de alta estatuas únicas limitadas a menos de 100 unidades.</p>
              
              {newsletterSuccess ? (
                <div className="p-3 bg-green-950/40 border border-green-500/30 text-green-400 text-xs rounded">
                  ✓ Tu firma ha sido registrada en el servidor de anuncios.
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="coleccionista@gmail.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1 bg-[#121212] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-700 focus:outline-none focus:border-gold-500"
                    id="newsletter-email"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gold-500 hover:bg-gold-400 text-black text-xs font-display font-bold rounded transition"
                    id="newsletter-submit-btn"
                  >
                    Registrar
                  </button>
                </form>
              )}
            </div>

          </div>

          {/* Legal copyrights */}
          <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-gray-600 font-mono">
            <span>© 2026 AKIIBA Premium Collectors S.A. de C.V. Todos los derechos reservados.</span>
            <span>Edición de lujo certificada con tecnología de encriptación de datos.</span>
          </div>

        </div>
      </footer>

      {/* 4. DETAIL PRODUCT MODAL INSIGHTS */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          isFavorite={favoriteItems.some(f => f.id === selectedProduct.id && f.type === 'product')}
          onToggleFavorite={handleToggleFavorite}
          animeName={INITIAL_ANIMES.find(a => a.id === selectedProduct.animeId)?.name || 'Anime'}
          manufacturerName={INITIAL_MANUFACTURERS.find(m => m.id === selectedProduct.manufacturerId)?.name || 'Fabricante'}
          relatedProducts={getRelatedProducts(selectedProduct)}
          onSelectRelated={(p) => setSelectedProduct(p)}
        />
      )}

      {/* 5. CART DRAWER COMPONENT */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onOrderCompleted={handleOrderCompleted}
        userEmail={adminUsername ? 'Valentino (Admin)' : 'valentino@akiiba.io'}
      />

      {/* 6. ADMIN LOGIN DIALOG MODAL */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0e0e0e] border border-gold-500/30 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="font-serif text-sm font-black text-gold-400">ADMIN AUTH</span>
              <button onClick={() => { setShowAdminLoginModal(false); setAdminLoginError(''); }} className="text-gray-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-gold-950/20 border border-gold-500/10 rounded text-[11px] text-gray-400 leading-relaxed font-mono">
              <span className="text-gold-400 font-bold block">CREDENCIONES REQUERIDAS:</span>
              <span>Usuario: <strong className="text-white">Valentino</strong><br />Contraseña: <strong className="text-white">lolo123</strong></span>
            </div>

            {adminLoginError && (
              <div className="p-2 bg-red-950/40 border border-red-500/20 text-red-400 text-xs rounded">
                {adminLoginError}
              </div>
            )}

            <form onSubmit={handleAdminLoginSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-gray-400 block font-mono">Usuario</label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded p-2.5 text-white"
                  id="admin-username-input"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block font-mono">Contraseña</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded p-2.5 text-white"
                  id="admin-password-input"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-[11px] uppercase tracking-widest font-bold rounded transition"
                id="admin-login-submit"
              >
                Ingresar al Servidor
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
