/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, Manga, Poster, Coupon } from './types';

// Connection settings holders
let supabaseInstance: SupabaseClient | null = null;

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/**
 * Gets the current Supabase configuration from environment variables or localStorage.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  // 1. Try environment variables
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }

  // 2. Try localStorage
  const localUrl = localStorage.getItem('akiiba_supabase_url');
  const localKey = localStorage.getItem('akiiba_supabase_anon_key');

  if (localUrl && localKey) {
    return { url: localUrl, anonKey: localKey };
  }

  return null;
}

/**
 * Saves connection settings to localStorage.
 */
export function saveSupabaseConfig(url: string, anonKey: string): void {
  localStorage.setItem('akiiba_supabase_url', url.trim());
  localStorage.setItem('akiiba_supabase_anon_key', anonKey.trim());
  supabaseInstance = null; // force re-initialization
}

/**
 * Clears connection settings.
 */
export function clearSupabaseConfig(): void {
  localStorage.removeItem('akiiba_supabase_url');
  localStorage.removeItem('akiiba_supabase_anon_key');
  supabaseInstance = null;
}

/**
 * Initializes and returns the Supabase client instance.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseInstance) return supabaseInstance;

  const config = getSupabaseConfig();
  if (!config || !config.url || !config.anonKey) return null;

  try {
    supabaseInstance = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    });
    return supabaseInstance;
  } catch (error) {
    console.error('Error initializing Supabase client:', error);
    return null;
  }
}

/**
 * Tests connection to Supabase.
 */
export async function testSupabaseConnection(url: string, anonKey: string): Promise<boolean> {
  try {
    const tempClient = createClient(url, anonKey);
    const { error } = await tempClient.from('products').select('id').limit(1);
    if (error && error.code !== 'PGRST116') { // PGRST116 means empty result, which is fine
      console.warn('Connection test returned error:', error);
      // If table products doesn't exist yet, we still count connection as success if error isn't 401/403
      if (error.message && (error.message.includes('API key') || error.message.includes('Invalid API key') || error.message.includes('Failed to fetch'))) {
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error('Test connection exception:', err);
    return false;
  }
}

// ==========================================
// MAPPERS: DATABASE TO TYPE & VICE-VERSA
// ==========================================

export function mapProductFromDb(db: any): Product {
  return {
    id: db.id,
    name: db.name,
    slug: db.slug,
    categoryId: db.category_id || '',
    animeId: db.anime_id || '',
    characterId: db.character_id || '',
    manufacturerId: db.manufacturer_id || '',
    scale: db.scale || '',
    dimensions: db.dimensions || '',
    height: db.height || '',
    weight: db.weight || '',
    material: db.material || '',
    stock: Number(db.stock ?? 0),
    price: Number(db.price ?? 0),
    previousPrice: db.previous_price ? Number(db.previous_price) : undefined,
    isOffer: !!db.is_offer,
    isNew: !!db.is_new,
    isExclusive: !!db.is_exclusive,
    images: Array.isArray(db.images) ? db.images : [],
    description: db.description || '',
    features: Array.isArray(db.features) ? db.features : [],
    rating: Number(db.rating ?? 0),
    reviewCount: Number(db.review_count ?? 0)
  };
}

export function mapProductToDb(p: Product): any {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    category_id: p.categoryId || null,
    anime_id: p.animeId || null,
    character_id: p.characterId || null,
    manufacturer_id: p.manufacturerId || null,
    scale: p.scale || null,
    dimensions: p.dimensions || null,
    height: p.height || null,
    weight: p.weight || null,
    material: p.material || null,
    stock: p.stock,
    price: p.price,
    previous_price: p.previousPrice || null,
    is_offer: p.isOffer,
    is_new: p.isNew,
    is_exclusive: p.isExclusive,
    images: p.images,
    description: p.description,
    features: p.features,
    rating: p.rating,
    review_count: p.reviewCount
  };
}

export function mapMangaFromDb(db: any): Manga {
  return {
    id: db.id,
    title: db.title,
    author: db.author,
    volumesCount: Number(db.volumes_count ?? 1),
    synopsis: db.synopsis || '',
    price: Number(db.price ?? 0),
    coverImage: db.cover_image || '',
    publisher: db.publisher || '',
    isNew: !!db.is_new,
    isOffer: !!db.is_offer,
    stock: Number(db.stock ?? 0),
    animeId: db.anime_id || undefined
  };
}

export function mapMangaToDb(m: Manga): any {
  return {
    id: m.id,
    title: m.title,
    author: m.author,
    volumes_count: m.volumesCount,
    synopsis: m.synopsis,
    price: m.price,
    cover_image: m.coverImage,
    publisher: m.publisher,
    is_new: m.isNew,
    is_offer: m.isOffer,
    stock: m.stock,
    anime_id: m.animeId || null
  };
}

export function mapPosterFromDb(db: any): Poster {
  return {
    id: db.id,
    title: db.title,
    dimensions: db.dimensions || '',
    paperType: db.paper_type || '',
    price: Number(db.price ?? 0),
    image: db.image || '',
    isExclusive: !!db.is_exclusive,
    isNew: !!db.is_new,
    stock: Number(db.stock ?? 0),
    animeId: db.anime_id || undefined
  };
}

export function mapPosterToDb(pos: Poster): any {
  return {
    id: pos.id,
    title: pos.title,
    dimensions: pos.dimensions,
    paper_type: pos.paperType,
    price: pos.price,
    image: pos.image,
    is_exclusive: pos.isExclusive,
    is_new: pos.isNew,
    stock: pos.stock,
    anime_id: pos.animeId || null
  };
}

export function mapCouponFromDb(db: any): Coupon {
  return {
    code: db.code,
    discountType: db.discount_type || 'percentage',
    value: Number(db.value ?? 0),
    minSpend: db.min_spend ? Number(db.min_spend) : undefined,
    isActive: !!db.is_active
  };
}

export function mapCouponToDb(c: Coupon): any {
  return {
    code: c.code,
    discount_type: c.discountType,
    value: c.value,
    min_spend: c.minSpend || null,
    is_active: c.isActive
  };
}

// ==========================================
// DATA API ACCESSORS (FETCH / MUTATION)
// ==========================================

export async function fetchProductsFromDb(): Promise<Product[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client.from('products').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching products from Supabase:', error);
    return null;
  }
  return data.map(mapProductFromDb);
}

export async function upsertProductInDb(product: Product): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const dbObj = mapProductToDb(product);
  const { error } = await client.from('products').upsert(dbObj);
  if (error) {
    console.error('Error saving product in Supabase:', error);
    return false;
  }
  return true;
}

export async function deleteProductFromDb(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('products').delete().eq('id', id);
  if (error) {
    console.error('Error deleting product from Supabase:', error);
    return false;
  }
  return true;
}

export async function fetchMangasFromDb(): Promise<Manga[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client.from('mangas').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching mangas from Supabase:', error);
    return null;
  }
  return data.map(mapMangaFromDb);
}

export async function upsertMangaInDb(manga: Manga): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const dbObj = mapMangaToDb(manga);
  const { error } = await client.from('mangas').upsert(dbObj);
  if (error) {
    console.error('Error saving manga in Supabase:', error);
    return false;
  }
  return true;
}

export async function deleteMangaFromDb(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('mangas').delete().eq('id', id);
  if (error) {
    console.error('Error deleting manga from Supabase:', error);
    return false;
  }
  return true;
}

export async function fetchPostersFromDb(): Promise<Poster[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client.from('posters').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching posters from Supabase:', error);
    return null;
  }
  return data.map(mapPosterFromDb);
}

export async function upsertPosterInDb(poster: Poster): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const dbObj = mapPosterToDb(poster);
  const { error } = await client.from('posters').upsert(dbObj);
  if (error) {
    console.error('Error saving poster in Supabase:', error);
    return false;
  }
  return true;
}

export async function deletePosterFromDb(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('posters').delete().eq('id', id);
  if (error) {
    console.error('Error deleting poster from Supabase:', error);
    return false;
  }
  return true;
}

export async function fetchCouponsFromDb(): Promise<Coupon[] | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client.from('coupons').select('*');
  if (error) {
    console.error('Error fetching coupons from Supabase:', error);
    return null;
  }
  return data.map(mapCouponFromDb);
}

export async function upsertCouponInDb(coupon: Coupon): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const dbObj = mapCouponToDb(coupon);
  const { error } = await client.from('coupons').upsert(dbObj);
  if (error) {
    console.error('Error saving coupon in Supabase:', error);
    return false;
  }
  return true;
}

export async function deleteCouponFromDb(code: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  const { error } = await client.from('coupons').delete().eq('code', code);
  if (error) {
    console.error('Error deleting coupon from Supabase:', error);
    return false;
  }
  return true;
}
