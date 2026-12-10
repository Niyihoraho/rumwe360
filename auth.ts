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
          // 1. Search database for AdminUser
          let user = await prisma.adminUser.findUnique({
            where: { email },
          });

          // 2. Fallback check for initial environment admin setup (only when env vars are configured)
          const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
          const envAdminPassword = process.env.ADMIN_PASSWORD;

          if (!user && envAdminEmail && envAdminPassword && email === envAdminEmail) {
            if (plainPassword === envAdminPassword) {
              const hashedPassword = await bcrypt.hash(plainPassword, 10);
              user = await prisma.adminUser.create({
                data: {
                  email,
                  name: "Rumwe360 Administrator",
                  password: hashedPassword,
                  role: "admin",
                },
              });
            }
          }

          if (!user) {
            return null;
          }

          // 3. Verify bcrypt password hash
          const isMatch = await bcrypt.compare(plainPassword, user.password);

          // If bcrypt doesn't match directly, check for plain-text fallback and upgrade to bcrypt
          if (!isMatch) {
            if (user.password === plainPassword) {
              const upgradedHash = await bcrypt.hash(plainPassword, 10);
              await prisma.adminUser.update({
                where: { id: user.id },
                data: { password: upgradedHash },
              });
              return {
                id: String(user.id),
                name: user.name || "Rumwe360 Administrator",
                email: user.email,
                role: user.role,
              };
            }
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
