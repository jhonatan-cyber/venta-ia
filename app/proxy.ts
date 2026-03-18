import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  const protectedPaths = [
    '/dashboard',
    '/inventory',
    '/purchases',
    '/sales',
    '/pos',
    '/ai-scan'
  ]
  const { pathname } = request.nextUrl
  const isProtectedPath = protectedPaths.some(path => 
    pathname.startsWith(path)
  )
  
  return NextResponse.next()
}
