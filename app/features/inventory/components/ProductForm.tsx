'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { z } from 'zod';
import { useRouter, usePathname } from 'next/navigation';
import { sileo } from 'sileo';
import { ProductFormValues } from '@/features/inventory/types/product.types';
import { createProduct, updateProduct } from '@/features/inventory/actions/product.actions';
import { Product } from '@/features/inventory/types/product.types';

const productFormSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  sku: z.string().min(3, 'El SKU debe tener al menos 3 caracteres'),
  barcode: z.string().optional(),
  qrCode: z.string().optional(),
  cost: z.number().min(0, 'El costo debe ser mayor o igual a 0'),
  price: z.number().min(0, 'El precio debe ser mayor o igual a 0'),
  stock: z.number().int().min(0, 'El stock debe ser un entero mayor o igual a 0'),
  minStock: z.number().int().min(0, 'El stock mínimo debe ser un entero mayor o igual a 0'),
  imageUrl: z.string().url().optional(),
  category: z.string().optional(),
  supplierId: z.string().optional(),
});

type FormState = 'idle' | 'loading' | 'success' | 'error';

interface ProductFormProps {
  initialProduct?: Product;
}

export function ProductForm({ initialProduct }: ProductFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isEditMode = pathname.includes('/edit');
  const productId = isEditMode ? pathname.split('/')[2] : undefined; // /inventory/[id]/edit

  const [formState, setFormState] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState(initialProduct?.category ?? '');
  const [selectedSupplier, setSelectedSupplier] = useState(initialProduct?.supplierId ?? '');

  // Determine default values
  const defaultValues: ProductFormValues = {
    name: initialProduct?.name ?? '',
    description: initialProduct?.description ?? '',
    sku: initialProduct?.sku ?? '',
    barcode: initialProduct?.barcode ?? '',
    qrCode: initialProduct?.qrCode ?? '',
    cost: initialProduct?.cost ?? 0,
    price: initialProduct?.price ?? 0,
    stock: initialProduct?.stock ?? 0,
    minStock: initialProduct?.minStock ?? 0,
    imageUrl: initialProduct?.imageUrl ?? '',
    category: initialProduct?.category ?? '',
    supplierId: initialProduct?.supplierId ?? '',
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  });

  const onSubmit = async (data: ProductFormValues) => {
    setFormState('loading');
    setErrorMessage('');

    const formDataWithSelects = {
      ...data,
      category: selectedCategory,
      supplierId: selectedSupplier,
    };

    try {
      let result;
      if (isEditMode && productId) {
        result = await updateProduct(productId, new FormData(Object.entries(formDataWithSelects).map(([key, value]) => [key, String(value ?? '')]) as any));
      } else {
        result = await createProduct(new FormData(Object.entries(formDataWithSelects).map(([key, value]) => [key, String(value ?? '')]) as any));
      }

      if (result.success) {
        setFormState('success');
        setSelectedCategory('');
        setSelectedSupplier('');
        reset({
          name: '',
          description: '',
          sku: '',
          barcode: '',
          qrCode: '',
          cost: 0,
          price: 0,
          stock: 0,
          minStock: 0,
          imageUrl: '',
          category: '',
          supplierId: '',
        });
        sileo.success({ title: 'Éxito', description: isEditMode ? 'Producto actualizado exitosamente' : 'Producto creado exitosamente' });
        // Redirect to list after a short delay
        setTimeout(() => {
          router.push('/inventory');
        }, 1500);
      } else {
        setFormState('error');
        const errorMsg = typeof result.error === 'string' 
          ? result.error 
          : Array.isArray(result.error) 
            ? result.error.map(e => e.message || e.path?.join('.')).join(', ')
            : 'Error desconocido';
        setErrorMessage(errorMsg);
        sileo.error({ title: 'Error', description: errorMsg });
      }
    } catch (err) {
      setFormState('error');
      setErrorMessage('Error al procesar la solicitud');
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {isEditMode ? 'Editar producto' : 'Nuevo producto'}
        </h1>
        <Button variant="outline" onClick={() => router.push('/inventory')}>
          Cancelar
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <Label htmlFor="name">Nombre *</Label>
            <Input
              id="name"
              placeholder="Nombre del producto"
              {...register('name', { required: 'El nombre es requerido' })}
            />
          </div>

          <div>
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              placeholder="Descripción del producto"
              {...register('description')}
              className="min-h-[80px]"
            />
          </div>

          <div>
            <Label htmlFor="sku">SKU *</Label>
            <Input
              id="sku"
              placeholder="Código SKU"
              {...register('sku', { required: 'El SKU es requerido' })}
            />
          </div>

          <div>
            <Label htmlFor="barcode">Código de Barras (EAN-13)</Label>
            <Input
              id="barcode"
              placeholder="Se generará automáticamente si está vacío"
              {...register('barcode')}
            />
          </div>

          <div>
            <Label htmlFor="cost">Costo *</Label>
            <Input
              id="cost"
              type="number"
              placeholder="0.00"
              {...register('cost', { required: 'El costo es requerido', valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="price">Precio *</Label>
            <Input
              id="price"
              type="number"
              placeholder="0.00"
              {...register('price', { required: 'El precio es requerido', valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="stock">Stock actual *</Label>
            <Input
              id="stock"
              type="number"
              placeholder="0"
              {...register('stock', { required: 'El stock es requerido', valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="minStock">Stock mínimo *</Label>
            <Input
              id="minStock"
              type="number"
              placeholder="5"
              {...register('minStock', { required: 'El stock mínimo es requerido', valueAsNumber: true })}
            />
          </div>

          <div>
            <Label htmlFor="imageUrl">URL de Imagen</Label>
            <Input
              id="imageUrl"
              placeholder="https://ejemplo.com/imagen.jpg"
              {...register('imageUrl')}
            />
          </div>

          <div>
            <Label htmlFor="category">Categoría</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="clothing">Clothing</SelectItem>
                <SelectItem value="food">Food</SelectItem>
                <SelectItem value="beverages">Beverages</SelectItem>
                <SelectItem value="office">Office Supplies</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="supplierId">Proveedor</Label>
            <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar proveedor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="supplier-a">Proveedor A</SelectItem>
                <SelectItem value="supplier-b">Proveedor B</SelectItem>
                <SelectItem value="supplier-c">Proveedor C</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />
        
        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            type="button"
            onClick={() => router.push('/inventory')}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className={isEditMode ? 'bg-primary' : 'bg-success'}
          >
            {isSubmitting ? 'Guardando...' : isEditMode ? 'Actualizar' : 'Crear'}
          </Button>
        </div>
      </form>

      {/* Notifications are now handled by sileo in the handlers */}

    </div>
  );
}