'use client';

import { motion } from 'framer-motion';
import { Sparkles, ShoppingCart, Zap, ShieldCheck } from 'lucide-react';

const features = [
  { icon: Sparkles, text: "Análisis con IA en tiempo real" },
  { icon: Zap, text: "Escaneo inteligente de productos" },
  { icon: ShieldCheck, text: "Seguridad de nivel empresarial" }
];

export function BrandSection() {
  return (
    <div className="relative hidden md:flex w-full md:w-1/2 flex-col items-center justify-center p-8 md:p-16 overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg space-y-12"
      >
        {/* Logo Branding */}
        <div className="space-y-4">
          <motion.div
            initial={{ rotate: -20, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", damping: 12, delay: 0.2 }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-2xl shadow-blue-500/30"
          >
            <Sparkles className="h-8 w-8 text-white" />
          </motion.div>
          <h1 className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white font-display">
            Venta<span className="text-blue-500">.</span>IA
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-lg font-medium max-w-sm">
            La plataforma de gestión inteligente que redefine el comercio minorista con IA.
          </p>
        </div>

        {/* Features List */}
        <div className="space-y-6 pt-4">
          {features.map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + (i * 0.1) }}
              className="flex items-center gap-4 group"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 group-hover:bg-blue-500/20 group-hover:border-blue-500/30 transition-all">
                <feature.icon className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              </div>
              <span className="text-sm font-semibold text-slate-600 dark:text-zinc-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{feature.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Floating Data Icons */}
        <div className="absolute -bottom-32 -left-16 pointer-events-none opacity-10 hidden lg:block">
          <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ShoppingCart className="h-48 w-48 text-blue-600/50" />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
