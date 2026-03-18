'use client';

import React from 'react';
import { BackgroundEffects } from './components/login/BackgroundEffects';
import { BrandSection } from './components/login/BrandSection';
import { LoginForm } from './components/login/LoginForm';

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col md:flex-row bg-white dark:bg-black overflow-hidden transition-colors duration-700">
      
      {/* GLOBAL BACKGROUND EFFECTS */}
      <BackgroundEffects />

      {/* LEFT COLUMN: BRANDING & VISUALS */}
      <BrandSection />

      {/* RIGHT COLUMN: LOGIN FORM */}
      <LoginForm />
      
    </div>
  );
}
