import { AIScan } from '@/features/ai-scan/components/AIScan';

export const dynamic = 'force-dynamic';

export default function AIScanPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Digitalizador de Ventas (IA)</h1>
      <AIScan />
    </div>
  );
}