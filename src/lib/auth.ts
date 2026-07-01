import { AuthOptions, getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import prisma from './prisma';

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'teacher.gvm@school.com' },
        password: { label: 'Password', type: 'password' },
        role: { label: 'Role', type: 'text' }, // We will pass role to helper logs
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            include: { school: true },
          });

          if (user && user.password === credentials.password) {
            return {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
              schoolId: user.schoolId,
              schoolName: user.school?.name || null,
              schoolCode: user.school?.code || null,
            };
          }
        } catch (dbError) {
          // Fallback static bypass credentials for demo when postgres local service is unreachable
          if (credentials.email === "admin@uniforms.com" && credentials.password === "password123") {
            return {
              id: "admin-id",
              email: "admin@uniforms.com",
              name: "System Admin (Mock)",
              role: "ADMIN",
              schoolId: null,
              schoolName: null,
              schoolCode: null,
            };
          }
          if (credentials.email === "vendor@uniforms.com" && credentials.password === "password123") {
            return {
              id: "vendor-id",
              email: "vendor@uniforms.com",
              name: "Tiruppur Uniforms Admin (Mock)",
              role: "VENDOR",
              schoolId: null,
              schoolName: null,
              schoolCode: null,
            };
          }
          if (credentials.email === "teacher.gvm@school.com" && credentials.password === "password123") {
            return {
              id: "teacher-id",
              email: "teacher.gvm@school.com",
              name: "Sarah Connor (Mock GVM)",
              role: "TEACHER",
              schoolId: "mock-gvm-id",
              schoolName: "Green Valley Matric Hr. Sec. School",
              schoolCode: "GVM",
            };
          }
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.schoolId = (user as any).schoolId;
        token.schoolName = (user as any).schoolName;
        token.schoolCode = (user as any).schoolCode;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).schoolId = token.schoolId;
        (session.user as any).schoolName = token.schoolName;
        (session.user as any).schoolCode = token.schoolCode;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login/teacher',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET || 'super-secret-key',
};

export const getAuthSession = () => getServerSession(authOptions);
