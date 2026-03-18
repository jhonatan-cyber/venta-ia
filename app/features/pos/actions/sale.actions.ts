'use server';

import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { useCartStore } from '@/stores/cart.store';

// We cannot directly use zustand store in server actions, so we'll pass the cart data as an argument.
// Alternatively, we can design the action to accept the cart items and customer info.

export interface SaleItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface SaleFormValues {
  customerId?: string;
  items: SaleItem[];
  paidAmount: number;
}

// We'll create a schema for the sale form (without items for simplicity in validation, but we'll validate items separately)
const saleFormSchema = z.object({
  customerId: z.string().optional(),
  paidAmount: z.number().min(0, 'El monto pagado debe ser mayor o igual a 0'),
});

// We'll validate items separately because they are an array of objects with specific constraints.
const saleItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive('La cantidad debe ser un entero positivo'),
  unitPrice: z.number().min(0, 'El precio unitario debe ser mayor o igual a 0'),
});

export async function createSale(formData: FormData) {
  try {
    // We expect the form data to have:
    // - customerId (optional)
    // - paidAmount
    // and then multiple items with indices: items[0][productId], items[0][quantity], etc.
    // However, for simplicity, we'll assume that the cart is managed on the client and we send the entire cart as JSON.
    // But since we are in a server action, we can't easily get the cart from zustand.

    // Instead, let's change the approach: the client will send the cart data as a JSON string in a form field.
    // We'll add a hidden input in the form with the cart data.

    const data = Object.fromEntries(formData.entries());
    const parsed = saleFormSchema.parse(data);

    // Parse the cart items from a JSON string
    let items: SaleItem[] = [];
    if (data.items) {
      try {
        items = JSON.parse(data.items as string);
        // Validate each item
        items.forEach((item) => {
          saleItemSchema.parse(item);
        });
      } catch (e) {
        throw new Error('Invalid cart data');
      }
    }

    if (items.length === 0) {
      return { success: false, error: 'El carrito está vacío' };
    }

    // Calculate total amount and validate stock
    let totalAmount = 0;
    const productUpdates: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return { success: false, error: `Producto con ID ${item.productId} no encontrado` };
      }

      if (product.stock < item.quantity) {
        return { success: false, error: `Stock insuficiente para el producto ${product.name}` };
      }

      totalAmount += item.unitPrice * item.quantity;
      productUpdates.push(
        prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })
      );
    }

    // Calculate change
    const change = Math.max(0, parsed.paidAmount - totalAmount);

    // Create the sale order and items in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const saleOrder = await tx.saleOrder.create({
        data: {
          customerId: parsed.customerId,
          totalAmount,
          paidAmount: parsed.paidAmount,
          change,
          status: 'COMPLETED', // Assuming we only handle completed sales for now
        },
      });

      const saleOrderItems = await tx.saleOrderItem.createMany({
        data: items.map((item) => ({
          saleId: saleOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.unitPrice * item.quantity,
        })),
      });

      // Update product stock
      await Promise.all(productUpdates.map((update) => update));

      return { saleOrder, saleOrderItems };
    });

    // Revalidate paths if needed
    revalidatePath('/pos');
    revalidatePath('/inventory');

    return {
      success: true,
      sale: result.saleOrder,
      change: result.saleOrder.change,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues };
    }
    console.error('Error creating sale:', error);
    return { success: false, error: 'Error al procesar la venta' };
  }
}