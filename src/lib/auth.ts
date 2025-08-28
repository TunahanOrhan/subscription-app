import { NextAuthOptions } from "next-auth";
import { SupabaseAdapter } from "@next-auth/supabase-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import { createClient } from "@supabase/supabase-js";

// Supabase client'ını burada tekrar oluşturuyoruz, çünkü server-side'da çalışacak.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const authOptions: NextAuthOptions = {
  adapter: SupabaseAdapter({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    secret: process.env.SUPABASE_SERVICE_ROLE_KEY as string, // BU DEĞİŞKENİ BİRAZDAN EKLEYECEĞİZ
  }),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("E-posta ve şifre gerekli.");
        }

        // Supabase Auth ile kullanıcı girişi
        const { data, error } = await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        });

        if (error || !data.user) {
          throw new Error("Giriş bilgileri hatalı.");
        }

        // Kullanıcıyı NextAuth'a döndür
        return data.user;
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    // JWT (JSON Web Token) oluşturulduğunda veya güncellendiğinde bu callback çalışır.
    // Buraya eklediğimiz bilgiler, token içinde saklanır.
    async jwt({ token, user }) {
      if (user) {
        // Sadece ilk giriş anında
        token.id = user.id;
      }

      // Kullanıcının abonelik durumunu her token kontrolünde veritabanından çek
      const { data: subscription } = await supabaseAdmin
        .from("subscriptions")
        .select("plan_id, status")
        .eq("user_id", token.id)
        .in("status", ["active", "trialing"]) // Sadece aktif veya deneme aboneliklerini al
        .single();

      // Token'a plan bilgilerini ekle
      token.planId = subscription?.plan_id || "free"; // plan_id, e.g., "price_..."
      token.planStatus = subscription?.status || "inactive"; // status, e.g., "active"

      return token;
    },

    // Session objesi client'a gönderilmeden önce bu callback çalışır.
    // Token'daki bilgileri session'a aktarırız.
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).planId = token.planId;
        (session.user as any).planStatus = token.planStatus;
      }
      return session;
    },
  },
  pages: {
    // Kullanıcı giriş yapması gerektiğinde yönlendirilecek sayfa
    signIn: "/login",
  },
};
