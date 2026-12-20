"use client";

import type { DictKey } from "@/lib/i18n";
import { useT } from "@/lib/i18n";

// サーバーコンポーネント内でワンワードだけ翻訳したい箇所用の汎用クライアント部品。
export default function Tr({
  k,
  vars,
}: {
  k: DictKey;
  vars?: Record<string, string | number>;
}) {
  const t = useT();
  return <>{t(k, vars)}</>;
}
