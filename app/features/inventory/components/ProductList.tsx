'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Loader2, Plus, Trash2, Edit, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { getProducts } from '@/features/inventory/actions/product.actions';
import { ProductFilters, Product } from '@/features/inventory/types/product.types';
import { useRouter } from 'next/navigation';

export function ProductList() {
  const [filters, setFilters] = useState<ProductFilters>({});
  const [sortAsc, setSortAsc] = useState(true);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: { products, success, error } = { products: [], success: false, error: null },
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => getProducts(filters),
  });

  const handleCreateProduct = () => {
    router.push('/inventory/new');
  };

  const handleDeleteClick = (id: string) => {
    setProductToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    const result = await fetch(`/api/inventory/products/${productToDelete}`, {
      method: 'DELETE',
    });
    
    if (result.ok) {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
    setProductToDelete(null);
  };

  if (isLoading) return <div className="text-center py-12 animate-pulse" role="status" aria-busy="true" aria-label="Cargando productos">Cargando productos...</div>;
  if (isError) return <div className="text-center py-12 text-destructive" role="alert">Error al cargar los productos</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Input
            placeholder="Buscar productos..."
            value={filters.search || ''}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="max-w-xs sm:max-w-sm"
          />
          <Select
            value={filters.category || ''}
            onValueChange={(value) => setFilters({ ...filters, category: value || undefined })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todas las categorías</SelectItem>
              <SelectItem value="Electronics">Electronics</SelectItem>
              <SelectItem value="Clothing">Clothing</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
            </SelectContent>
          </Select>
          <Label className="flex items-center space-x-2 cursor-pointer">
            <Checkbox 
              checked={filters.lowStockOnly || false}
              onChange={(e) => setFilters({ ...filters, lowStockOnly: e.target.checked })}
            />
            <span>Solo stock bajo</span>
          </Label>
          <Button variant="outline" onClick={() => setFilters({})}>
            Limpiar filtros
          </Button>
        </div>
        <Button onClick={handleCreateProduct} className="sm:ml-auto">
          <Plus className="mr-2" /> Nuevo producto
        </Button>
      </div>

      {!products || products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No se encontraron productos</p>
          {!filters.search && !filters.category && !filters.lowStockOnly ? (
            <Button onClick={handleCreateProduct} className="mt-4">
              Añadir tu primer producto
            </Button>
          ) : null}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-left w-20">Imagen</TableHead>
              <TableHead className="text-left">Nombre</TableHead>
              <TableHead className="text-left">SKU</TableHead>
              <TableHead className="text-center">Precio</TableHead>
              <TableHead className="text-center">Stock</TableHead>
              <TableHead className="text-center">Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product: any) => (
              <TableRow key={product.id}>
                <TableCell className="flex items-center space-x-3">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 bg-muted rounded flex items-center justify-center text-sm">
                      {product.name.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="font-medium">{product.name}</div>
                </TableCell>
                <TableCell>{product.sku}</TableCell>
                <TableCell className="text-center">${product.price.toFixed(2)}</TableCell>
                <TableCell className="text-center">
                  <span className={`font-mono ${product.stock <= product.minStock ? 'text-destructive' : 'text-foreground'}`}>
                    {product.stock}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  {product.stock <= product.minStock ? (
                    <Badge variant="destructive">Stock bajo</Badge>
                  ) : product.stock === 0 ? (
                    <Badge variant="secondary">Agotado</Badge>
                  ) : (
                    <Badge variant="success">En stock</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar producto ${product.name}`}
                    onClick={() => router.push(`/inventory/${product.id}/edit`)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar producto ${product.name}`}
                    onClick={() => handleDeleteClick(product.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleConfirmDelete}
        title="Eliminar producto"
        description="¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="destructive"
      />
    </div>
  );
}