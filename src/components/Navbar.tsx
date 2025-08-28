"use client";

import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { usePathname } from "next/navigation"; // Aktif yolu almak için import et
import { useRouter } from "next/navigation"; // Yönlendirme için
import { Zen_Loop } from "next/font/google";

const zenLoop = Zen_Loop({
  variable: "--font-zen-loop",
  subsets: ["latin"],
  weight: ["400"],
});

export default function Navbar() {
  const { data: session, status } = useSession();
  const isLoading = status === "loading";
  const pathname = usePathname(); // Mevcut sayfanın yolunu al
  const router = useRouter();

  // Linkler için stil tanımlaması
  const linkStyles =
    "text-sm font-medium text-gray-600 transition-colors hover:text-gray-900";
  const activeLinkStyles = "text-gray-900 font-semibold";

  const PRO_PLANS = [
    "price_1S0fJLCufRmbA5zKwn99t1fW",
    "price_1S0fKaCufRmbA5zK61vaIUqp",
  ];
  const ULTRA_PLANS = [
    "price_1S0fL1CufRmbA5zK5QFnS5du",
    "price_1S0fLNCufRmbA5zKbgm5tBgX",
  ];

  const userPlan = (session?.user as any)?.planId;
  const hasProAccess =
    PRO_PLANS.includes(userPlan) || ULTRA_PLANS.includes(userPlan);
  const hasUltraAccess = ULTRA_PLANS.includes(userPlan);

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center p-4">
        {/* BÖLÜM 1: Sol Taraf (Logo) */}
        <Link href="/" className="text-2xl font-bold">
          Sub
        </Link>

        {/* BÖLÜM 2: Orta Taraf (Navigasyon Linkleri) */}
        {/* Mobil cihazlarda gizle, orta boy ekranlarda ve üstünde göster */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className={`${linkStyles} ${
              pathname === "/" ? activeLinkStyles : ""
            }`}
          >
            Home
          </Link>
          <Link
            href="/pricing"
            className={`${linkStyles} ${
              pathname === "/pricing" ? activeLinkStyles : ""
            }`}
          >
            Fiyatlandırma
          </Link>
          {/* Sadece giriş yapmış kullanıcılar dashboard'u görebilsin */}
          {session && (
            <Link
              href="/dashboard"
              className={`${linkStyles} ${
                pathname === "/dashboard" ? activeLinkStyles : ""
              }`}
            >
              Dashboard
            </Link>
          )}

          {/* Sadece Pro veya Ultra plana sahip olanlar görsün */}
          {hasProAccess && (
            <Link
              href="/pro-content"
              className={`${linkStyles} ${
                pathname === "/pro-content" ? activeLinkStyles : ""
              }`}
            >
              Pro İçerik
            </Link>
          )}

          {/* Sadece Ultra plana sahip olanlar görsün */}
          {hasUltraAccess && (
            <Link
              href="/ultra-content"
              className={`${linkStyles} ${
                pathname === "/ultra-content" ? activeLinkStyles : ""
              }`}
            >
              Ultra İçerik
            </Link>
          )}
        </div>

        {/* BÖLÜM 3: Sağ Taraf (Kullanıcı Menüsü / Giriş Butonları) */}
        <div className="flex items-center gap-4">
          {isLoading ? (
            <div className="w-24 h-10 bg-gray-200 animate-pulse rounded-md"></div>
          ) : session ? (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar>
                  <AvatarImage src={session.user?.image ?? ""} />
                  <AvatarFallback>
                    {session.user?.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Hesabım</DropdownMenuLabel>
                <DropdownMenuItem>
                  {session.user?.name ?? session.user?.email}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => router.push("/dashboard")}>
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => signOut()}>
                  Çıkış Yap
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button variant="ghost" onClick={() => router.push("/login")}>
                Giriş Yap
              </Button>
              <Button onClick={() => router.push("/register")}>Kayıt Ol</Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
