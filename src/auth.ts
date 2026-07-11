import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/enums";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        identifier: { label: "Email / NIM / NIP", type: "text" },
        password: { label: "Kata sandi", type: "password" },
      },
      authorize: async (credentials) => {
        const identifier = credentials?.identifier as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!identifier || !password) return null;

        let user = await prisma.user.findUnique({ where: { email: identifier } });

        if (!user) {
          const mhs = await prisma.mahasiswa.findUnique({
            where: { nim: identifier },
            include: { user: true },
          });
          user = mhs?.user ?? null;
        }

        if (!user) {
          const dsn = await prisma.dosen.findUnique({
            where: { nip: identifier },
            include: { user: true },
          });
          user = dsn?.user ?? null;
        }

        if (!user || !user.isActive) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = (user as { role: Role }).role;
        token.uid = user.id as string;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.uid as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
  events: {
    signIn: async ({ user }) => {
      if (!user.id) return;
      const mahasiswa = await prisma.mahasiswa.findUnique({ where: { userId: user.id } });
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          mahasiswaId: mahasiswa?.id ?? null,
          tipe: "LOGIN",
          deskripsi: "Masuk ke StrataLMS",
        },
      });
    },
  },
});
