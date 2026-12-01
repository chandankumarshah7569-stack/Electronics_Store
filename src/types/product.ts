export type Category =
  | "All"
  | "Mobiles"
  | "Computers"
  | "Audio"
  | "Wearables"
  | "Cameras"
  | "Gaming"
  | "Accessories";

export type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating-desc"
  | "newest"
  | "discount-desc";

export interface VariantOption {
  name: string;
  priceDelta: number;
  swatch?: string;
}

export interface VariantGroup {
  label: string;
  options: VariantOption[];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Exclude<Category, "All">;
  price: number;
  originalPrice: number;
  discount: number;
  rating: number;
  reviewCount: number;
  description: string;
  images: string[];
  variants: VariantGroup[];
  specifications: ProductSpec[];
  inStock: boolean;
  badge?: string;
  isDeal?: boolean;
  isNew?: boolean;
  warranty: string;
  delivery: string;
  keywords: string[];
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: string;
  image: string;
  variantSummary: string;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
}

export interface FilterState {
  search: string;
  category: Category;
  brand: string;
  maxPrice: number;
  minRating: number;
  minDiscount: number;
  inStockOnly: boolean;
  sort: SortOption;
}
