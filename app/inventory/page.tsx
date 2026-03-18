import { ProductList } from '@/features/inventory/components/ProductList';
import { Button } from '@/components/ui/button';
import { ProductForm } from '@/features/inventory/components/ProductForm';

export default function InventoryPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Gestión de Inventario</h1>
      <div className="space-y-6">
        <ProductList />
      </div>
    </div>
  );
}