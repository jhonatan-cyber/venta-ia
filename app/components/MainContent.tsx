'use client';

import { useSidebarStore } from '@/lib/store/sidebar-store';

export function MainContent({ children }: { children: React.ReactNode }) {
  const { isExpanded } = useSidebarStore();
  
  return (
    <main className={`flex-1 overflow-x-hidden transition-[padding] duration-300 ease-out ${isExpanded ? 'pl-72' : 'pl-28'}`}>
      {children}
    </main>
  );
}
