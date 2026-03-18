"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  Truck, 
  ShoppingCart, 
  Scan, 
  User, 
  LogOut,
  Zap
} from 'lucide-react';
import { ThemeToggle } from './ui/theme-toggle';

export function Sidebar() {
  const pathname = usePathname();

  if (pathname === '/') return null;

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Inventario', href: '/inventory', icon: Package },
    { name: 'Compras', href: '/purchases', icon: Truck },
    { name: 'Ventas', href: '/sales', icon: ShoppingCart },
    { name: 'POS', href: '/pos', icon: ShoppingCart },
    { name: 'IA Escaneo', href: '/ai-scan', icon: Scan },
    { name: 'Perfil', href: '/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-black border-r border-slate-200 dark:border-white/10 h-screen flex flex-col transition-colors duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/20">
          <Zap className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display tracking-tight">Venta IA</h1>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-2">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-4 py-2.5 text-sm font-semibold rounded-xl transition-all group ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 active:scale-95' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 mr-3 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Preferencias</span>
          <ThemeToggle />
        </div>
        
        <Link
          href="/auth/signout"
          className="flex items-center w-full px-4 py-2.5 text-sm font-semibold rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors group"
        >
          <LogOut className="w-5 h-5 mr-3 transition-transform group-hover:-translate-x-1" />
          <span>Cerrar sesión</span>
        </Link>
      </div>
    </aside>
  );
}