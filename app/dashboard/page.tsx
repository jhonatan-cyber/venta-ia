import { DashboardContent } from '@/dashboard/components/DashboardContent';

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
          Dashboard Overview
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Bienvenido de nuevo. Aquí tienes las estadísticas de hoy.
        </p>
      </div>
      <DashboardContent />
    </div>
  );
}