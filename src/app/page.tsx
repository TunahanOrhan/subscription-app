import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertTriangle,
  CreditCard,
  UserPlus,
  LayoutDashboard,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center py-12 px-4 md:px-6">
      {/* Üst Bilgilendirme Alanı */}
      <Alert
        variant="default"
        className="mb-12 max-w-4xl bg-yellow-50 border-yellow-300"
      >
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertTitle className="font-bold text-yellow-800">
          Bilgilendirme
        </AlertTitle>
        <AlertDescription className="text-yellow-700">
          Bu proje, Next.js, NextAuth, Supabase ve Stripe kullanılarak
          oluşturulmuş bir öğrenme ve demonstrasyon projesidir. Gerçek bir ödeme
          alınmaz, tüm süreç test modunda çalışmaktadır.
        </AlertDescription>
      </Alert>

      {/* Ana Başlık */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter">
          Next.js & Stripe Abonelik Test Projesi
        </h1>
        <p className="max-w-2xl mx-auto mt-4 text-gray-500 md:text-xl">
          Aşağıdaki adımları takip ederek kullanıcı kaydı, abonelik seçimi ve
          yetkilendirme gibi özellikleri test edebilirsiniz.
        </p>
      </div>

      {/* Ana İçerik: Test Kartı ve Adımlar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* SOL TARAF: Stripe Test Kartı Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="text-blue-500" />
              Stripe Test Kart Bilgileri
            </CardTitle>
            <CardDescription>
              Ödeme adımında aşağıdaki bilgileri kullanın.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
              <span className="text-gray-600 font-medium">Kart Numarası:</span>
              <code className="px-2 py-1 bg-gray-200 rounded text-gray-800 font-mono">
                4242 4242 4242 4242
              </code>
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
              <span className="text-gray-600 font-medium">
                Son Kullanma Tarihi:
              </span>
              <span className="font-mono">
                Gelecekteki herhangi bir tarih (örn: 12/34)
              </span>
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
              <span className="text-gray-600 font-medium">CVV:</span>
              <span className="font-mono">
                Rastgele 3 haneli bir sayı (örn: 123)
              </span>
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
              <span className="text-gray-600 font-medium">Ad Soyad:</span>
              <span className="font-mono">Herhangi bir isim</span>
            </div>
          </CardContent>
        </Card>

        {/* SAĞ TARAF: Test Adımları */}
        <Card>
          <CardHeader>
            <CardTitle>Uygulama Nasıl Test Edilir?</CardTitle>
            <CardDescription>
              Abonelik akışını test etmek için bu adımları izleyin.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ol className="list-decimal list-inside space-y-3">
              <li className="flex items-start gap-3">
                <UserPlus className="h-5 w-5 mt-0.5 text-green-600 flex-shrink-0" />
                <span>
                  Yeni bir hesap oluşturarak başlayın.{" "}
                  <Link
                    href="/register"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Kayıt ol
                  </Link>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CreditCard className="h-5 w-5 mt-0.5 text-green-600 flex-shrink-0" />
                <span>
                  <Link
                    href="/pricing"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Fiyatlandırma sayfasını
                  </Link>{" "}
                  ziyaret edin ve bir Pro ya da Ultra plan seçin.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <LayoutDashboard className="h-5 w-5 mt-0.5 text-green-600 flex-shrink-0" />
                <span>
                  Stripe ödeme sayfasında test kartı bilgilerini girerek
                  ödemeyi tamamlayın.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 mt-0.5 text-green-600 flex-shrink-0" />
                <span>
                  Dashboard&apos;a yönlendirildiğinizde, yeni aboneliğinizin aktif
                  olduğunu doğrulayın ve yetkinize göre açılan yeni içerik
                  linklerini (örn: Pro İçerik) Navbar&apos;da kontrol edin.
                </span>
              </li>
            </ol>
          </CardContent>
        </Card>
      </div>

      {/* Alt Harekete Geçirici Buton */}
      <div className="mt-12">
        <Link href="/pricing">
          <Button size="lg">Hemen Test Etmeye Başla</Button>
        </Link>
      </div>
    </div>
  );
}
