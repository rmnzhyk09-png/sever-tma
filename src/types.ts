export type Product = {
  id: string;
  slug: string;
  name: string;
  brandId: string;
  categoryId: string;
  styleIds: string[];
  price: number;
  oldPrice: number | null;
  colors: string[];
  sizes: string[];
  material: string;
  description: string;
  features: string[];
  images: string[];
  inStock: boolean;
  rating: number;
  reviewsCount: number;
  createdAt: string;
};

export type Brand = {
  id: string;
  slug: string;
  name: string;
  city: string;
  description: string;
  story: string;
  founded: number;
  accent: string;
  logoText: string;
  tags: string[];
  instagram?: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type Style = {
  id: string;
  name: string;
};

export type Catalog = {
  categories: Category[];
  styles: Style[];
  brands: Brand[];
  products: Product[];
};

export type CartItem = {
  key: string;
  productId: string;
  size: string;
  color: string;
  qty: number;
};

export type OrderStatus = 'new' | 'confirmed' | 'shipping' | 'done' | 'cancelled';

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  size: string;
  color: string;
  image: string;
};

export type Order = {
  id: string;
  number: number;
  userId: number;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  delivery: string;
  payment: string;
  comment?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export type TgUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
  is_premium?: boolean;
};

export type Session = {
  user: TgUser;
  isAdmin: boolean;
  demo: boolean;
  botUsername?: string;
};
