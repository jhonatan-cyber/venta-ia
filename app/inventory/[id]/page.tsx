import { getProductById } from '@/features/inventory/actions/product.actions';
import { ProductForm } from '@/features/inventory/components/ProductForm';
import { notFound } from 'next/navigation';

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const result = await getProductById(params.id);

  if (!result.success || !result.product) {
    notFound();
  }

  return (
    <div className="p-6">
      <ProductForm initialProduct={result.product as any} />
    </div>
  );
}