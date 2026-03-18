import { createSale } from '@/features/pos/actions/sale.actions';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await createSale(formData);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in sale API route:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}