import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// Supabase'i admin yetkileriyle başlatıyoruz
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = (await headers()).get("Stripe-Signature") as string;

  let event: Stripe.Event;

  // 1. Gelen isteğin gerçekten Stripe'tan geldiğini doğrula
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (!session.subscription) {
          throw new Error(
            "Checkout session completed without a subscription ID."
          );
        }

        // --- ANA DEĞİŞİKLİK BURADA ---
        // Aboneliği çekerken, en son faturasını da ("latest_invoice")
        // getirmesini istiyoruz. Bu, bize kesin tarih bilgisini verir.
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string,
          { expand: ["latest_invoice"] } // BU SATIR EKLENDİ
        );

        await updateSubscription(subscription);
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await updateSubscription(subscription);
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice: any = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            invoice.subscription as string
          );
          await updateSubscription(subscription);
        }
        break;
      }

      default:
      // console.log(`Unhandled event type ${event.type}`);
    }
  } catch (error: any) {
    console.error(`Webhook handler for ${event.type} failed:`, error.message);
    return new NextResponse(
      JSON.stringify({ error: `Webhook handler failed: ${error.message}` }),
      { status: 500 }
    );
  }

  // 3. Stripe'a "İsteği aldım, her şey yolunda" mesajını gönder
  return new NextResponse(JSON.stringify({ received: true }), { status: 200 });
}

// Veritabanı güncelleme işlemini yapan yardımcı fonksiyon
async function updateSubscription(subscription: Stripe.Subscription | any) {
  const customerId = subscription.customer as string;

  // Stripe customer ID'sinden bizim user ID'mizi bul
  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .single();

  if (error || !profile) {
    console.error(
      "Webhook: Customer ID ile eşleşen profil bulunamadı",
      customerId
    );
    return;
  }

  const userId = profile.id;

  // Basit ve doğrudan veri objesi. Gelen neyse onu yazar.
  const subscriptionData = {
    user_id: userId,
    plan_id: subscription.items.data[0].price.id,
    status: subscription.status,
    trial_end: subscription.trial_end
      ? new Date(subscription.trial_end * 1000).toISOString()
      : null,
    current_period_end: subscription.current_period_end
      ? new Date(subscription.current_period_end * 1000).toISOString()
      : null,
  };

  const { error: dbError } = await supabaseAdmin
    .from("subscriptions")
    .upsert(subscriptionData, { onConflict: "user_id" });

  if (dbError) {
    console.error("Webhook: Subscription güncelleme hatası", dbError);
  } else {
    console.log(
      `Subscription güncellendi: User ${userId}, Status ${subscription.status}`
    );
  }
}
