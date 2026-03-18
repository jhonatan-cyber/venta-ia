import { POSInterface } from '@/features/pos/components/POSInterface';

export default function POSPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Punto de Venta (POS)</h1>
      <POSInterface />
    </div>
  );
}