import NextAuth, { DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";
import pool from "@/lib/pool";

// Extend the built-in session type
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, account, profile }) {
      // On first sign-in with Google, upsert the user in our DB
      if (account?.provider === "google" && profile?.email) {
        try {
          const { rows } = await pool.query<{ id: number }>(
            `INSERT INTO "User" (email, name, image, "googleId")
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (email) DO UPDATE
               SET name = EXCLUDED.name,
                   image = EXCLUDED.image,
                   "googleId" = EXCLUDED."googleId"
             RETURNING id`,
            [
              profile.email,
              (profile as { name?: string }).name ?? null,
              (profile as { picture?: string }).picture ?? null,
              profile.sub,
            ]
          );
          token.dbUserId = rows[0]?.id;
        } catch (err) {
          console.error("[auth] user upsert failed:", err);
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (token.dbUserId) {
        session.user.id = String(token.dbUserId);
      }
      return session;
    },
  },

  pages: {
    signIn: "/signin",
  },
});
