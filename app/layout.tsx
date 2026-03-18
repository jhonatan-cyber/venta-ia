import './globals.css';
import { Inter, Outfit } from 'next/font/google';
import { Sidebar } from '@/components/Sidebar';
import { Providers } from './providers';
import { ThemeProvider } from './components/theme-provider';
import { Toaster } from 'sileo';
import 'sileo/styles.css';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], display: 'swap', variable: '--font-outfit' });

export const metadata = {
  title: 'Venta IA',
  description: 'Sistema de Gestión de Inventario, Compras y Ventas con IA con Gestión Ética',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/icon-192x192.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} ${outfit.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>
            <div className="flex flex-row min-h-screen bg-white dark:bg-black text-slate-900 dark:text-slate-100 transition-colors duration-300">
              <Sidebar />
              <main className="flex-1 overflow-x-hidden">
                {children}
              </main>
            </div>
            <Toaster position="top-right" />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}