import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { verifyPassword } from "@/lib/password";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const ALLOWED_DOMAINS = ["@heydayventures.com", "@heydayventures.co.in"] as const;

export function isCompanyEmail(email: string) {
  const normalized = email.toLowerCase();
  return ALLOWED_DOMAINS.some((domain) => normalized.endsWith(domain));
}

export function isEmailAllowed(
  email: string | null | undefined,
  isAllowlisted = false,
) {
  if (!email) return false;
  return isCompanyEmail(email) || isAllowlisted;
}

const CredentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
  recaptchaToken: z.string().optional(),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        recaptchaToken: { label: "reCAPTCHA", type: "text" },
      },
      async authorize(credentials, request) {
        const parsed = CredentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();
        // Brute-force guard: 10 attempts per 15 minutes per address and per IP.
        const ip = request ? clientIp(request) : "unknown";
        const window = 15 * 60 * 1000;
        if (!rateLimit(`login:email:${email}`, 10, window).ok || !rateLimit(`login:ip:${ip}`, 20, window).ok) {
          console.warn(`[auth] login rate limit hit for ${email} from ${ip}`);
          return null;
        }
        const captcha = await verifyRecaptchaToken(
          parsed.data.recaptchaToken,
          "admin_login",
        );
        if (!captcha.ok) return null;

        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            passwordHash: true,
            role: true,
            isAllowlisted: true,
          },
        });

        if (!user?.passwordHash) return null;
        if (!isEmailAllowed(user.email, user.isAllowlisted)) return null;

        const valid = await verifyPassword(
          parsed.data.password,
          user.passwordHash,
        );
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      const email = (user?.email ?? token.email)?.toLowerCase();
      if (!email) return token;

      if (user || trigger === "update") {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          select: { id: true, role: true, isAllowlisted: true },
        });
        if (dbUser) {
          token.sub = dbUser.id;
          token.role = dbUser.role;
          token.isAllowlisted = dbUser.isAllowlisted;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = token.role as Role | undefined;
        session.user.isAllowlisted = Boolean(token.isAllowlisted);
      }
      return session;
    },
  },
});

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.email) {
    return { ok: false as const, session: null, status: 401 as const };
  }

  const allowed = isEmailAllowed(
    session.user.email,
    Boolean(session.user.isAllowlisted),
  );
  if (!allowed) {
    return { ok: false as const, session, status: 403 as const };
  }

  return { ok: true as const, session, status: 200 as const };
}
