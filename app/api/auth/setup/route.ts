import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const userCount = await prisma.user.count();
    return NextResponse.json({ setupRequired: userCount === 0 });
  } catch (error) {
    console.error('Setup check error:', error);
    return NextResponse.json({ error: 'Database check failed' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userCount = await prisma.user.count();
    
    // Only allow if no users exist
    if (userCount > 0) {
      return NextResponse.json({ error: 'Setup already completed' }, { status: 403 });
    }

    const { ci, nombre, apellido, email } = await req.json();

    if (!ci || !nombre || !apellido) {
      return NextResponse.json({ error: 'Faltan datos requeridos: CI, nombre y apellido' }, { status: 400 });
    }

    const password = ci;

    // 1. Ensure ADMIN Role exists
    let adminRol = await prisma.rol.findUnique({ where: { nombre: 'Administrador' } });
    if (!adminRol) {
      adminRol = await prisma.rol.create({
        data: {
          nombre: 'Administrador',
          descripcion: 'Acceso total al sistema',
          estado: 'Activo',
        }
      });
    }

    // 2. Hash Password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 3. Create Admin User
    const user = await prisma.user.create({
      data: {
        ci,
        email: email || `${ci}@sistema.local`,
        name: `${nombre} ${apellido}`,
        password: hashedPassword,
        systemRole: 'ADMIN',
        rolId: adminRol.id, // Associate with the newly created database Rol
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Sistema configurado correctamente. Ya puedes iniciar sesión.' 
    });

  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({ error: 'Failed to setup admin user' }, { status: 500 });
  }
}
