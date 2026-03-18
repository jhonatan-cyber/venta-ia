'use client';

import { Toaster } from 'sileo';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function SileoToaster() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const toasterTheme = resolvedTheme === 'dark' ? 'dark' : 'light';

  return <Toaster position="top-center" theme={toasterTheme} />;
}
