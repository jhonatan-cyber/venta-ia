'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  Truck, 
  ShoppingCart, 
  Scan, 
  User, 
  Zap
} from 'lucide-react';
import { useSidebarStore } from '@/lib/store/sidebar-store';

export function Sidebar() {
  const pathname = usePathname();
  const { isExpanded } = useSidebarStore();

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
    <aside 
      className={`fixed left-4 top-4 bottom-4 bg-white/80 dark:bg-black/80 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 rounded-2xl shadow-xl shadow-black/5 flex flex-col transition-all duration-300 ease-out z-50 ${
        isExpanded ? 'w-64' : 'w-20'
      }`}
    >
      <div className="p-4 flex items-center justify-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/20">
          <Zap className="h-6 w-6 text-white" />
        </div>
        <span className={`ml-3 text-xl font-bold text-slate-900 dark:text-white font-display tracking-tight whitespace-nowrap transition-all duration-300 ease-out ${isExpanded ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>
          Venta IA
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                } ${!isExpanded ? 'justify-center' : ''}`}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`} />
                <span className={`ml-3 whitespace-nowrap transition-all duration-300 ease-out ${isExpanded ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'}`}>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
