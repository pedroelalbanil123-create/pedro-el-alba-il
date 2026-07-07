/**
 * Type declarations for the Anime Premium Collectors Store.
 * Replicates the database schemas for profiles, products, categories, orders, etc.
 */

export interface Profile {
  id: string; // UUID
  username: string;
  fullName: string;
  avatarUrl?: string;
  role: 'admin' | 'user';
  email: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Anime {
  id: string;
  name: string;
  slug: string;
}

export interface Character {
  id: string;
  name: string;
  animeId: string;
}

export interface Manufacturer {
  id: string;
  name: string;
  country?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string; // references Category
  animeId: string; // references Anime
  characterId: string; // references Character
  manufacturerId: string; // references Manufacturer
  scale?: string; // e.g. "1/4", "1/7", "N/A"
  dimensions?: string; // e.g. "35cm x 20cm x 20cm"
  height?: string; // e.g. "45 cm"
  weight?: string; // e.g. "4 kg"
  material?: string; // e.g. "Polystone", "PVC", "ABS"
  stock: number;
  price: number;
  previousPrice?: number;
  isOffer: boolean;
  isNew: boolean;
  isExclusive: boolean;
  images: string[]; // gallery urls
  description: string;
  features: string[]; // bullet points of features
  rating: number;
  reviewCount: number;
}

export interface Manga {
  id: string;
  title: string;
  author: string;
  volumesCount: number;
  synopsis: string;
  price: number;
  coverImage: string;
  publisher: string;
  isNew: boolean;
  isOffer: boolean;
  stock: number;
  animeId?: string;
}

export interface Poster {
  id: string;
  title: string;
  dimensions: string;
  paperType: string; // e.g. "Holographic High Definition Canvas"
  price: number;
  image: string;
  isExclusive: boolean;
  isNew: boolean;
  stock: number;
  animeId?: string;
}

export interface CartItem {
  id: string; // unique cart item id
  itemType: 'product' | 'manga' | 'poster';
  itemId: string; // product id / manga id / poster id
  name: string;
  price: number;
  image: string;
  quantity: number;
  stockLimit: number;
  extraDetails?: string; // scale / anime name
}

export interface Review {
  id: string;
  productId: string;
  profileId: string;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Order {
  id: string;
  profileId?: string;
  email: string;
  customerName: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface OrderItem {
  id: string;
  itemId: string;
  itemType: 'product' | 'manga' | 'poster';
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
  isActive: boolean;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  linkText: string;
  isActive: boolean;
}

export interface Favorite {
  id: string;
  profileId: string;
  itemId: string;
  itemType: 'product' | 'manga' | 'poster';
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}
