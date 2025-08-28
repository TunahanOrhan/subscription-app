import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Bu sayfaya sadece sunucu tarafında erişeceğimiz için admin client'ı kullanabiliriz
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Stripe'taki Fiyat ID'lerimizi daha okunaklı isimlere çevirelim
const PLAN_NAMES: { [key: string]: string } = {
  price_1S0fJLCufRmbA5zKwn99t1fW: "Pro Plan (Aylık)", // KENDİ FİYAT ID'LERİNLE DEĞİŞTİR
  price_1S0fKaCufRmbA5zK61vaIUqp: "Pro Plan (Yıllık)",
  price_1S0fL1CufRmbA5zK5QFnS5du: "Ultra Plan (Aylık)",
  price_1S0fLNCufRmbA5zKbgm5tBgX: "Ultra Plan (Yıllık)",
  free: "Ücretsiz Deneme",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Kullanıcı giriş yapmamışsa, login sayfasına yönlendir
  if (!session?.user) {
    redirect("/login?redirect=/dashboard");
  }

  const userId = (session.user as any).id;

  // Kullanıcının abonelik bilgisini veritabanından çek
  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error || !subscription) {
    return <div>Abonelik bilgisi bulunamadı veya bir hata oluştu.</div>;
  }

  const planName = PLAN_NAMES[subscription.plan_id] || "Bilinmeyen Plan";
  // Bu kod genellikle doğrudur, eğer veritabanında tarih doğru formatta ise.

  let displayDateLabel = "Bir Sonraki Fatura Tarihi:";
  let displayDateValue: string | null = null;

  if (subscription.status === "trialing" && subscription.trial_end) {
    displayDateLabel = "Deneme Bitiş Tarihi:";
    displayDateValue = new Date(subscription.trial_end).toLocaleDateString(
      "tr-TR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );
  } else if (
    subscription.status === "active" &&
    subscription.current_period_end
  ) {
    displayDateLabel = "Bir Sonraki Fatura Tarihi:";
    displayDateValue = new Date(
      subscription.current_period_end
    ).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6">Kullanıcı Paneli</h1>
      <Card>
        <CardHeader>
          <CardTitle>Abonelik Bilgileriniz</CardTitle>
          <CardDescription>
            Mevcut planınızı ve faturalandırma detaylarınızı burada
            görebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Mevcut Plan:</span>
            <span className="font-semibold">{planName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Durum:</span>
            <Badge
              variant={
                subscription.status === "active" ||
                subscription.status === "trialing"
                  ? "default"
                  : "destructive"
              }
              className="capitalize"
            >
              {subscription.status}
            </Badge>
          </div>
          {displayDateValue && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">{displayDateLabel}</span>
              <span className="font-semibold">{displayDateValue}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
