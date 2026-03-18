import { DashboardContent } from '@/dashboard/components/DashboardContent';
import { DashboardNavbar } from '@/components/DashboardNavbar';

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <DashboardNavbar />
      <div className="flex-1 pt-24 pb-8 pr-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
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
    </div>
  );
}