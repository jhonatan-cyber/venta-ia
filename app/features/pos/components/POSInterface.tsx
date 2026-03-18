'use client';

import { useState, useEffect, useRef } from 'react';
import { useCartStore } from '@/stores/cart.store';
import { useScanner } from '@/hooks/useScanner';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/features/inventory/actions/product.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { sileo } from 'sileo';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Search, ScanLine, Plus, Minus, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createSale } from '@/features/pos/actions/sale.actions';
import { Product } from '@/features/inventory/types/product.types';

export function POSInterface() {
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isProcessingSale, setIsProcessingSale] = useState(false);
  const [saleSuccess, setSaleSuccess] = useState(false);
  const [paidAmount, setPaidAmount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [clearCartConfirmOpen, setClearCartConfirmOpen] = useState(false);
  const router = useRouter();

  const { items, addItem, removeItem, updateQuantity, clearCart, getTotalItems, getTotalPrice, isEmpty } = useCartStore((state) => state);
  const { startCameraScanner, stopCameraScanner, resetScannedCode, usbScannerInputRef } = useScanner();
  const scannerInputRef = useRef<HTMLInputElement | null>(null);

  // Search for products as user types or scans
  const {
    data: { products, success, error: queryError } = { products: [], success: false, error: null },
    isLoading,
  } = useQuery({
    queryKey: ['products', searchTerm],
    queryFn: () => getProducts({ search: searchTerm }),
    enabled: searchTerm.length >= 2,
  });

  // Handle scanned code (from USB or camera)
  useEffect(() => {
    if (scannedCode) {
      // Try to find product by barcode or sku
      const product = (products || []).find(
        (p: any) => p.barcode === scannedCode || p.sku === scannedCode
      );
      if (product) {
        addItem(product as unknown as Product, 1);
        // Reset scanned code so same code can be scanned again if needed
        resetScannedCode();
        setScannedCode(null);
      } else {
        // Product not found, show error
        setError('Producto no encontrado con el código escaneado');
      }
    }
  }, [scannedCode, products, addItem, resetScannedCode]);

  // Handle manual search input change (e.g., from a search box)
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setError(null); // Clear error when user types
  };

  // Handle key press in search input (for Enter key to add first suggestion)
  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && suggestions.length > 0) {
      e.preventDefault();
      addItem(suggestions[0] as Product, 1);
      setSearchTerm('');
      setSuggestions([]);
    }
  };

  // Update suggestions based on search term and products
  useEffect(() => {
    if (success && products) {
      // Limit suggestions to 5
      setSuggestions(products.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  }, [success, products]);

  // Handle adding product from suggestions (click)
  const handleAddSuggestion = (product: Partial<Product>) => {
    if (product.id) {
      addItem(product as Product, 1);
      setSearchTerm('');
      setSuggestions([]);
      setError(null);
    }
  };

  // Handle clearing the cart
  const handleClearCartClick = () => {
    setClearCartConfirmOpen(true);
  };

  const handleConfirmClearCart = () => {
    clearCart();
    setPaidAmount(0);
    setError(null);
  };

  // Handle processing the sale
  const handleProcessSale = async () => {
    if (isEmpty()) {
      setError('El carrito está vacío');
      return;
    }
    if (paidAmount <= 0) {
      setError('El monto pagado debe ser mayor a cero');
      return;
    }
    setIsProcessingSale(true);
    setError(null);
    try {
      // Prepare items for the sale action
      const saleItems = items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.price,
      }));

      // Create FormData
      const formData = new FormData();
      formData.append('customerId', ''); // We don't have customer selection for now
      formData.append('paidAmount', paidAmount.toString());
      formData.append('items', JSON.stringify(saleItems));

      const result = await createSale(formData);
      if (result.success) {
        sileo.success({ title: 'Venta exitosa', description: 'La venta se ha procesado correctamente' });
      } else {
        const errorMsg = typeof result.error === 'string' 
          ? result.error 
          : Array.isArray(result.error) 
            ? result.error.map(e => e.message || e.path?.join('.')).join(', ')
            : 'Error desconocido al procesar la venta';
        sileo.error({ title: 'Error en la venta', description: errorMsg });
      }
    } catch (err) {
      console.error('Error processing sale:', err);
      setError('Error al procesar la venta');
    } finally {
      setIsProcessingSale(false);
    }
  };

  // If sale was successful, show a success message and optionally redirect
  useEffect(() => {
    if (saleSuccess) {
      // Show a success toast or modal
      // For now, just reset after a short delay
      setTimeout(() => {
        setSaleSuccess(false);
      }, 2000);
    }
  }, [saleSuccess]);

  // Focus the search input when the component mounts or when the cart is empty
  useEffect(() => {
    if (isEmpty()) {
      scannerInputRef.current?.focus();
    }
  }, [isEmpty]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:gap-6">
        {/* Left side: Scanner and search */}
        <div className="w-full lg:w-1/2">
          <div className="mb-4">
            <label className="mb-2 block font-medium">Buscar o escanear producto</label>
            <div className="relative">
              <Input
                placeholder="Ingrese código de barras, SKU o nombre..."
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyPress={handleSearchKeyPress}
                ref={scannerInputRef}
                className="pl-10 pr-4"
              />
              {/* We need to position the USB scanner input off-screen, but we already have a hidden input in the hook.
                  We'll also show a button to trigger camera scanner. */}
              <div className="absolute left-3 top-0 bottom-0 flex items-center pl-1 pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="absolute right-2 top-0 bottom-0 flex items-center"
                onClick={() => {
                  // Toggle camera scanner
                  if (usbScannerInputRef.current) {
                    // We are currently using USB scanner input, but we want to switch to camera?
                    // Actually, the hook already has a usbScannerInputRef that is always listening.
                    // To use camera, we need to start the camera scanner.
                    startCameraScanner();
                  } else {
                    startCameraScanner();
                  }
                }}
              >
                {usbScannerInputRef.current ? (
                  <ScanLine className="h-4 w-4" />
                ) : (
                  <ScanLine className="h-4 w-4" />
                )}
              </Button>
            </div>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
                <Loader2 className="h-5 w-5 text-primary" />
              </div>
            )}
            {queryError && (
              <div className="mt-2 text-destructive text-sm">Error al buscar productos</div>
            )}
            {error && (
              <div className="mt-2 text-destructive text-sm">{error}</div>
            )}
          </div>

          {/* Suggestions list */}
          {!isLoading && suggestions.length > 0 && !isEmpty() && (
            <div className="border border-input rounded-md bg-popover max-h-48 overflow-y-auto">
              <div className="px-4 py-2 font-medium text-muted-foreground border-b">Sugerencias</div>
              <div className="space-y-1">
                {suggestions.map((product) => (
                  <div
                    key={product.id}
                    className="px-4 py-3 cursor-pointer hover:bg-accent flex items-center space-x-3"
                    onClick={() => handleAddSuggestion(product)}
                  >
                    <div className="flex-1">
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-muted-foreground">SKU: {product.sku}</div>
                    </div>
                    <div className="text-right text-sm font-mono">
                      ${(product.price ?? 0).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right side: Cart */}
        <div className="w-full lg:w-1/2">
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-2">Carrito</h2>
            {isEmpty() ? (
              <div className="text-center py-8 text-muted-foreground">
                El carrito está vacío
                <Button variant="outline" size="sm" onClick={() => {
                  // Focus the search input when cart is empty
                  scannerInputRef.current?.focus();
                }}>
                  Añadir producto
                </Button>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-left w-20">Imagen</TableHead>
                      <TableHead className="text-left">Producto</TableHead>
                      <TableHead className="text-center">Cant.</TableHead>
                      <TableHead className="text-center">Precio</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-center">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="flex items-center space-x-3">
                          {/* We don't have image in the product type from the search, but we could fetch it.
                              For now, we'll show a placeholder with initials. */}
                          <div className="h-10 w-10 bg-muted rounded flex items-center justify-center text-sm">
                            {item.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-muted-foreground">SKU: {item.sku}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center space-x-3">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const newQuantity = item.quantity - 1;
                                if (newQuantity > 0) {
                                  updateQuantity(item.id, newQuantity);
                                } else {
                                  removeItem(item.id);
                                }
                              }}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-4 text-center">{item.quantity}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                updateQuantity(item.id, item.quantity + 1);
                              }}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">${item.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-mono">
                          ${(item.price * item.quantity).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="mt-4">
                  <label className="mb-2 block font-medium">Monto pagado</label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={paidAmount}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      setPaidAmount(isNaN(value) ? 0 : value);
                    }}
                    className="text-right"
                  />
                </div>

                <div className="mt-4 space-x-3">
                  <Button
                    variant="outline"
                    onClick={handleClearCartClick}
                  >
                    Limpiar carrito
                  </Button>
                  <Button
                    variant={isProcessingSale ? 'default' : 'secondary'}
                    onClick={handleProcessSale}
                    disabled={isProcessingSale}
                  >
                    {isProcessingSale ? 'Procesando...' : 'Finalizar venta'}
                  </Button>
                </div>

                {!isProcessingSale && !isEmpty() && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Total items:</span>
                      <span>{getTotalItems()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Total:</span>
                      <span className="font-mono">${getTotalPrice().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Cambio:</span>
                      <span className="font-mono">
                        {paidAmount >= getTotalPrice() ? (paidAmount - getTotalPrice()).toFixed(2) : '0.00'}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Notifications are now handled by sileo in the handlers */}


      <ConfirmDialog
        open={clearCartConfirmOpen}
        onOpenChange={setClearCartConfirmOpen}
        onConfirm={handleConfirmClearCart}
        title="Limpiar carrito"
        description="¿Estás seguro de que deseas limpiar el carrito? Esta acción eliminará todos los productos seleccionados."
        confirmText="Limpiar"
        cancelText="Cancelar"
        variant="default"
      />
    </div>
  );
}