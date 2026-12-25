import raw from '../../shared/catalog.json';
import type { Brand, Catalog, Category, Product, Style } from '../types';

const data = raw as unknown as Catalog;

export const products: Product[] = data.products.filter(
  (product) => !product.images.some((src) => src.includes('/demo-')),
);
export const categories: Category[] = data.categories;
export const brands: Brand[] = data.brands;
export const styles: Style[] = data.styles;

export const productById = new Map(products.map((product) => [product.id, product]));
export const brandById = new Map(brands.map((brand) => [brand.id, brand]));
export const categoryById = new Map(categories.map((category) => [category.id, category]));
export const brandCount = new Set(products.map((product) => product.brandId)).size;

export function getProduct(id: string | undefined): Product | undefined {
  return id ? productById.get(id) : undefined;
}

export function getBrand(id: string | undefined): Brand | undefined {
  return id ? brandById.get(id) : undefined;
}

export function getCategory(id: string | undefined): Category | undefined {
  return id ? categoryById.get(id) : undefined;
}

export function discountPercent(product: Product): number {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.oldPrice) * 100);
}
