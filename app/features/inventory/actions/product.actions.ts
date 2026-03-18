'use server';

import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { ProductFormValues, ProductFilters } from '@/features/inventory/types/product.types';
import { toFileStream } from 'qrcode';
import { createWriteStream } from 'fs';
import { join } from 'path';
import { mkdirSync } from 'fs';

// Generate EAN-13 barcode (12 digits + checksum)
function generateEAN13(): string {
  // Generate 12 random digits
  const first12Digits = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join('');
  
  // Calculate checksum
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(first12Digits[i]);
    sum += (i % 2 === 0) ? digit * 1 : digit * 3;
  }
  const checksum = (10 - (sum % 10)) % 10;
  
  return first12Digits + checksum;
}

// Generate QR code as a data URL
async function generateQRCode(data: string): Promise<string> {
  try {
    const qrDataUrl = await import('qrcode').then(qr => qr.toDataURL(data, {
      width: 256,
      margin: 2
    }));
    return qrDataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return '';
  }
}

// For simplicity, we'll generate a placeholder QR code data URL
async function generatePlaceholderQRCode(data: string): Promise<string> {
  // In a real app, you would use a proper QR code library to generate an image
  // and return a data URL or store it in a public directory.
  // For this example, we'll return a simple data URL with the data encoded in base64.
  return `data:text/plain;base64,${Buffer.from(data).toString('base64')}`;
}

const productSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  sku: z.string().min(3, 'El SKU debe tener al menos 3 caracteres'),
  barcode: z.string().optional(), // Will be generated if not provided
  qrCode: z.string().optional(), // Will be generated if not provided
  cost: z.number().min(0, 'El costo debe ser mayor o igual a 0'),
  price: z.number().min(0, 'El precio debe ser mayor o igual a 0'),
  stock: z.number().int().min(0, 'El stock debe ser un entero mayor o igual a 0'),
  minStock: z.number().int().min(0, 'El stock mínimo debe ser un entero mayor o igual a 0'),
  imageUrl: z.string().url().optional(),
  category: z.string().optional(),
  supplierId: z.string().optional(),
});

export async function createProduct(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const parsed = productSchema.parse(data);

    // Generate barcode and QR code if not provided
    const barcode = parsed.barcode || generateEAN13();
    const qrCode = parsed.qrCode || await generatePlaceholderQRCode(`SKU:${parsed.sku},Name:${parsed.name}`);

    const product = await prisma.product.create({
      data: {
        ...parsed,
        barcode,
        qrCode,
        cost: parsed.cost,
        price: parsed.price,
      },
    });

    revalidatePath('/inventory');
    return { success: true, product };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues };
    }
    console.error('Error creating product:', error);
    return { success: false, error: 'Error al crear el producto' };
  }
}

export async function getProducts(filters: ProductFilters = {}) {
  try {
    const where: any = {};
    
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
        { barcode: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    
    if (filters.category) {
      where.category = filters.category;
    }
    
    if (filters.lowStockOnly) {
      where.stock = { lt: prisma.product.fields.minStock };
    }
    
    if (filters.supplierId) {
      where.supplierId = filters.supplierId;
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        supplier: true,
      },
    });

    return { success: true, products };
  } catch (error) {
    console.error('Error fetching products:', error);
    return { success: false, error: 'Error al obtener los productos' };
  }
}

export async function getProductById(id: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        supplier: true,
      },
    });

    if (!product) {
      return { success: false, error: 'Producto no encontrado' };
    }

    return { success: true, product };
  } catch (error) {
    console.error('Error fetching product:', error);
    return { success: false, error: 'Error al obtener el producto' };
  }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const parsed = productSchema.partial().parse(data);

    // If SKU changed, we might want to regenerate barcode and QR code?
    // For now, we'll only generate if they are not provided in the update
    const updateData: any = { ...parsed };
    
    if (!parsed.barcode) {
      // We don't want to update barcode if not provided in the form
      // So we'll remove it from updateData to keep the existing one
      delete updateData.barcode;
    }
    
    if (!parsed.qrCode) {
      delete updateData.qrCode;
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    revalidatePath('/inventory');
    return { success: true, product };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues };
    }
    console.error('Error updating product:', error);
    return { success: false, error: 'Error al actualizar el producto' };
  }
}

export async function deleteProduct(id: string) {
  try {
    await prisma.product.delete({
      where: { id },
    });

    revalidatePath('/inventory');
    return { success: true };
  } catch (error) {
    console.error('Error deleting product:', error);
    return { success: false, error: 'Error al eliminar el producto' };
  }
}