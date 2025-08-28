"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { CheckCircle2 } from "lucide-react";

// Bu, sunucudan gelen verilerin tip tanımlamasıdır.
type Price = {
  id: string;
  unit_amount: number | null;
  currency: string;
};

type PricingData = {
  pro: { monthly: Price; yearly: Price };
  ultra: { monthly: Price; yearly: Price };
};

type Subscription = {
  plan_id: string;
  status: string;
} | null;

type User =
  | {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    }
  | undefined;

// Bileşenin alacağı propların arayüzü
interface PricingClientPageProps {
  user: User;
  pricingData: PricingData;
  subscription: Subscription;
}

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

// Fiyatı formatlayan yardımcı fonksiyon (ör: 1000 -> $10.00)
const formatPrice = (amount: number | null, currency: string) => {
  if (amount === null) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount / 100);
};

export default function PricingClientPage({
  user,
  pricingData,
  subscription,
}: PricingClientPageProps) {
  const [isYearly, setIsYearly] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const router = useRouter();

  const handleSubscribe = async (priceId: string) => {
    if (!user) {
      router.push("/login?redirect=/pricing");
      return;
    }
    setLoadingPlan(priceId);
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      if (!response.ok) throw new Error("API request failed.");
      const { sessionId } = await response.json();
      const stripe = await stripePromise;
      if (!stripe) throw new Error("Stripe could not be loaded.");
      await stripe.redirectToCheckout({ sessionId });
    } catch (error) {
      console.error("Subscription error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlanId = subscription?.plan_id;

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8">
      <h1 className="text-4xl font-bold mb-4">Size Uygun Planı Seçin</h1>
      <p className="text-muted-foreground mb-8">
        İstediğiniz zaman planınızı değiştirebilir veya iptal edebilirsiniz.
      </p>

      <div className="flex items-center space-x-2 mb-12">
        <Label htmlFor="billing-cycle">Aylık</Label>
        <Switch
          id="billing-cycle"
          checked={isYearly}
          onCheckedChange={setIsYearly}
        />
        <Label htmlFor="billing-cycle">
          Yıllık{" "}
          <span className="text-green-600 font-semibold">(Tasarruf Edin)</span>
        </Label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        {/* Ücretsiz Plan */}
        <Card className={!currentPlanId ? "border-2 border-blue-500" : ""}>
          <CardHeader>
            <CardTitle>Ücretsiz</CardTitle>
            <p className="text-2xl font-bold">$0</p>
            <p className="text-sm text-muted-foreground">7 günlük deneme</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="list-disc list-inside text-sm">
              <li>Temel Özellikler</li>
            </ul>
            {!currentPlanId && (
              <Button
                className="w-full mt-4 flex items-center gap-2"
                variant="outline"
                disabled
              >
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Mevcut Planınız
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Pro & Ultra Planları */}
        {([pricingData.pro, pricingData.ultra] as const).map((plan, index) => {
          const planName = index === 0 ? "Pro" : "Ultra";
          const price = isYearly ? plan.yearly : plan.monthly;
          const isCurrentPlan = currentPlanId === price.id;

          return (
            <Card
              key={planName}
              className={isCurrentPlan ? "border-2 border-blue-500" : ""}
            >
              <CardHeader>
                <CardTitle>{planName}</CardTitle>
                <p className="text-2xl font-bold">
                  {formatPrice(price.unit_amount, price.currency)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isYearly ? "yıllık" : "aylık"}
                </p>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside text-sm">
                  <li>Tüm ücretsiz özellikler</li>
                  <li>Ek Özellik A</li>
                  <li>Ek Özellik B</li>
                </ul>
                <Button
                  className="w-full mt-4"
                  onClick={() => handleSubscribe(price.id)}
                  disabled={loadingPlan === price.id || isCurrentPlan}
                >
                  {isCurrentPlan ? (
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" /> Mevcut Planınız
                    </span>
                  ) : loadingPlan === price.id ? (
                    "Yönlendiriliyor..."
                  ) : (
                    `${planName} Planına Geç`
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
