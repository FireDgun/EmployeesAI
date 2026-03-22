import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User } from "@/models/User";
import { Tenant } from "@/models/Tenant";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        await connectDB();

        const user = await User.findOne({
          email: (credentials.email as string).toLowerCase(),
          isActive: true,
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          tenantId: user.tenantId.toString(),
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();

        let existingUser = await User.findOne({
          email: user.email?.toLowerCase(),
        });

        if (!existingUser) {
          // Create tenant and user for new Google sign-ins
          const slug = user.email!.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "-");
          const tenant = await Tenant.create({
            name: user.name || slug,
            slug: `${slug}-${Date.now().toString(36)}`,
          });

          existingUser = await User.create({
            tenantId: tenant._id,
            email: user.email!.toLowerCase(),
            name: user.name,
            image: user.image,
            role: "ORG_OWNER",
            emailVerified: new Date(),
            accounts: [
              {
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                access_token: account.access_token,
                refresh_token: account.refresh_token,
                expires_at: account.expires_at,
                token_type: account.token_type,
                scope: account.scope,
                id_token: account.id_token,
              },
            ],
          });
        }

        (user as unknown as unknown as Record<string, unknown>).id = existingUser._id.toString();
        (user as unknown as unknown as Record<string, unknown>).role = existingUser.role;
        (user as unknown as unknown as Record<string, unknown>).tenantId = existingUser.tenantId.toString();
      }
      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = (user as unknown as Record<string, unknown>).id as string;
        token.role = (user as unknown as Record<string, unknown>).role as string;
        token.tenantId = (user as unknown as Record<string, unknown>).tenantId as string;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as unknown as Record<string, unknown>).id = token.id;
        (session.user as unknown as Record<string, unknown>).role = token.role;
        (session.user as unknown as Record<string, unknown>).tenantId = token.tenantId;
      }
      return session;
    },
  },
  pages: {
    signIn: "/he/login",
    error: "/he/login",
  },
  session: {
    strategy: "jwt",
  },
});
