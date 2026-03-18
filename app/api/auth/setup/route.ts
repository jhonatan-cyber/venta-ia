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

    const { email, password, name } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    // 1. Ensure ADMIN Role and generic roles exist
    let adminRol = await prisma.rol.findUnique({ where: { nombre: 'ADMINISTRADOR' } });
    if (!adminRol) {
      adminRol = await prisma.rol.create({
        data: {
          nombre: 'ADMINISTRADOR',
          descripcion: 'Acceso total al sistema',
          estado: 'ACTIVO',
        }
      });
      
      // Create other base roles while we are at it
      await prisma.rol.createMany({
        data: [
          { nombre: 'VENDEDOR', descripcion: 'Ventas y reportes básicos', estado: 'ACTIVO' },
          { nombre: 'ALMACEN', descripcion: 'Gestión de inventario', estado: 'ACTIVO' },
        ],
        skipDuplicates: true,
      });
    }

    // 2. Hash Password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 3. Create Admin User
    const user = await prisma.user.create({
      data: {
        email,
        name: name || 'Administrador',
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
