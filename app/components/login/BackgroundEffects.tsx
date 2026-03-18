'use client';

import { motion } from 'framer-motion';

export function BackgroundEffects() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-grid-slate-200/[0.05] dark:bg-grid-white/[0.02]" />
      <motion.div 
        animate={{ scale: [1, 1.2, 1], x: [0, 100, 0], y: [0, -50, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 left-0 h-[700px] w-[700px] rounded-full bg-blue-600/10 dark:bg-blue-600/5 blur-[120px]" 
      />
      <motion.div 
        animate={{ scale: [1, 1.1, 1], x: [0, -80, 0], y: [0, 100, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-indigo-600/10 dark:bg-indigo-600/5 blur-[120px]" 
      />
    </div>
  );
}
