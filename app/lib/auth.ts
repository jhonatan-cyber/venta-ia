import { prisma } from "./prisma"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { Auth } from "@auth/core"
import type { AuthConfig } from "@auth/core"
import type { NextRequest } from "next/server"

export const authConfig: AuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    verifyRequest: '/auth/verify-request',
    newUser: '/auth/new-user',
  },
  callbacks: {
    async session({ session, token }: any) {
      if (token.sub) {
        const user = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { role: true },
        })
        if (user) {
          session.user.role = user.role
        }
      }
      return session
    },
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role
      }
      return token
    },
  },
  debug: process.env.NODE_ENV === 'development',
  providers: [],
}

// @ts-expect-error - Auth.js v5 types are complex
const auth = Auth(authConfig, {
  providers: [],
  secret: process.env.AUTH_SECRET,
})

export async function GET(request: NextRequest) {
  // @ts-expect-error - Auth.js v5 types
  return auth(request)
}

export async function POST(request: NextRequest) {
  // @ts-expect-error - Auth.js v5 types
  return auth(request)
}
