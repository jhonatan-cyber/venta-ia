export interface Product {
  id: string;
  name: string;
  description?: string | null;
  sku: string;
  barcode: string;
  qrCode: string;
  cost: number;
  price: number;
  stock: number;
  minStock: number;
  imageUrl?: string | null;
  category?: string | null;
  supplierId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFormValues {
  name: string;
  description?: string;
  sku: string;
  barcode?: string;
  qrCode?: string;
  cost: number;
  price: number;
  stock: number;
  minStock: number;
  imageUrl?: string;
  category?: string;
  supplierId?: string;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  lowStockOnly?: boolean;
  supplierId?: string;
}