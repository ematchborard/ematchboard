"use client";

import { useEffect } from "react";
import { useLanguage } from "@/lib/follow";

// <html lang>を選んだ言語に同期する(SEO・読み上げのため)。
// 描画前の反映はlayout.tsxのインラインスクリプト(アンチフリッカー)が担当し、
// ここは言語セレクトの変更をリロードなしで反映する側。

export default function HtmlLangSync() {
  const { ready, lang } = useLanguage();
  useEffect(() => {
    if (ready) document.documentElement.lang = lang;
  }, [ready, lang]);
  return null;
}
