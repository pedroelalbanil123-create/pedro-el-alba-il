import React, { useState } from 'react';
import { 
  TrendingUp, ShoppingBag, Users, AlertTriangle, Plus, Edit, Trash2, Check, 
  Database, RefreshCw, BarChart3, Ticket, Mail, HelpCircle, FileSpreadsheet, ShieldCheck,
  Link2, Link2Off, RefreshCw as RefreshIcon
} from 'lucide-react';
import { Product, Order, Coupon, NewsletterSubscriber, Category, Anime, Character, Manufacturer } from '../types';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  getSupabaseClient,
  testSupabaseConnection,
  upsertProductInDb,
  deleteProductFromDb,
  upsertCouponInDb,
  deleteCouponFromDb
} from '../supabaseClient';

interface AdminPanelProps {
  allProducts: Product[];
  setAllProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  allOrders: Order[];
  setAllOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  allCoupons: Coupon[];
  setAllCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  allSubscribers: NewsletterSubscriber[];
  categories: Category[];
  animes: Anime[];
  characters: Character[];
  manufacturers: Manufacturer[];
  onReloadData?: () => void;
}

export default function AdminPanel({
  allProducts,
  setAllProducts,
  allOrders,
  setAllOrders,
  allCoupons,
  setAllCoupons,
  allSubscribers,
  categories,
  animes,
  characters,
  manufacturers,
  onReloadData
}: AdminPanelProps) {
  const [adminTab, setAdminTab] = useState<'dashboard' | 'products' | 'orders' | 'coupons' | 'sql' | 'supabase'>('dashboard');

  // CRUD Product Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  // Form Fields
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState(299);
  const [pPrevPrice, setPPrevPrice] = useState<number | undefined>(undefined);
  const [pCategory, setPCategory] = useState(categories[0]?.id || 'cat-1');
  const [pAnime, setPAnime] = useState(animes[0]?.id || 'anime-1');
  const [pCharacter, setPCharacter] = useState(characters[0]?.id || 'char-1');
  const [pManufacturer, setPManufacturer] = useState(manufacturers[0]?.id || 'mfr-1');
  const [pScale, setPScale] = useState('1/4');
  const [pHeight, setPHeight] = useState('45 cm');
  const [pDimensions, setPDimensions] = useState('35cm x 30cm x 45cm');
  const [pWeight, setPWeight] = useState('5 kg');
  const [pMaterial, setPMaterial] = useState('Polystone premium');
  const [pStock, setPStock] = useState(5);
  const [pDescription, setPDescription] = useState('Estatua de museo con acabados dorados hechos a mano.');
  const [pImage, setPImage] = useState('https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80');
  
  // Custom states
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState(15);
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');

  const [copiedSql, setCopiedSql] = useState(false);

  // Supabase Connection States
  const initialConfig = getSupabaseConfig();
  const [dbUrl, setDbUrl] = useState(initialConfig?.url || '');
  const [dbAnonKey, setDbAnonKey] = useState(initialConfig?.anonKey || '');
  const [isDbTesting, setIsDbTesting] = useState(false);
  const [dbTestMessage, setDbTestMessage] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });

  const handleTestAndSaveSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUrl.trim() || !dbAnonKey.trim()) {
      setDbTestMessage({ type: 'error', text: 'Por favor complete la URL y la Anon Key.' });
      return;
    }

    setIsDbTesting(true);
    setDbTestMessage({ type: '', text: 'Verificando comunicación con Supabase...' });

    const success = await testSupabaseConnection(dbUrl, dbAnonKey);
    setIsDbTesting(false);

    if (success) {
      saveSupabaseConfig(dbUrl, dbAnonKey);
      setDbTestMessage({
        type: 'success',
        text: '¡Conexión establecida exitosamente! Tus tablas de Supabase ahora están vinculadas en tiempo real. Cualquier cambio se reflejará directamente en el sitio.'
      });
      if (onReloadData) {
        onReloadData();
      }
    } else {
      setDbTestMessage({
        type: 'error',
        text: 'La verificación falló. Revisa tus credenciales o asegúrate de haber inicializado las tablas en tu base de datos ejecutando el código de la pestaña "Supabase SQL".'
      });
    }
  };

  const handleDisconnectSupabase = () => {
    clearSupabaseConfig();
    setDbUrl('');
    setDbAnonKey('');
    setDbTestMessage({ type: 'success', text: 'Supabase desconectado correctamente. Restablecido al catálogo demostrativo local.' });
    if (onReloadData) {
      onReloadData();
    }
  };

  // Dashboard Stats
  const totalRevenue = allOrders.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.total : sum, 0);
  const pendingOrdersCount = allOrders.filter(o => o.status === 'pending' || o.status === 'processing').length;
  const outOfStockCount = allProducts.filter(p => p.stock === 0).length;

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;

    if (editProduct) {
      // Update
      const updatedProd: Product = {
        ...editProduct,
        name: pName,
        price: pPrice,
        previousPrice: pPrevPrice,
        categoryId: pCategory,
        animeId: pAnime,
        characterId: pCharacter,
        manufacturerId: pManufacturer,
        scale: pScale,
        height: pHeight,
        dimensions: pDimensions,
        weight: pWeight,
        material: pMaterial,
        stock: pStock,
        description: pDescription,
        images: [pImage]
      };

      setAllProducts(prev => prev.map(p => p.id === editProduct.id ? updatedProd : p));
      
      const client = getSupabaseClient();
      if (client) {
        await upsertProductInDb(updatedProd);
      }
      setEditProduct(null);
    } else {
      // Add
      const newProd: Product = {
        id: `prod-custom-${Date.now()}`,
        name: pName,
        slug: pName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        categoryId: pCategory,
        animeId: pAnime,
        characterId: pCharacter,
        manufacturerId: pManufacturer,
        scale: pScale,
        height: pHeight,
        dimensions: pDimensions,
        weight: pWeight,
        material: pMaterial,
        stock: pStock,
        price: pPrice,
        previousPrice: pPrevPrice,
        isOffer: pPrevPrice ? pPrevPrice > pPrice : false,
        isNew: true,
        isExclusive: pPrice > 500,
        images: [pImage],
        description: pDescription,
        features: [
          'Escultura exclusiva modelada por computación avanzada.',
          'Pintura texturizada mate contra rayos ultravioleta.',
          'Incluye base de exhibición grabada de colección.'
        ],
        rating: 5.0,
        reviewCount: 0
      };
      
      setAllProducts([newProd, ...allProducts]);

      const client = getSupabaseClient();
      if (client) {
        await upsertProductInDb(newProd);
      }
    }

    // Reset Form
    setPName('');
    setPPrice(299);
    setPPrevPrice(undefined);
    setPStock(5);
    setPDescription('Estatua de museo con acabados dorados hechos a mano.');
    setShowAddForm(false);
  };

  const handleEditTrigger = (prod: Product) => {
    setEditProduct(prod);
    setPName(prod.name);
    setPPrice(prod.price);
    setPPrevPrice(prod.previousPrice);
    setPCategory(prod.categoryId);
    setPAnime(prod.animeId);
    setPCharacter(prod.characterId);
    setPManufacturer(prod.manufacturerId);
    setPScale(prod.scale || '1/4');
    setPHeight(prod.height || '45 cm');
    setPDimensions(prod.dimensions || '35cm x 30cm x 45cm');
    setPWeight(prod.weight || '5 kg');
    setPMaterial(prod.material || 'Polystone premium');
    setPStock(prod.stock);
    setPDescription(prod.description);
    setPImage(prod.images[0]);
    setShowAddForm(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres dar de baja esta obra de arte de la base de datos?')) {
      setAllProducts(prev => prev.filter(p => p.id !== id));
      const client = getSupabaseClient();
      if (client) {
        await deleteProductFromDb(id);
      }
    }
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setAllOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;

    const exists = allCoupons.some(c => c.code.toUpperCase() === newCouponCode.trim().toUpperCase());
    if (exists) {
      alert('Este código de cupón ya existe en el sistema.');
      return;
    }

    const newCp: Coupon = {
      code: newCouponCode.trim().toUpperCase(),
      discountType: newCouponType,
      value: newCouponValue,
      isActive: true
    };

    setAllCoupons([...allCoupons, newCp]);
    setNewCouponCode('');

    const client = getSupabaseClient();
    if (client) {
      await upsertCouponInDb(newCp);
    }
  };

  const handleToggleCoupon = async (code: string) => {
    const updated = allCoupons.map(c => c.code === code ? { ...c, isActive: !c.isActive } : c);
    setAllCoupons(updated);

    const target = updated.find(c => c.code === code);
    if (target) {
      const client = getSupabaseClient();
      if (client) {
        await upsertCouponInDb(target);
      }
    }
  };

  const handleCopySql = () => {
    const sqlText = document.getElementById('supabase-sql-code')?.textContent || '';
    navigator.clipboard.writeText(sqlText);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // SQL code for user to setup Supabase Database (Profiles, Products, Categories, orders, reviews, banners, coupons, etc.)
  const generatedSqlCode = `-- ==========================================
-- SCRIPT DE BASE DE DATOS COMPLETO PARA SUPABASE
-- PROYECTO: AKIIBA PREMIUM COLLECTORS STORE
-- AUTOR: VALENTINO (ADMIN INICIAL)
-- CONTRASEÑA RECOMENDADA PARA ADMINS: lolo123 (vía Supabase Auth)
-- ==========================================

-- LIMPIAR TABLAS EXISTENTES PARA EVITAR CONFLICTOS DE TIPOS (COMO UUID VS TEXT)
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.favorites CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.coupons CASCADE;
DROP TABLE IF EXISTS public.newsletters CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.mangas CASCADE;
DROP TABLE IF EXISTS public.posters CASCADE;
DROP TABLE IF EXISTS public.characters CASCADE;
DROP TABLE IF EXISTS public.manufacturers CASCADE;
DROP TABLE IF EXISTS public.animes CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Habilitar extensión de UUID si no está activa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABLA: PROFILES (Sincronizada con auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABLA: CATEGORIES (Usa TEXT para admitir IDs fijos como 'cat-1' y UUIDs generados)
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 3. TABLA: ANIMES
CREATE TABLE IF NOT EXISTS public.animes (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. TABLA: CHARACTERS
CREATE TABLE IF NOT EXISTS public.characters (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    anime_id TEXT REFERENCES public.animes(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. TABLA: MANUFACTURERS
CREATE TABLE IF NOT EXISTS public.manufacturers (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    country TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 6. TABLA: PRODUCTS (Estatura de museo y figuras)
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
    anime_id TEXT REFERENCES public.animes(id) ON DELETE SET NULL,
    character_id TEXT REFERENCES public.characters(id) ON DELETE SET NULL,
    manufacturer_id TEXT REFERENCES public.manufacturers(id) ON DELETE SET NULL,
    scale TEXT,
    dimensions TEXT,
    height TEXT,
    weight TEXT,
    material TEXT,
    stock INT DEFAULT 0 CHECK (stock >= 0),
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    previous_price NUMERIC(10,2),
    is_offer BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT TRUE,
    is_exclusive BOOLEAN DEFAULT FALSE,
    images TEXT[] NOT NULL DEFAULT '{}',
    description TEXT NOT NULL,
    features TEXT[] DEFAULT '{}',
    rating NUMERIC(3,2) DEFAULT 5.0,
    review_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 7. TABLA: MANGAS
CREATE TABLE IF NOT EXISTS public.mangas (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    volumes_count INT DEFAULT 1 CHECK (volumes_count > 0),
    synopsis TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    cover_image TEXT,
    publisher TEXT,
    is_new BOOLEAN DEFAULT TRUE,
    is_offer BOOLEAN DEFAULT FALSE,
    stock INT DEFAULT 0 CHECK (stock >= 0),
    anime_id TEXT REFERENCES public.animes(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 8. TABLA: POSTERS
CREATE TABLE IF NOT EXISTS public.posters (
    id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    title TEXT NOT NULL,
    dimensions TEXT,
    paper_type TEXT,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    image TEXT,
    is_exclusive BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT TRUE,
    stock INT DEFAULT 0 CHECK (stock >= 0),
    anime_id TEXT REFERENCES public.animes(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 9. TABLA: ORDERS
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    email TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    city TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    discount NUMERIC(10,2) DEFAULT 0,
    shipping NUMERIC(10,2) DEFAULT 0,
    total NUMERIC(10,2) NOT NULL,
    coupon_code TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 10. TABLA: ORDER_ITEMS
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    item_id TEXT NOT NULL,
    item_type TEXT CHECK (item_type IN ('product', 'manga', 'poster')),
    name TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    image TEXT
);

-- 11. TABLA: FAVORITES
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id TEXT NOT NULL,
    item_type TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (profile_id, item_id, item_type)
);

-- 12. TABLA: REVIEWS
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id TEXT REFERENCES public.products(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    username TEXT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 13. TABLA: COUPONS
CREATE TABLE IF NOT EXISTS public.coupons (
    code TEXT PRIMARY KEY,
    discount_type TEXT CHECK (discount_type IN ('percentage', 'fixed')),
    value NUMERIC(10,2) NOT NULL,
    min_spend NUMERIC(10,2),
    is_active BOOLEAN DEFAULT TRUE
);

-- 14. TABLA: NEWSLETTERS
CREATE TABLE IF NOT EXISTS public.newsletters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- DESHABILITAR RLS (ROW LEVEL SECURITY) EN TODAS LAS TABLAS PARA EDICIÓN DIRECTA EN TIEMPO REAL SIN TRABAS
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.mangas DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.posters DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.animes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.characters DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.manufacturers DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletters DISABLE ROW LEVEL SECURITY;

-- TRIGGERS AUTOMÁTICOS PARA CONTROL DE ROLES DE USUARIO
-- Asigna automáticamente rol de Administrador ('admin') para el email especificado pedroelalbanil123@gmail.com, valentino@akiiba.io o emails con palabra admin.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, avatar_url, role, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'full_name', 'Coleccionista VIP'),
    new.raw_user_meta_data->>'avatar_url',
    CASE 
      WHEN new.email IN ('pedroelalbanil123@gmail.com', 'valentino@akiiba.io') OR new.email LIKE '%admin%' 
      THEN 'admin' 
      ELSE 'user' 
    END,
    new.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ==========================================
-- HABILITAR REALTIME (SOPORTE PARA TIEMPO REAL AUTOMÁTICO)
-- ==========================================
-- Crea la publicación Realtime para que los cambios en las tablas se emitan al frontend instantáneamente
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR ALL TABLES;
COMMIT;


-- =========================================================================
-- SEMILLAS (SEED DATA) COMPLETAS DEL CATÁLOGO REAL DE AKIIBA
-- =========================================================================

-- 1. SEED: CATEGORÍAS
INSERT INTO public.categories (id, name, slug, description) VALUES
('cat-1', 'Estatuas Premium', 'estatuas-premium', 'Obras maestras de polystone de edición ultra-limitada.'),
('cat-2', 'Figuras de Colección', 'figuras-coleccion', 'Figuras de PVC articuladas y estáticas con detalles de alta fidelidad.'),
('cat-3', 'Mangas Exclusivos', 'mangas', 'Ediciones deluxe, tomos especiales y colecciones completas en español/inglés.'),
('cat-4', 'Posters de Autor', 'posters', 'Litografías, impresiones holográficas y posters de alta gama.'),
('cat-5', 'Accesorios Premium', 'accesorios', 'Réplicas oficiales a escala, joyería de colección y wearables.')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug, description = EXCLUDED.description;

-- 2. SEED: ANIMES
INSERT INTO public.animes (id, name, slug) VALUES
('anime-1', 'Neon Genesis Evangelion', 'evangelion'),
('anime-2', 'Dragon Ball Z', 'dragon-ball'),
('anime-3', 'One Piece', 'one-piece'),
('anime-4', 'Kimetsu no Yaiba (Demon Slayer)', 'demon-slayer'),
('anime-5', 'Berserk', 'berserk'),
('anime-6', 'Jujutsu Kaisen', 'jujutsu-kaisen'),
('anime-7', 'Naruto Shippuden', 'naruto'),
('anime-8', 'Attack on Titan', 'attack-on-titan')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug;

-- 3. SEED: PERSONAJES (CHARACTERS)
INSERT INTO public.characters (id, name, anime_id) VALUES
('char-1', 'EVA-01 Test Type', 'anime-1'),
('char-2', 'Goku Super Saiyan 4', 'anime-2'),
('char-3', 'Roronoa Zoro', 'anime-3'),
('char-4', 'Kyojuro Rengoku', 'anime-4'),
('char-5', 'Guts (The Black Swordsman)', 'anime-5'),
('char-6', 'Gojo Satoru', 'anime-6'),
('char-7', 'Uchiha Itachi', 'anime-7'),
('char-8', 'Levi Ackerman', 'anime-8')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, anime_id = EXCLUDED.anime_id;

-- 4. SEED: FABRICANTES (MANUFACTURERS)
INSERT INTO public.manufacturers (id, name, country) VALUES
('mfr-1', 'Prime 1 Studio', 'Japón'),
('mfr-2', 'Tsume Art', 'Luxemburgo'),
('mfr-3', 'Good Smile Company', 'Japón'),
('mfr-4', 'Kotobukiya', 'Japón'),
('mfr-5', 'Megahouse', 'Japón'),
('mfr-6', 'Max Factory', 'Japón')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, country = EXCLUDED.country;

-- 5. SEED: PRODUCTOS PREMIUM (ESTATUAS Y FIGURAS)
INSERT INTO public.products (
    id, name, slug, category_id, anime_id, character_id, manufacturer_id, 
    scale, dimensions, height, weight, material, stock, price, previous_price, 
    is_offer, is_new, is_exclusive, images, description, features, rating, review_count
) VALUES
(
    'prod-1', 
    'Neon Genesis Evangelion - Ultimate EVA-01 Concept by Josh Nizzi', 
    'eva-01-ultimate-concept-josh-nizzi', 
    'cat-1', 'anime-1', 'char-1', 'mfr-1', 
    'Non-Scale (Art Statue)', '67.5cm (W) x 66cm (D) x 76.8cm (H)', '76.8 cm', '24.6 kg', 
    'Polystone, PU y Fibra de Vidrio con iluminación LED', 3, 1599.00, 1850.00, 
    true, true, true, 
    ARRAY['https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1608889175123-8ec330b86f84?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=1000&auto=format&fit=crop&q=80'], 
    'Diseñada por el legendario artista conceptual Josh Nizzi, esta obra maestra captura al EVA-01 en un estado hiper-realista, cubierto de armadura táctica metálica y detalles cibernéticos orgánicos. Cuenta con sistemas de iluminación LED en la cabeza y el núcleo S2, con una base detallada de la ciudad post-apocalíptica de Tokio-3 en ruinas.', 
    ARRAY['Diseño conceptual hiper-realista por el artista Josh Nizzi.', 'Sistemas de iluminación LED incorporados en ojos, hombros y núcleo S2.', 'Base diorama súper detallada de Tokio-3 destruido por Ángeles.', 'Placa metálica grabada con el número de serie único y firma impresa.', 'Certificado de autenticidad emitido por Prime 1 Studio.'], 
    4.90, 14
),
(
    'prod-2', 
    'Goku Super Saiyan 4 - Legacy Masterpiece Deluxe Edition', 
    'goku-ssj4-legacy-masterpiece-deluxe', 
    'cat-1', 'anime-2', 'char-2', 'mfr-1', 
    '1/3', '45.2cm (W) x 48.1cm (D) x 82.5cm (H)', '82.5 cm', '18.2 kg', 
    'Polystone translúcido de alta densidad para efectos de energía', 5, 1299.00, 1299.00, 
    false, true, true, 
    ARRAY['https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1000&auto=format&fit=crop&q=80'], 
    'La estatua definitiva a escala 1/3 de Goku en su icónica transformación de Super Saiyan 4 de Dragon Ball GT. Con un modelado anatómico impecable que recrea el pelaje rojizo con sombreado de alta fidelidad, cabello salvaje esculpido mechón por mechón, y efectos de aura de Ki translúcidos con luces LED de parpadeo dinámico.', 
    ARRAY['Efectos de Ki translúcidos con retroiluminación LED rítmica.', 'Retrato intercambiable alternativo con expresión de combate.', 'Pintura texturizada que emula pelaje natural e iluminación ambiental dorada.', 'Base esculpida con rocas de Planeta Tsufru destruyéndose.', 'Edición exclusiva limitada a 500 unidades en todo el mundo.'], 
    5.00, 22
),
(
    'prod-3', 
    'Kyojuro Rengoku - Flame Breathing Esoteric Ninth Form: Rengoku', 
    'kyojuro-rengoku-flame-breathing-ninth-form', 
    'cat-1', 'anime-4', 'char-4', 'mfr-2', 
    '1/4', '52cm (W) x 46cm (D) x 72cm (H)', '72 cm', '15.4 kg', 
    'Polystone & resina ABS especial para fuego translúcido', 2, 949.00, 1099.00, 
    true, false, true, 
    ARRAY['https://images.unsplash.com/photo-1563089145-599997674d42?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1000&auto=format&fit=crop&q=80'], 
    'Representando el clímax de la batalla en el Tren Infinito, esta asombrosa estatua de Tsume Art captura a Kyojuro Rengoku en el momento exacto de lanzar la Novena Postura de la Respiración de la Flama. El dragón de fuego translúcido rodea por completo el cuerpo de Rengoku en un torbellino de luces cálidas y dinamismo puro.', 
    ARRAY['Representación ultra-dinámica de la Novena Postura: Rengoku.', 'Efectos de llamas translúcidas con gradación de color pintada a mano.', 'Base esculpida con el riel metálico doblado y carbón del Tren Infinito.', 'Pintura termocromática sensible que intensifica el brillo bajo focos de luz cálida.', 'Placa con firma de autorización de los creadores del anime.'], 
    4.80, 9
),
(
    'prod-4', 
    'Roronoa Zoro - Ashura Ichibugin: Three-Sword Style Demon Slash', 
    'roronoa-zoro-ashura-three-sword-demon-slash', 
    'cat-1', 'anime-3', 'char-3', 'mfr-2', 
    '1/4', '48cm (W) x 42cm (D) x 62cm (H)', '62 cm', '12.8 kg', 
    'Resina PU de alta resistencia con espadas de metal real', 4, 1150.00, 1150.00, 
    false, true, true, 
    ARRAY['https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80'], 
    'Captura el místico y letal estilo Ashura de Roronoa Zoro. La estatua presenta al espadachín de los Sombreros de Paja rodeado de un aura demoníaca morada oscura con seis brazos y tres cabezas espectrales superpuestas en resina translúcida de tono místico. Sus tres katanas principales (Wado Ichimonji, Sandai Kitetsu y Shusui) están fundidas en metal real.', 
    ARRAY['Tres katanas con hojas fabricadas en acero real templado sin filo.', 'Efectos espectrales de Ashura moldeados en resina violeta neón.', 'Doble retrato intercambiable: bandana puesta con katana en boca y bandana en el brazo.', 'Diorama detallado con ruinas de piedra de Onigashima.'], 
    4.90, 18
),
(
    'prod-5', 
    'Guts (The Black Swordsman) - Rage of Berserker Armor', 
    'guts-rage-of-berserker-armor-statue', 
    'cat-1', 'anime-5', 'char-5', 'mfr-1', 
    '1/4', '58cm (W) x 56cm (D) x 74cm (H)', '74 cm', '21.0 kg', 
    'Polystone ultra denso, texturizado para simular metal oxidado', 1, 1450.00, 1600.00, 
    true, false, true, 
    ARRAY['https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1502239608882-93b729c6af43?w=1000&auto=format&fit=crop&q=80'], 
    'Una representación brutalmente cruda de Guts consumido por la Armadura de Berserker en el acantilado maldito. El Caballero Negro blande la colosal espada Dragon Slayer salpicada con sangre en relieve brillante. El set incluye luces LED de color rojo sangre que brillan a través de los ojos del casco de la armadura en modo posesión salvaje.', 
    ARRAY['Casco de Berserker con luces LED de brillo carmesí en los ojos.', 'Texturizado manual de metal martillado y capas de capa de tela desgastada real.', 'Dragon Slayer de 55cm esculpida con fluidos de sangre acrílica hiper-realista.', 'Diorama de acantilado rocoso plagado de espectros de la Mano de Dios.'], 
    5.00, 31
),
(
    'prod-6', 
    'Gojo Satoru - Unlimited Void (Domain Expansion) 1/7 Scale', 
    'gojo-satoru-unlimited-void-scale-figure', 
    'cat-2', 'anime-6', 'char-6', 'mfr-3', 
    '1/7', '28cm (W) x 25cm (D) x 36cm (H)', '36 cm', '3.1 kg', 
    'PVC & ABS de alta calidad con acabados metálicos y mate', 12, 349.00, 349.00, 
    false, true, false, 
    ARRAY['https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1561715276-a2d087060f1d?w=1000&auto=format&fit=crop&q=80'], 
    'El Hechicero más fuerte, Gojo Satoru, ejecutando su legendaria Expansión de Dominio: "Vacío Infinito". Su pose relajada pero dominante se complementa con un vendaje de ojos removible que revela el deslumbrante diseño tridimensional de sus "Seis Ojos" (Rikugan) pintados con laca cristalina brillante.', 
    ARRAY['Retrato dual: Cabeza alternativa con venda clásica y cabello hacia abajo con ojos visibles.', 'Efectos de distorsión espacial de energía maldita morada y azul translúcida.', 'Base espejada de resina oscura que emula el infinito del dominio cósmico.', 'Pintura especial reflectante ultravioleta que brilla bajo luz negra.'], 
    4.70, 45
),
(
    'prod-7', 
    'Uchiha Itachi - Susano''o Awakening & Crow Illusion Masterpiece', 
    'uchiha-itachi-susanoo-awakening', 
    'cat-1', 'anime-7', 'char-7', 'mfr-2', 
    '1/4', '45cm (W) x 40cm (D) x 65cm (H)', '65 cm', '14.2 kg', 
    'Polystone de alta fidelidad, con resina roja translúcida premium', 2, 1050.00, 1199.00, 
    true, false, true, 
    ARRAY['https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1000&auto=format&fit=crop&q=80'], 
    'La estatua definitiva del legendario ninja renegado Uchiha Itachi. Muestra a Itachi en una mirada melancólica mientras invoca la caja torácica y el brazo esquelético dorado/rojo translúcido de su guerrero espiritual Susano''o. A su alrededor, una bandada de cuervos esculpidos individualmente se desintegra en ilusiones de Genjutsu.', 
    ARRAY['Estructura de Susano''o translúcida con relieves internos de luz LED dorada.', 'Cuervos montados con soportes de alambre invisible para dar efecto de suspensión aérea.', 'Manto de Akatsuki modelado en pleno vuelo con sombreado degradado.', 'Base diorama con el símbolo Uchiha agrietado bajo llamas de Amaterasu.'], 
    4.90, 16
),
(
    'prod-8', 
    'Levi Ackerman - Fortitude Edition: Beast Titan Decimation', 
    'levi-ackerman-fortitude-beast-titan', 
    'cat-2', 'anime-8', 'char-8', 'mfr-4', 
    '1/6', '32cm (W) x 28cm (D) x 45cm (H)', '45 cm', '4.8 kg', 
    'PVC robusto y resina PU inyectada para efectos dinámicos', 8, 399.00, 399.00, 
    false, true, false, 
    ARRAY['https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1000&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=1000&auto=format&fit=crop&q=80'], 
    'Kotobukiya presenta en su línea de alta gama la estatua del Capitán Levi Ackerman en su ataque más devastador contra el Titán Bestia. Esculpido suspendido en el aire con cuchillas dobles cubiertas de sangre y cables de su Equipo de Maniobra Tridimensional retorciéndose con un dinamismo de 360 grados.', 
    ARRAY['Efectos de humo y ráfagas de aire moldeadas en resina mate translúcida.', 'Capa de la Legión de Reconocimiento removible con capucha ondulante.', 'Base especial modelada como la mano gigante del Titán Bestia siendo rebanada.', 'Pintura con sombreado de anime cel-shaded hiper detallado.'], 
    4.90, 37
)
ON CONFLICT (id) DO UPDATE SET 
    name = EXCLUDED.name, slug = EXCLUDED.slug, category_id = EXCLUDED.category_id, 
    anime_id = EXCLUDED.anime_id, character_id = EXCLUDED.character_id, 
    manufacturer_id = EXCLUDED.manufacturer_id, scale = EXCLUDED.scale, 
    dimensions = EXCLUDED.dimensions, height = EXCLUDED.height, weight = EXCLUDED.weight, 
    material = EXCLUDED.material, stock = EXCLUDED.stock, price = EXCLUDED.price, 
    previous_price = EXCLUDED.previous_price, is_offer = EXCLUDED.is_offer, 
    is_new = EXCLUDED.is_new, is_exclusive = EXCLUDED.is_exclusive, images = EXCLUDED.images, 
    description = EXCLUDED.description, features = EXCLUDED.features, rating = EXCLUDED.rating, 
    review_count = EXCLUDED.review_count;

-- 6. SEED: MANGAS EXCLUSIVOS
INSERT INTO public.mangas (
    id, title, author, volumes_count, synopsis, price, cover_image, publisher, is_new, is_offer, stock, anime_id
) VALUES
(
    'manga-1', 
    'Berserk Deluxe Edition - Vol. 1 (Hardcover)', 
    'Kentaro Miura', 1, 
    'La obra maestra de fantasía oscura definitiva en su edición de lujo definitiva. Encuadernado en tapa dura de piel sintética negra gofrada con el Sello del Sacrificio. Contiene los tomos 1, 2 y 3 originales de la serie en tamaño de página gigante para apreciar el arte hiper detallado de Kentaro Miura.', 
    49.99, 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80', 
    'Dark Horse Manga', true, false, 25, 'anime-5'
),
(
    'manga-2', 
    'Chainsaw Man Box Set - Part 1 (Vols. 1-11)', 
    'Tatsuki Fujimoto', 11, 
    'La colección completa de la primera parte del manga fenómeno mundial Chainsaw Man de Tatsuki Fujimoto. Empacado en una caja rígida premium de colección ilustrada en todas sus caras, que además incluye un poster holográfico exclusivo de doble cara.', 
    99.99, 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80', 
    'Viz Media', false, true, 14, 'anime-6'
),
(
    'manga-3', 
    'Vagabond VizBig Edition - Vol. 1', 
    'Takehiko Inoue', 1, 
    'La legendaria epopeya histórica sobre la vida del samurái Miyamoto Musashi, dibujada con pinceladas magistrales por Takehiko Inoue. Esta edición de lujo de tamaño extendido combina tres tomos originales, incluye páginas a todo color inéditas y papel de alto gramaje para preservación de galería.', 
    29.99, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80', 
    'Viz Media', true, false, 18, NULL
)
ON CONFLICT (id) DO UPDATE SET 
    title = EXCLUDED.title, author = EXCLUDED.author, volumes_count = EXCLUDED.volumes_count, 
    synopsis = EXCLUDED.synopsis, price = EXCLUDED.price, cover_image = EXCLUDED.cover_image, 
    publisher = EXCLUDED.publisher, is_new = EXCLUDED.is_new, is_offer = EXCLUDED.is_offer, 
    stock = EXCLUDED.stock, anime_id = EXCLUDED.anime_id;

-- 7. SEED: POSTERS DE COLECCIÓN
INSERT INTO public.posters (
    id, title, dimensions, paper_type, price, image, is_exclusive, is_new, stock, anime_id
) VALUES
(
    'poster-1', 
    'Neo-Tokyo Cyberpunk Akira Holographic Litography', 
    '61cm x 91.5cm (Standard Maxi)', 
    'Lámina de Aluminio Holográfica de 350g, Acabado Arcoíris', 45.00, 
    'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80', 
    true, true, 50, NULL
),
(
    'poster-2', 
    'Ghost in the Shell - Minimalist Tech Screenprint', 
    '50cm x 70cm', 
    'Papel de Algodón de Bellas Artes de 300g, Numerado a mano', 60.00, 
    'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop&q=80', 
    true, false, 15, NULL
),
(
    'poster-3', 
    'Neon Genesis Evangelion - Unit-01 Awakening Lithograph', 
    '61cm x 91.5cm', 
    'Papel Estucado Premium con Tinta de Brillo UV Selectivo', 35.00, 
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80', 
    false, true, 40, 'anime-1'
)
ON CONFLICT (id) DO UPDATE SET 
    title = EXCLUDED.title, dimensions = EXCLUDED.dimensions, paper_type = EXCLUDED.paper_type, 
    price = EXCLUDED.price, image = EXCLUDED.image, is_exclusive = EXCLUDED.is_exclusive, 
    is_new = EXCLUDED.is_new, stock = EXCLUDED.stock, anime_id = EXCLUDED.anime_id;

-- 8. SEED: CUPONES DE DESCUENTO
INSERT INTO public.coupons (code, discount_type, value, min_spend, is_active) VALUES
('OTAKU15', 'percentage', 15.00, NULL, true),
('SHOGUN10', 'fixed', 10.00, 100.00, true),
('KAISEN20', 'percentage', 20.00, 250.00, true),
('PREMIUMVIP', 'percentage', 25.00, 500.00, true)
ON CONFLICT (code) DO UPDATE SET discount_type = EXCLUDED.discount_type, value = EXCLUDED.value, min_spend = EXCLUDED.min_spend, is_active = EXCLUDED.is_active;
`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:px-8 space-y-8" id="admin-dashboard-container">
      
      {/* Header and top tab selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-electric-blue font-mono font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-electric-blue" />
            Consola Backoffice de Seguridad
          </span>
          <h2 className="font-serif text-2xl md:text-3.5xl font-black text-white tracking-widest">
            AKIIBA <span className="text-gold-400 italic">ADMIN PANEL</span>
          </h2>
        </div>

        {/* Action Tabs selectors */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setAdminTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-1.5 ${
              adminTab === 'dashboard' ? 'bg-electric-blue/10 border border-electric-blue/30 text-electric-blue' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Métricas
          </button>
          
          <button
            onClick={() => setAdminTab('products')}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-1.5 ${
              adminTab === 'products' ? 'bg-electric-blue/10 border border-electric-blue/30 text-electric-blue' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> CRUD Productos
          </button>

          <button
            onClick={() => setAdminTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-1.5 ${
              adminTab === 'orders' ? 'bg-electric-blue/10 border border-electric-blue/30 text-electric-blue' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Pedidos ({allOrders.length})
          </button>

          <button
            onClick={() => setAdminTab('coupons')}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-1.5 ${
              adminTab === 'coupons' ? 'bg-electric-blue/10 border border-electric-blue/30 text-electric-blue' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" /> Cupones
          </button>

          <button
            onClick={() => setAdminTab('sql')}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-1.5 ${
              adminTab === 'sql' ? 'bg-amber-500/10 border border-amber-500/30 text-gold-400' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" /> Supabase SQL
          </button>

          <button
            onClick={() => setAdminTab('supabase')}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-widest font-display font-bold transition flex items-center gap-1.5 ${
              adminTab === 'supabase' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" /> Conexión Supabase
          </button>
        </div>
      </div>

      {/* 1. TAB: METRICS DASHBOARD */}
      {adminTab === 'dashboard' && (
        <div className="space-y-8">
          
          {/* Quick Metrics grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 uppercase font-mono">Volumen de Ventas</span>
                <TrendingUp className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-xl md:text-2xl font-mono font-bold text-white">${totalRevenue.toLocaleString()} USD</p>
              <span className="text-[9px] text-gray-400 block">Suma de pedidos activos</span>
            </div>

            <div className="p-5 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 uppercase font-mono">Pedidos por Atender</span>
                <ShoppingBag className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-xl md:text-2xl font-mono font-bold text-white">{pendingOrdersCount}</p>
              <span className="text-[9px] text-gray-400 block">En espera de despacho</span>
            </div>

            <div className="p-5 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 uppercase font-mono">Piezas en Catálogo</span>
                <Database className="w-4 h-4 text-[#00e5ff]" />
              </div>
              <p className="text-xl md:text-2xl font-mono font-bold text-white">{allProducts.length}</p>
              <span className="text-[9px] text-gray-400 block">Estatura de museo y figuras</span>
            </div>

            <div className="p-5 bg-[#0f0f0f] border border-white/5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 uppercase font-mono">Agotadas sin Stock</span>
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-xl md:text-2xl font-mono font-bold text-white">{outOfStockCount}</p>
              <span className="text-[9px] text-red-400 block">Requieren reordenar</span>
            </div>
          </div>

          {/* Interactive CSS-based Analytical Sales Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sales performance chart (2 cols) */}
            <div className="lg:col-span-2 bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">Historial de Flujo Comercial</h3>
                  <p className="text-[10px] text-gray-500">Volumen diario de transacciones (Simulaciones vs Reales)</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-green-950/40 border border-green-500/20 text-green-400 text-[10px] font-mono">✓ Conexión Segura</span>
              </div>

              {/* Chart columns display */}
              <div className="h-64 flex items-end justify-between pt-6 font-mono text-[10px] text-gray-500">
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-white/5 rounded-t-lg h-32 group-hover:bg-electric-blue/20 transition-all" />
                  <span>Lun</span>
                </div>
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-white/5 rounded-t-lg h-24 group-hover:bg-electric-blue/20 transition-all" />
                  <span>Mar</span>
                </div>
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-white/5 rounded-t-lg h-44 group-hover:bg-electric-blue/20 transition-all" />
                  <span>Mie</span>
                </div>
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-white/5 rounded-t-lg h-36 group-hover:bg-electric-blue/20 transition-all" />
                  <span>Jue</span>
                </div>
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-white/5 rounded-t-lg h-40 group-hover:bg-electric-blue/20 transition-all" />
                  <span>Vie</span>
                </div>
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-gradient-to-t from-electric-blue to-gold-400 rounded-t-lg h-52 group-hover:scale-105 transition-all" />
                  <span className="text-gold-400 font-bold">Sáb</span>
                </div>
                <div className="flex flex-col items-center gap-2 w-12 group cursor-pointer">
                  <div className="w-full bg-gradient-to-t from-electric-blue to-gold-400 rounded-t-lg h-60 group-hover:scale-105 transition-all" />
                  <span className="text-gold-400 font-bold">Hoy</span>
                </div>
              </div>
            </div>

            {/* Quick admin actions & helper logs (1 col) */}
            <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4">
              <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">Bitácora de Eventos</h3>
              
              <div className="space-y-3 font-mono text-[10px] text-gray-400">
                <div className="p-2.5 rounded bg-white/[0.02] border-l border-gold-500 flex flex-col">
                  <span className="text-gold-400 font-bold">AUTENTICACIÓN EXITOSA</span>
                  <span>Admin Valentino cargó credenciales.</span>
                </div>
                
                <div className="p-2.5 rounded bg-white/[0.02] border-l border-electric-blue flex flex-col">
                  <span className="text-electric-blue font-bold">ESQUEMA DE SUPABASE LISTO</span>
                  <span>Copia de código DDL generada sin fallas.</span>
                </div>

                <div className="p-2.5 rounded bg-white/[0.02] border-l border-green-500 flex flex-col">
                  <span className="text-green-400 font-bold">DESPACHO INTEGRADO</span>
                  <span>Soporte para envíos blindados activos.</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 2. TAB: CRUD PRODUCTS MANAGER */}
      {adminTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-white tracking-widest uppercase">Inventario de Coleccionables</h3>
            <button
              onClick={() => {
                setEditProduct(null);
                setShowAddForm(!showAddForm);
              }}
              className="px-4 py-2 bg-electric-blue hover:bg-electric-blue/80 text-black font-display text-xs uppercase tracking-widest font-black rounded flex items-center gap-1.5 transition"
              id="admin-trigger-add-form"
            >
              <Plus className="w-4 h-4" /> 
              {showAddForm ? 'Cerrar Formulario' : 'Agregar Coleccionable'}
            </button>
          </div>

          {/* Form wrapper */}
          {showAddForm && (
            <form onSubmit={handleCreateProduct} className="p-6 bg-[#0f0f0f] border border-white/5 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 font-sans text-xs">
              <div className="md:col-span-3 pb-2 border-b border-white/5">
                <h4 className="font-display font-bold text-sm text-gold-400 uppercase">
                  {editProduct ? 'Editar Obra de Colección' : 'Registrar Nuevo Coleccionable'}
                </h4>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Nombre de la Pieza *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                  placeholder="Ej. Goku Ultimate Form"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Precio ($ USD) *</label>
                <input
                  type="number"
                  required
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Precio Anterior (Opcional)</label>
                <input
                  type="number"
                  value={pPrevPrice || ''}
                  onChange={(e) => setPPrevPrice(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                  placeholder="Ej. 1399"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Categoría Principal</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                >
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Anime</label>
                <select
                  value={pAnime}
                  onChange={(e) => setPAnime(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                >
                  {animes.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Fabricante</label>
                <select
                  value={pManufacturer}
                  onChange={(e) => setPManufacturer(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                >
                  {manufacturers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Escala</label>
                <input
                  type="text"
                  value={pScale}
                  onChange={(e) => setPScale(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Altura</label>
                <input
                  type="text"
                  value={pHeight}
                  onChange={(e) => setPHeight(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Unidades en Stock *</label>
                <input
                  type="number"
                  required
                  value={pStock}
                  onChange={(e) => setPStock(Number(e.target.value))}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-gray-400 block uppercase font-mono">URL de Imagen de Exhibición</label>
                <input
                  type="text"
                  value={pImage}
                  onChange={(e) => setPImage(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block uppercase font-mono">Peso Neto</label>
                <input
                  type="text"
                  value={pWeight}
                  onChange={(e) => setPWeight(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="space-y-1 md:col-span-3">
                <label className="text-gray-400 block uppercase font-mono">Descripción para Coleccionistas *</label>
                <textarea
                  required
                  rows={2}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded px-2.5 py-2 text-white"
                />
              </div>

              <div className="md:col-span-3 pt-2 text-right">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gold-500 hover:bg-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded"
                >
                  {editProduct ? 'Guardar Cambios' : 'Registrar en Base de Datos'}
                </button>
              </div>
            </form>
          )}

          {/* Catalog CRUD List */}
          <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="bg-black/60 text-gold-400 uppercase tracking-wider border-b border-white/5">
                    <th className="p-4">Pieza / Detalle</th>
                    <th className="p-4">Origen Anime</th>
                    <th className="p-4">Escala</th>
                    <th className="p-4 text-center">Stock</th>
                    <th className="p-4">Precio</th>
                    <th className="p-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {allProducts.map((prod) => {
                    const ani = animes.find(a => a.id === prod.animeId)?.name || 'Desconocido';
                    return (
                      <tr key={prod.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="p-4 flex items-center gap-3">
                          <img src={prod.images[0]} alt={prod.name} className="w-10 h-10 rounded object-cover border border-white/10" referrerPolicy="no-referrer" />
                          <div className="min-w-0">
                            <span className="text-white font-bold block truncate max-w-[250px]">{prod.name}</span>
                            <span className="text-[10px] text-gray-500 block">ID: {prod.id}</span>
                          </div>
                        </td>
                        <td className="p-4 text-white font-medium">{ani}</td>
                        <td className="p-4 text-gray-300">{prod.scale || 'N/A'}</td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            prod.stock > 3 ? 'bg-green-950/40 text-green-400 border border-green-500/10' :
                            prod.stock > 0 ? 'bg-amber-950/40 text-amber-400 border border-amber-500/10' :
                            'bg-red-950/40 text-red-400 border border-red-500/10'
                          }`}>
                            {prod.stock} disp.
                          </span>
                        </td>
                        <td className="p-4 text-white font-bold">${prod.price}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEditTrigger(prod)}
                              className="p-1.5 text-gray-400 hover:text-electric-blue transition"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1.5 text-gray-400 hover:text-red-500 transition"
                              title="Dar de baja"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB: ORDERS MANAGER */}
      {adminTab === 'orders' && (
        <div className="space-y-6">
          <h3 className="font-serif text-lg font-bold text-white tracking-widest uppercase">Seguimiento de Pedidos Registrados</h3>

          {allOrders.length === 0 ? (
            <div className="p-10 bg-[#0f0f0f] border border-white/5 rounded-2xl text-center text-gray-500">
              No se han registrado transacciones en esta sesión todavía.
            </div>
          ) : (
            <div className="space-y-4">
              {allOrders.map((order) => (
                <div key={order.id} className="p-5 bg-[#0f0f0f] border border-white/5 rounded-xl space-y-4 font-mono text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-3">
                    <div>
                      <span className="text-gray-500 mr-2 uppercase">Id Pedido</span>
                      <span className="text-gold-400 font-bold">{order.id}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 mr-2 uppercase">Destinatario</span>
                      <span className="text-white">{order.customerName} ({order.email})</span>
                    </div>
                    <div>
                      <span className="text-gray-500 mr-2 uppercase">Monto Total</span>
                      <span className="text-white font-bold">${order.total} USD</span>
                    </div>
                  </div>

                  {/* Shipment status flow controller */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-gray-500 block uppercase mb-1">Ruta de Despacho Blindado</span>
                      <p className="text-white font-medium">{order.shippingAddress}, {order.city} (CP {order.postalCode})</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 uppercase mr-1">Cambiar Estado</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as any)}
                        className="bg-[#151515] border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none"
                      >
                        <option value="pending">Pendiente / Borrador</option>
                        <option value="processing">Preparando Embalaje</option>
                        <option value="shipped">En Tránsito Blindado</option>
                        <option value="delivered">Entregado Real</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="p-3 bg-black/40 rounded-lg">
                    <span className="text-gray-500 block uppercase mb-2">Desglose de Obras Solicitadas</span>
                    <div className="space-y-1">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-gray-300">
                          <span>• {item.name} (x{item.quantity})</span>
                          <span>${item.price * item.quantity} USD</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. TAB: COUPONS & PROMOTIONS MANAGER */}
      {adminTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Coupon creation form (5 cols) */}
          <div className="lg:col-span-5 bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4 h-fit">
            <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">Habilitar Nuevo Código Promocional</h3>
            
            <form onSubmit={handleCreateCoupon} className="space-y-3 font-sans text-xs">
              <div className="space-y-1">
                <label className="text-gray-400 uppercase font-mono block">Código de Cupón *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. BERSERK30"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="w-full bg-[#151515] border border-white/10 rounded p-2.5 text-white uppercase font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 uppercase font-mono block">Tipo de Beneficio</label>
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as any)}
                  className="w-full bg-[#151515] border border-white/10 rounded p-2.5 text-white"
                >
                  <option value="percentage">Porcentual (%)</option>
                  <option value="fixed">Monto Fijo ($ USD)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 uppercase font-mono block">Valor del Descuento *</label>
                <input
                  type="number"
                  required
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(Number(e.target.value))}
                  className="w-full bg-[#151515] border border-white/10 rounded p-2.5 text-white font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-electric-blue hover:bg-electric-blue/80 text-black font-display text-[10px] uppercase tracking-widest font-black rounded"
              >
                Inyectar Código en Servidor
              </button>
            </form>
          </div>

          {/* Active list (7 cols) */}
          <div className="lg:col-span-7 bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">Códigos en Servidores de Sesión</h3>
            
            <div className="space-y-3">
              {allCoupons.map((cp) => (
                <div key={cp.code} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between font-mono text-xs">
                  <div>
                    <span className="text-white font-bold text-sm block">{cp.code}</span>
                    <span className="text-gray-500 text-[10px]">
                      Tipo: {cp.discountType === 'percentage' ? `${cp.value}% Descuento` : `$${cp.value} USD Fijo`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                      cp.isActive ? 'bg-green-950/40 text-green-400 border border-green-500/20' : 'bg-red-950/40 text-red-400 border border-red-500/20'
                    }`}>
                      {cp.isActive ? 'Activo' : 'Inactivo'}
                    </span>
                    <button
                      onClick={() => handleToggleCoupon(cp.code)}
                      className="text-[10px] uppercase tracking-widest text-[#00e5ff] hover:underline"
                    >
                      {cp.isActive ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Newsletter Subscribers quick tracker */}
            <div className="pt-6 border-t border-white/5 space-y-3">
              <h4 className="font-serif text-xs font-bold text-white uppercase tracking-widest">Suscritos al Noticiario de Exposición ({allSubscribers.length})</h4>
              <div className="max-h-32 overflow-y-auto pr-1 space-y-1">
                {allSubscribers.map((sub) => (
                  <div key={sub.id} className="p-2 bg-black/40 rounded flex justify-between font-mono text-[10px]">
                    <span className="text-gray-300">{sub.email}</span>
                    <span className="text-gray-600">{new Date(sub.subscribedAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. TAB: SUPABASE SQL GENERATOR CODE BOX */}
      {adminTab === 'sql' && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1 text-xs">
              <span className="text-gold-400 font-bold uppercase block">Código DDL de Supabase Listo para Producción</span>
              <p className="text-gray-400 font-light">Este script SQL incluye la creación de las tablas, relaciones UUID, triggers automáticos para profiles, políticas RLS y seeds para que puedas copiar y ejecutar directamente en el editor SQL de Supabase.</p>
            </div>
            <button
              onClick={handleCopySql}
              className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded shadow"
              id="copy-sql-btn"
            >
              {copiedSql ? '✓ ¡Copiado!' : 'Copiar SQL Completo'}
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/80 font-mono text-xs max-h-[450px] overflow-y-auto p-4">
            <pre id="supabase-sql-code" className="text-gray-300 leading-relaxed overflow-x-auto whitespace-pre">
              {generatedSqlCode}
            </pre>
          </div>
        </div>
      )}

      {/* 6. TAB: SUPABASE LIVE SYNC CONNECTION BOARD */}
      {adminTab === 'supabase' && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-6">
            <div className="flex items-start gap-4 pb-4 border-b border-white/5">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Link2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-black text-white tracking-wider uppercase">Enlace de Base de Datos Supabase</h3>
                <p className="text-xs text-gray-400 font-light">
                  Conecta tu base de datos Supabase en tiempo real. Al sincronizar el proyecto, cualquier cambio, alta o modificación que realices en el panel de Supabase o en la tienda se reflejará al instante.
                </p>
              </div>
            </div>

            <form onSubmit={handleTestAndSaveSupabase} className="space-y-4 font-sans text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-gray-400 uppercase font-mono tracking-wider block">Supabase Project URL</label>
                  <input
                    type="url"
                    value={dbUrl}
                    onChange={(e) => setDbUrl(e.target.value)}
                    placeholder="https://your-project.supabase.co"
                    className="w-full bg-[#151515] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-mono"
                    required
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-gray-400 uppercase font-mono tracking-wider block">Supabase Anon Key</label>
                  <input
                    type="password"
                    value={dbAnonKey}
                    onChange={(e) => setDbAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full bg-[#151515] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition font-mono"
                    required
                  />
                </div>
              </div>

              {dbTestMessage.text && (
                <div className={`p-4 rounded-xl text-xs border ${
                  dbTestMessage.type === 'success' 
                    ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                    : dbTestMessage.type === 'error'
                    ? 'bg-red-500/5 border-red-500/20 text-red-400'
                    : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                }`}>
                  {dbTestMessage.text}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isDbTesting}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 text-black font-display font-black uppercase tracking-widest rounded-xl transition shadow flex items-center gap-2"
                >
                  {isDbTesting ? (
                    <>
                      <RefreshIcon className="w-3.5 h-3.5 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      Probar y Guardar Conexión
                    </>
                  )}
                </button>

                {getSupabaseClient() && (
                  <button
                    type="button"
                    onClick={handleDisconnectSupabase}
                    className="px-5 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-display font-black uppercase tracking-widest rounded-xl transition"
                  >
                    Desconectar Base de Datos
                  </button>
                )}

                {onReloadData && getSupabaseClient() && (
                  <button
                    type="button"
                    onClick={() => {
                      onReloadData();
                      setDbTestMessage({ type: 'success', text: '¡Datos recargados y sincronizados exitosamente con Supabase!' });
                    }}
                    className="px-5 py-3 bg-white/5 hover:bg-white/10 text-white font-display font-black uppercase tracking-widest rounded-xl transition border border-white/5 flex items-center gap-1.5"
                  >
                    <RefreshIcon className="w-3.5 h-3.5" />
                    Forzar Recarga Completa
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 space-y-4">
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-emerald-400" /> ¿Cómo conectar tu base de datos Supabase?
            </h4>
            <div className="space-y-3 font-sans text-xs text-gray-400 font-light leading-relaxed">
              <p>
                1. Dirígete a tu panel de <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">Supabase</a> y crea un nuevo proyecto de base de datos.
              </p>
              <p>
                2. Copia el script SQL completo que se encuentra en la pestaña de al lado (<span className="text-amber-400 font-mono">Supabase SQL</span>) de esta consola.
              </p>
              <p>
                3. Ve a la sección **SQL Editor** en Supabase, pega el script entero y presiona el botón **Run** para inicializar todas las tablas, relaciones y datos iniciales en tu proyecto de Supabase.
              </p>
              <p>
                4. Obtén tus credenciales desde la sección **Settings** &gt; **API** en Supabase:
                <br />
                - Copia el valor de **Project URL** y colócalo en el primer campo de arriba.
                - Copia el valor de **anon public Key** y colócalo en el segundo campo de arriba.
              </p>
              <p>
                5. Haz clic en **Probar y Guardar Conexión**. El sistema verificará la presencia de las tablas correspondientes y activará automáticamente la persistencia en la nube en tiempo real.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
