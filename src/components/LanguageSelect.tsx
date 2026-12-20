"use client";

import { LANGS, useLanguage } from "@/lib/follow";
import { useT } from "@/lib/i18n";

// ヘッダーの言語セレクター。サイトの表示言語を切り替える(2026-12-20までは
// 「地域に近い大会を上位表示する」だけの設定だったが、emb_brand3の指示で
// UI文言の翻訳も担うようになった。大会の地域優先表示は引き続き効く)。

export default function LanguageSelect() {
  const { ready, lang, setLang } = useLanguage();
  const t = useT();

  return (
    <select
      aria-label="Language"
      title={t("languageSelectTitle")}
      value={ready ? lang : "en"}
      onChange={(e) => setLang(e.target.value)}
      className="h-11 min-w-11 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs font-medium text-muted outline-none transition-colors hover:text-foreground"
    >
      {LANGS.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
