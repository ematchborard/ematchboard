import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { getRunningSeries } from "@/lib/featured";
import GameSearch from "@/components/GameSearch";
import GameSidebar from "@/components/GameSidebar";
import GameTabs from "@/components/GameTabs";
import HtmlLangSync from "@/components/HtmlLangSync";
import LanguageSelect from "@/components/LanguageSelect";
import SettingsMenu from "@/components/SettingsMenu";
import SiteFooter from "@/components/SiteFooter";
import ThemeToggle from "@/components/ThemeToggle";
import TimezoneSelect from "@/components/TimezoneSelect";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://ematchboard.com"),
  title: "eMATCH BOARD — Esports Schedules & Results",
  description:
    "Match schedules, live status and results for VALORANT, League of Legends, CS2 and more esports — tournaments, brackets and rosters in your local timezone.",
  openGraph: {
    title: "eMATCH BOARD — Esports Schedules & Results",
    description:
      "All esports schedules in one place. VALORANT, LoL, CS2, Dota 2 and more — in your local timezone.",
    siteName: "eMATCH BOARD",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "eMATCH BOARD — Esports Schedules & Results",
    description:
      "All esports schedules in one place. VALORANT, LoL, CS2, Dota 2 and more — in your local timezone.",
  },
  // ルートの既定値(ホーム用)。個別ページはそれぞれのgenerateMetadataで上書きする
  alternates: { canonical: "/" },
  verification: {
    google: "5XCLyjKuD-EoH4Q1N4um_HDpPa5obmnduKGMAzHOiko",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 開催中(tier s/a)の大会一覧。サイドバー/モバイルタブで共有するため
  // layout側で1回だけ取得する(pandascore.ts側のキャッシュが効くので軽い)
  const runningSeries = await getRunningSeries().catch(() => []);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* ライトモード選択済みのユーザーで、描画前にテーマを適用(チラつき防止) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("esports-mob:theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`,
          }}
        />
        {/* 選択済みの言語で、描画前に<html lang>を適用(読み上げ・SEO用、チラつき防止) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var l=localStorage.getItem("esports-mob:lang");if(l)document.documentElement.lang=l}catch(e){}`,
          }}
        />
        <HtmlLangSync />
        <header className="sticky top-0 z-10 border-b border-border-subtle bg-background/90 backdrop-blur">
          <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-3 md:pb-4">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                prefetch={false}
                className="relative inline-block shrink-0 text-lg font-black tracking-[-0.5px]"
              >
                <span className="text-accent">e</span>MATCH BOARD
                <span
                  className="logo-dot absolute -top-0.5 -right-1.5 h-[7px] w-[7px] rounded-full"
                  aria-hidden
                />
              </Link>
              <div className="hidden w-48 md:block">
                <GameSearch />
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden items-center gap-2 md:flex">
                  <LanguageSelect />
                  <TimezoneSelect />
                  <ThemeToggle />
                </div>
                <div className="md:hidden">
                  <SettingsMenu />
                </div>
              </div>
            </div>
            {/* スマホ幅では検索ボックスも専用の行にする(タイトル行が窮屈になるため) */}
            <div className="mt-3 md:hidden">
              <GameSearch />
            </div>
            {/* スマホ幅ではサイドバーの代わりにタブでゲーム切替 */}
            <div className="md:hidden">
              <GameTabs runningSeries={runningSeries} />
            </div>
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-5xl flex-1 items-start gap-6 px-4 py-6">
          <aside className="hidden w-56 shrink-0 md:block">
            <GameSidebar runningSeries={runningSeries} />
          </aside>
          <main className="min-w-0 max-w-2xl flex-1">{children}</main>
        </div>
        {/* Cloudflare Web Analytics (Cookie不使用のアクセス解析) */}
        {process.env.NODE_ENV === "production" && (
          <Script
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon='{"token": "ee9ceef6506a4c269589b76da9f9c0bb"}'
            strategy="afterInteractive"
          />
        )}
        <SiteFooter />
      </body>
    </html>
  );
}
