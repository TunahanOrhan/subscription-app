import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

// ID'leri bir yerden import etmek daha temiz bir çözüm olabilir
const ULTRA_PLANS = ["price_1S0fL1CufRmbA5zK5QFnS5du", "price_1S0fLNCufRmbA5zKbgm5tBgX"];

export default async function UltraContentPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?redirect=/ultra-content");
  }

  const userPlan = (session.user as any)?.planId;
  const userHasAccess = ULTRA_PLANS.includes(userPlan);

  if (!userHasAccess) {
    redirect("/pricing?error=ultra_required");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-purple-600">✨ Ultra Seviye İçerik ✨</h1>
      <p className="mt-4">Harika! Bu sayfayı görüyorsanız, en üst paket olan Ultra&apos;ya sahipsiniz.</p>
      <div className="mt-6 p-6 bg-purple-50 rounded-lg border border-purple-200">
        <h2 className="text-xl font-semibold">Çok Özel Ultra Özelliği</h2>
        <p className="mt-2">Bu alanda sadece Ultra üyelerine özel araçlar ve özellikler yer alacaktır...</p>
      </div>
    </div>
  );
}