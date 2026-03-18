const nextConfig = {
  reactStrictMode: true,
  // High-Performance Dev Optimizations
  experimental: {
    // This dramatically speeds up HMR for large libraries by only loading the needed parts
    optimizePackageImports: [
      'lucide-react', 
      'recharts', 
      'framer-motion', 
      '@radix-ui/react-icons', 
      'sileo',
      '@radix-ui/react-select',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-dialog',
      '@radix-ui/react-popover'
    ],
  },
  // Memory and Speed Optimizations
  typescript: {
    ignoreBuildErrors: false, 
  },
};

module.exports = nextConfig;