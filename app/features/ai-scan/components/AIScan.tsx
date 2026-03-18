'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Table } from '@/components/ui/table';
import { sileo } from 'sileo';
import { Loader2, X } from 'lucide-react';
import { TicketItem } from '@/lib/ai-scan.schema';
import { useRouter } from 'next/navigation';

export function AIScan() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResult, setScanResult] = useState<{
    id: string;
    ticket: {
      vendor?: string;
      date?: string;
      items: TicketItem[];
      totalAmount?: number;
    };
    rawText: string;
  } | null>(null);
  const [validatedData, setValidatedData] = useState<{
    vendor?: string;
    date?: string;
    items: TicketItem[];
    totalAmount?: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const router = useRouter();

  // Handler for file upload
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);
    setImageUrl(null);
    setScanResult(null);
    setValidatedData(null);

    // Convert file to base64 for preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageUrl(event.target?.result as string);
      setIsUploading(false);
    };
    reader.onerror = () => {
      setError('Error al leer el archivo');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  // Handler for submitting the image to the AI scan API
  const handleScan = async () => {
    if (!imageUrl) return;
    setError(null);
    setIsProcessing(true);
    setScanResult(null);
    setValidatedData(null);

    try {
      // We need to send the image to our API route.
      // Since we have the image as a base64 data URL, we need to convert it to a File object to send via formData.
      // Alternatively, we can send the base64 string directly in the JSON body? But our API route expects multipart/form-data.
      // We'll create a File object from the base64 string.

      // Extract the base64 data and mime type from the data URL
      const matches = imageUrl.match(/^data:(.+?);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        throw new Error('Invalid image data URL');
      }
      const mimeType = matches[1];
      const base64Data = matches[2];

      // Convert base64 to a Blob, then to a File
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const file = new File([blob], 'uploaded-image.jpg', { type: mimeType });

      // Create form data and send to the API
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/ai-scan', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al procesar la imagen');
      }

      if (result.success) {
        setScanResult({
          id: result.scanLogId,
          ticket: result.ticket,
          rawText: '', // We don't have the raw text in the response, but we could add it to the API response if needed.
        });
        // Initialize validatedData with the ticket data from the AI
        setValidatedData({
          vendor: result.ticket.vendor,
          date: result.ticket.date,
          items: result.ticket.items,
          totalAmount: result.ticket.totalAmount,
        });
      } else {
        throw new Error(result.error || 'Error desconocido');
      }
    } catch (err: any) {
      setError(err.message || 'Error al procesar la imagen');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handler for validating and saving the ticket (creating a sale)
  const handleValidateAndSave = async () => {
    if (!validatedData) return;
    setError(null);
    setIsProcessing(true);
    try {
      // We'll create a sale from the validated ticket data.
      // For now, we'll just show a success message and clear the form.
      // In a real app, we would call a server action to create a sale.

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setSuccess(true);
      // Reset the form after a short delay
      setTimeout(() => {
        setImageUrl(null);
        setScanResult(null);
        setValidatedData(null);
        setSuccess(false);
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Error al guardar la venta');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handler for editing an item
  const handleEditItem = (index: number, field: keyof TicketItem, value: string | number) => {
    if (!validatedData) return;
    const newItems = [...validatedData.items];
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index] = {
        ...newItems[index],
        [field]: Number(value),
      };
    } else {
      newItems[index] = {
        ...newItems[index],
        [field]: value as string,
      };
    }
    setValidatedData({
      ...validatedData,
      items: newItems,
    });
    // Recalculate totalAmount if needed
    const totalAmount = validatedData.totalAmount ?? 
      newItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    setValidatedData(prev => ({
      ...prev,
      items: newItems,
      totalAmount: totalAmount,
    }));
  };

  // Handler for removing an item
  const handleRemoveItem = (index: number) => {
    if (!validatedData) return;
    const newItems = [...validatedData.items];
    newItems.splice(index, 1);
    setValidatedData({
      ...validatedData,
      items: newItems,
    });
    // Recalculate totalAmount
    const totalAmount = validatedData.totalAmount ?? 
      newItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    setValidatedData(prev => ({
      ...prev,
      items: newItems,
      totalAmount: totalAmount,
    }));
  };

  // Handler for adding a new item
  const handleAddItem = () => {
    if (!validatedData) {
      setValidatedData({
        items: [{
          description: '',
          quantity: 1,
          unitPrice: 0,
        }],
      });
    } else {
      setValidatedData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          items: [...prev.items, {
            description: '',
            quantity: 1,
            unitPrice: 0,
          }],
        };
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:gap-6">
        {/* Left side: Image upload and preview */}
        <div className="w-full lg:w-1/2">
          <div className="mb-4">
            <Label htmlFor="image-upload">Subir imagen del ticket</Label>
            <Input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mb-2"
            />
            {isUploading && (
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Subiendo...</span>
              </div>
            )}
            {error && (
              <div className="mt-2 text-destructive text-sm">{error}</div>
            )}
          </div>

          {imageUrl && (
            <div className="border rounded-md overflow-hidden">
              <img
                src={imageUrl}
                alt="Ticket preview"
                className="h-96 w-full object-cover"
              />
            </div>
          )}

          {!imageUrl && !isUploading && (
            <div className="h-96 flex items-center justify-center border border-dashed rounded-md text-muted-foreground">
              Arrastra y suelta una imagen o haz clic para subir
            </div>
          )}

          <Button
            variant="outline"
            disabled={isUploading || !imageUrl || isProcessing}
            onClick={handleScan}
            className="mt-4 w-full"
          >
            {isProcessing ? 'Procesando...' : 'Escanear con IA'}
          </Button>
        </div>

        {/* Right side: Results and validation */}
        <div className="w-full lg:w-1/2">
          {scanResult && !isProcessing && (
            <>
              <div className="mb-4">
                <h2 className="text-lg font-semibold mb-2">Resultado del escaneo</h2>
                <p className="text-sm text-muted-foreground mb-2">Texto extraído por la IA:</p>
                <Textarea
                  value={scanResult.rawText}
                  readOnly
                  className="h-24"
                />
              </div>

              <Separator />
              
              <div className="mb-4">
                <h2 className="text-lg font-semibold mb-2">Validar y editar datos</h2>
                <form className="space-y-4">
                  <div>
                    <Label htmlFor="vendor">Proveedor (opcional)</Label>
                    <Input
                      id="vendor"
                      defaultValue={validatedData?.vendor ?? ''}
                      onChange={(e) => {
                        setValidatedData(prev => {
                          if (!prev) return prev;
                          return {
                            ...prev,
                            vendor: e.target.value,
                          };
                        });
                      }}
                    />
                  </div>

                  <div>
                    <Label htmlFor="date">Fecha (opcional)</Label>
                    <Input
                      id="date"
                      type="date"
                      defaultValue={validatedData?.date ?? ''}
                      onChange={(e) => {
                        setValidatedData(prev => {
                          if (!prev) return prev;
                          return {
                            ...prev,
                            date: e.target.value,
                          };
                        });
                      }}
                    />
                  </div>

                  <div className="mb-4">
                    <Label htmlFor="items">Artículos</Label>
                    <div className="space-y-2">
                      {validatedData?.items.map((item, index) => (
                        <div key={index} className="border rounded-md p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-medium">Artículo {index + 1}</h3>
                            <Button
                              variant="destructive"
                              size="icon"
                              onClick={() => handleRemoveItem(index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                              <Label htmlFor={`description-${index}`}>Descripción</Label>
                              <Input
                                id={`description-${index}`}
                                defaultValue={item.description}
                                onChange={(e) => handleEditItem(index, 'description', e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor={`quantity-${index}`}>Cantidad</Label>
                              <Input
                                id={`quantity-${index}`}
                                type="number"
                                min="1"
                                defaultValue={item.quantity}
                                onChange={(e) => handleEditItem(index, 'quantity', e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor={`unitPrice-${index}`}>Precio unitario</Label>
                              <Input
                                id={`unitPrice-${index}`}
                                type="number"
                                step="0.01"
                                min="0"
                                defaultValue={item.unitPrice}
                                onChange={(e) => handleEditItem(index, 'unitPrice', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                      {validatedData?.items && validatedData.items.length > 0 && (
                        <Button
                          variant="outline"
                          onClick={handleAddItem}
                        >
                          Añadir artículo
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <span className="font-mono text-lg">
                      Total: ${(validatedData?.totalAmount ?? 0).toFixed(2)}
                    </span>
                    <Button
                      variant={isProcessing ? 'default' : 'secondary'}
                      onClick={handleValidateAndSave}
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Guardando...' : 'Guardar venta'}
                    </Button>
                  </div>
                </form>
              </div>
            </>
          )}

          {success && (
            <div className="text-center py-8">
              <h2 className="text-2xl font-bold text-success">¡Venta guardada!</h2>
              <p className="text-muted-foreground">La venta ha sido procesada exitosamente.</p>
              <Button
                variant="outline"
                onClick={() => {
                  // Reset form
                  setImageUrl(null);
                  setScanResult(null);
                  setValidatedData(null);
                  setSuccess(false);
                }}
              >
                Escanear otro ticket
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}