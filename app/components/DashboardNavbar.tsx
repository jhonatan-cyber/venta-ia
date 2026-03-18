'use client';

import { useState } from 'react';
import { 
  Search, 
  Bell, 
  User, 
  Settings, 
  LogOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from './ui/theme-toggle';
import { useSidebarStore } from '@/lib/store/sidebar-store';

export function DashboardNavbar() {
  const router = useRouter();
  const { isExpanded, toggleSidebar } = useSidebarStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    router.push('/');
    router.refresh();
  };

  return (
    <header className={`fixed top-4 right-4 h-16 bg-white/80 dark:bg-black/80 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 rounded-2xl shadow-xl shadow-black/5 flex items-center justify-between px-6 z-40 transition-[left,width] duration-300 ease-out ${
      isExpanded ? 'left-72' : 'left-28'
    }`}>
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
        >
          {isExpanded ? (
            <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          )}
        </button>
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar..."
            className="w-64 h-10 pl-10 pr-4 rounded-full bg-slate-100 dark:bg-white/5 border-0 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-white/10">
                <h3 className="font-semibold text-slate-900 dark:text-white">Notificaciones</h3>
              </div>
              <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
                Sin notificaciones nuevas
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-slate-200 dark:border-white/10 overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-white/10">
                <p className="font-semibold text-slate-900 dark:text-white">Usuario</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">usuario@ejemplo.com</p>
              </div>
              <div className="p-2">
                <button 
                  onClick={() => router.push('/profile')}
                  className="flex items-center gap-3 w-full p-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <User className="w-4 h-4" />
                  Perfil
                </button>
                <button 
                  onClick={() => router.push('/settings')}
                  className="flex items-center gap-3 w-full p-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <Settings className="w-4 h-4" />
                  Configuración
                </button>
                <hr className="my-2 border-slate-200 dark:border-white/10" />
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full p-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
