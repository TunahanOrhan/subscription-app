import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // NextAuth yapılandırmamız
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

// Stripe'ı gizli anahtarımızla başlatıyoruz
const stripe: any = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Supabase'i bu sefer service_role key ile başlatıyoruz, çünkü kullanıcı verisini güncelleyeceğiz
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    // 1. Kullanıcının giriş yapıp yapmadığını kontrol et
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse(JSON.stringify({ error: "Yetkisiz erişim" }), {
        status: 401,
      });
    }
    const userId = (session.user as any).id;

    // 2. Frontend'den gönderilen fiyat ID'sini al
    const { priceId } = await req.json();
    if (!priceId) {
      return new NextResponse(JSON.stringify({ error: "Fiyat ID'si eksik" }), {
        status: 400,
      });
    }

    // 3. Kullanıcının veritabanındaki profilini ve stripe_customer_id'sini al
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", userId)
      .single();

    if (profileError || !profile) {
      console.error("Profil bulunamadı:", profileError);
      return new NextResponse(
        JSON.stringify({ error: "Kullanıcı profili bulunamadı." }),
        { status: 500 }
      );
    }

    let customerId = profile.stripe_customer_id;

    // 4. Eğer kullanıcının Stripe ID'si yoksa, Stripe'ta yeni bir müşteri oluştur
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: session.user.email!,
        name: session.user.name ?? undefined,
        metadata: {
          // Veritabanı ID'mizi Stripe tarafında saklamak iyi bir pratiktir
          userId: userId,
        },
      });
      customerId = customer.id;

      // 5. Yeni Stripe Müşteri ID'sini veritabanımızdaki profiline kaydet
      const { error: updateError } = await supabaseAdmin
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", userId);

      if (updateError) {
        console.error("Stripe ID güncellenemedi:", updateError);
        return new NextResponse(
          JSON.stringify({ error: "Müşteri bilgisi güncellenemedi." }),
          { status: 500 }
        );
      }
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    // 6. Stripe Checkout Oturumunu Oluştur
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: "subscription",
      // Kullanıcı ödemeyi tamamladığında veya iptal ettiğinde yönlendirilecek URL'ler
      success_url: `${baseUrl}/dashboard?payment=success`,
      cancel_url: `${baseUrl}/pricing?payment=cancelled`,
      // Deneme süresini Stripe'a devredelim.
      // Eğer seçilen planın Stripe'da tanımlanmış bir deneme süresi varsa, Stripe bunu otomatik uygular.
      subscription_data: {
        trial_from_plan: true,
      },
    });

    if (!checkoutSession.id) {
      return new NextResponse(
        JSON.stringify({ error: "Checkout oturumu oluşturulamadı." }),
        { status: 500 }
      );
    }

    // 7. Oluşturulan oturumun ID'sini frontend'e geri gönder
    return NextResponse.json({ sessionId: checkoutSession.id });
  } catch (error: any) {
    console.error("Stripe Checkout Hatası:", error);
    return new NextResponse(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
