import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? process.env.AUTH_GOOGLE_SECRET ?? "",
    }),
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = String(credentials.email).trim().toLowerCase();
        const plainPassword = String(credentials.password);

        try {
          const user = await prisma.adminUser.findUnique({
            where: { email },
          });

          if (!user) {
            console.warn("[Auth] Admin login failed: no AdminUser found for", email);
            return null;
          }

          const isMatch = await bcrypt.compare(plainPassword, user.password);
          if (!isMatch) {
            console.warn("[Auth] Admin login failed: password mismatch for", email);
            return null;
          }

          return {
            id: String(user.id),
            name: user.name || "Rumwe360 Administrator",
            email: user.email,
            role: user.role,
          };
        } catch (error) {
          console.error("[Auth] Database authorize error:", error);
          return null;
        }
      },
    }),
  ],
});
