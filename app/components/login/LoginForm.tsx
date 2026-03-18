'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Lock, ArrowRight, Loader2, ShieldCheck, Eye, EyeOff, UserPlus, Settings } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { sileo } from 'sileo';
import { useEffect } from 'react';

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSetupRequired, setIsSetupRequired] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  useEffect(() => {
    async function checkSetup() {
      try {
        const res = await fetch('/api/auth/setup');
        const data = await res.json();
        if (data.setupRequired) {
          setIsSetupRequired(true);
          setIsRegisterMode(true);
        }
      } catch (error) {
        console.error('Failed to check setup status:', error);
      }
    }
    checkSetup();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    if (isRegisterMode) {
      try {
        const res = await fetch('/api/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, name }),
        });
        const data = await res.json();
        if (res.ok) {
          sileo.success({ title: '¡Configurado!', description: 'Administrador creado. Ya puedes entrar.' });
          setIsRegisterMode(false);
          setIsSetupRequired(false);
        } else {
          sileo.error({ title: 'Error', description: data.error || 'No se pudo crear el admin' });
        }
      } catch (error) {
        sileo.error({ title: 'Error de Red', description: 'Ocurrió un problema al conectar con el servidor' });
      } finally {
        setLoading(false);
      }
      return;
    }

    // Existing dummy login logic
    setTimeout(() => {
      setLoading(false);
      sileo.success({ title: '¡Bienvenido!', description: 'Sesión iniciada correctamente' });
      router.push('/dashboard');
    }, 1200);
  };

  return (
    <div className="relative w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-16 min-h-screen md:min-h-0">
      {/* Top Controls */}
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 w-full max-w-md space-y-10"
      >
        <div className="text-center md:text-left space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isRegisterMode ? (isSetupRequired ? 'Configuración Inicial' : 'Crear Cuenta') : 'Bienvenido de nuevo'}
          </h2>
          <p className="text-slate-500 dark:text-zinc-500 font-medium">
            {isRegisterMode ? 'Registra el primer administrador del sistema' : 'Ingresa tus credenciales para acceder'}
          </p>
        </div>

        <Card className="relative overflow-hidden border-slate-200 dark:border-white/10 bg-white/70 dark:bg-black/40 p-8 md:p-10 backdrop-blur-2xl shadow-2xl transition-all duration-500 ring-1 ring-black/5 dark:ring-white/5 rounded-[2.5rem]">
          {/* Internal Glow Overlay */}
          <div className="absolute -left-1/2 -top-1/2 h-full w-full bg-gradient-to-br from-blue-500/10 via-transparent to-transparent blur-3xl pointer-events-none" />
          
          <form onSubmit={handleLogin} className="space-y-6 relative z-10">
            <div className="space-y-5">
              <AnimatePresence mode="popLayout">
                {isRegisterMode && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2 overflow-hidden"
                  >
                    <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">
                      Nombre Completo
                    </Label>
                    <div className="relative group">
                      <Settings className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      <Input 
                        id="name"
                        type="text"
                        placeholder="Juana Perez"
                        required={isRegisterMode}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-14 border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 pl-12 text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-zinc-700/50 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all rounded-full shadow-sm"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">
                  Correo Electrónico
                </Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input 
                    id="email"
                    type="email"
                    placeholder="admin@ventall.ia"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-14 border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 pl-12 text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-zinc-700/50 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all rounded-full shadow-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <Label htmlFor="password" className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Contraseña
                  </Label>
                  <button type="button" className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 transition-colors">¿Olvidaste tu clave?</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors z-10" />
                  <Input 
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-14 border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 pl-12 pr-14 text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-zinc-700/50 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all rounded-full shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center h-8 w-8 rounded-full text-slate-400 hover:text-blue-500 hover:bg-blue-500/10 active:scale-90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 z-10"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {showPassword ? (
                        <motion.span
                          key="eye-off"
                          initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          exit={{ opacity: 0, scale: 0.5, rotate: 15 }}
                          transition={{ duration: 0.15 }}
                        >
                          <EyeOff className="h-4 w-4" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="eye"
                          initial={{ opacity: 0, scale: 0.5, rotate: 15 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          exit={{ opacity: 0, scale: 0.5, rotate: -15 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Eye className="h-4 w-4" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
              </div>
            </div>

            <Button 
                type="submit" 
                disabled={loading}
                className="h-14 w-full bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-black dark:hover:bg-zinc-100 shadow-xl shadow-blue-500/10 active:scale-[0.98] transition-all text-sm font-black uppercase tracking-[0.1em] rounded-full group"
              >
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3"
                  >
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Iniciando
                  </motion.div>
                ) : (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3"
                  >
                    <span>{isRegisterMode ? 'Configurar Sistema' : 'Entrar al Sistema'}</span>
                    {isRegisterMode ? (
                      <UserPlus className="h-5 w-5 group-hover:scale-110 transition-transform" />
                    ) : (
                      <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
            
            {isSetupRequired && !isRegisterMode && (
              <Button 
                type="button" 
                onClick={() => setIsRegisterMode(true)}
                className="h-12 w-full bg-blue-600 dark:bg-blue-500 text-white rounded-full font-bold uppercase text-[11px] tracking-widest flex items-center justify-center gap-2"
              >
                <Settings className="h-4 w-4" />
                Configurar Administrador Inicial
              </Button>
            )}
          </form>

          <div className="mt-8 flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Acceso Encriptado de 256 Bits
            </div>
          </div>
        </Card>

        <div className="pt-4 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-zinc-700">
          <p>&copy; 2026 Venta IA System</p>
          <div className="flex gap-4">
            <button className="hover:text-blue-500 transition-colors">Soporte</button>
            <button className="hover:text-blue-500 transition-colors">Términos</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
