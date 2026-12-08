import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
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
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "admin";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        (session.user as any).role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
});
