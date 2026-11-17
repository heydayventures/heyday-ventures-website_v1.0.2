import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible Auth.js config used by middleware.
 * Do not import Prisma, bcrypt, or Credentials authorize here.
 */
export const authConfig = {
  providers: [],
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  session: {
    strategy: "jwt",
  },
  trustHost: true,
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLogin = pathname === "/admin/login";
      const isAdmin = pathname.startsWith("/admin");
      if (!isAdmin) return true;
      if (isLogin) return true;
      return Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;
