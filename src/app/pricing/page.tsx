import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import PricingClientPage from "./PricingClientPage"; // Ayrı bir client component oluşturacağız

// Stripe'ı ve Supabase'i sunucu tarafında başlat
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Fiyat ID'lerini tek bir yerde yönetelim
const pricingPlanIds = {
  monthly: {
    pro: "price_1S0fJLCufRmbA5zKwn99t1fW", // KENDİ ID'LERİNLE DEĞİŞTİR
    ultra: "price_1S0fL1CufRmbA5zK5QFnS5du",
  },
  yearly: {
    pro: "price_1S0fKaCufRmbA5zK61vaIUqp",
    ultra: "price_1S0fLNCufRmbA5zKbgm5tBgX",
  },
};

const toPlainPriceObject = (price: Stripe.Price) => {
  return {
    id: price.id,
    unit_amount: price.unit_amount,
    currency: price.currency,
  };
};

// Bu fonksiyon sunucuda çalışarak Stripe'tan tüm fiyat bilgilerini çeker
async function getPricingData() {
  const [proMonthly, proYearly, ultraMonthly, ultraYearly] = await Promise.all([
    stripe.prices.retrieve(pricingPlanIds.monthly.pro),
    stripe.prices.retrieve(pricingPlanIds.yearly.pro),
    stripe.prices.retrieve(pricingPlanIds.monthly.ultra),
    stripe.prices.retrieve(pricingPlanIds.yearly.ultra),
  ]);

  return {
    pro: {
      monthly: toPlainPriceObject(proMonthly),
      yearly: toPlainPriceObject(proYearly),
    },
    ultra: {
      monthly: toPlainPriceObject(ultraMonthly),
      yearly: toPlainPriceObject(ultraYearly),
    },
  };
}

// Bu fonksiyon sunucuda çalışarak kullanıcının mevcut abonelik durumunu çeker
async function getUserSubscription(userId: string) {
  if (!userId) return null;

  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("plan_id, status")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"]) // Sadece aktif veya deneme aboneliklerini dikkate al
    .single();

  if (error || !subscription) return null;
  return subscription;
}

// Ana sayfa bileşeni (Server Component)
export default async function PricingPage() {
  const [session, pricingData] = await Promise.all([
    getServerSession(authOptions),
    getPricingData(),
  ]);

  const userId = (session?.user as any)?.id;
  const subscription = await getUserSubscription(userId);

  // Tüm verileri client component'e prop olarak gönder
  return (
    <PricingClientPage
      user={session?.user}
      pricingData={pricingData}
      subscription={subscription}
    />
  );
}
