import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

// Kendi Stripe Fiyat ID'lerinizi buraya girin
const PRO_PLANS = [
  "price_1S0fJLCufRmbA5zKwn99t1fW",
  "price_1S0fKaCufRmbA5zK61vaIUqp",
];
const ULTRA_PLANS = [
  "price_1S0fL1CufRmbA5zK5QFnS5du",
  "price_1S0fLNCufRmbA5zKbgm5tBgX",
];

export default async function ProContentPage() {
  const session = await getServerSession(authOptions);

  // 1. Giriş yapmış mı?
  if (!session) {
    redirect("/login?redirect=/pro-content");
  }

  // 2. Gerekli plana sahip mi?
  const userPlan = (session.user as any)?.planId;
  const userHasAccess =
    PRO_PLANS.includes(userPlan) || ULTRA_PLANS.includes(userPlan);

  if (!userHasAccess) {
    // Eğer yetkisi yoksa, fiyatlandırma sayfasına bir mesajla yönlendir.
    redirect("/pricing?error=pro_required");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-600">Pro Seviye İçerik</h1>
      <p className="mt-4">
        Tebrikler! Bu sayfayı görüyorsanız, Pro veya daha üstü bir pakete
        sahipsiniz demektir.
      </p>
      <div className="mt-6 p-6 bg-gray-100 rounded-lg">
        <h2 className="text-xl font-semibold">Özel Pro Makalesi</h2>
        <p className="mt-2">
          Bu alanda sadece Pro ve Ultra üyelerine özel içerikler yer
          alacaktır...
        </p>
      </div>
    </div>
  );
}
