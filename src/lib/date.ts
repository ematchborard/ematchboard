// クライアント側の日付ユーティリティ(ユーザーが選んだタイムゾーン基準)。
//
// 「今日」の区切りなど日付バケツ分けに使う値は、実際の絶対時刻(エポックms)
// ではなく、"UTC getterで壁時計の年月日を読める値" という独自の表現
// (このファイル内では「zoned値」と呼ぶ)で統一して扱う。例えば東京time zoneを
// 選んでいる場合、ある試合の開始時刻(実エポック)をtoZoned()に通すと、
// .getUTCHours()などで「東京での時刻」がそのまま読める値が返る。
// zoned値どうしは安全に比較・減算できるが、実エポックと混ぜて比較しないこと。
//
// 表示時の注意: zoned値をIntl.DateTimeFormatでフォーマットするときは、
// 二重にタイムゾーン変換されないよう timeZone:"UTC" を指定する
// (zoned値はすでに目的のタイムゾーンの壁時計をUTC成分として持っているため)。

export const DAY_MS = 86_400_000;

export function toZoned(date: Date, timeZone: string): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return new Date(
    Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour"),
      get("minute"),
      get("second")
    )
  );
}

// 指定タイムゾーンでの、その瞬間を含む日の0時(zoned値)
export function localDayStart(date: Date, timeZone: string): number {
  const z = toZoned(date, timeZone);
  return Date.UTC(z.getUTCFullYear(), z.getUTCMonth(), z.getUTCDate());
}

// zoned値(実エポックdateを指定タイムゾーンで見た日付) → "YYYY-MM-DD"
export function toDateStr(ms: number, timeZone: string): string {
  const z = toZoned(new Date(ms), timeZone);
  const mm = String(z.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(z.getUTCDate()).padStart(2, "0");
  return `${z.getUTCFullYear()}-${mm}-${dd}`;
}

// "YYYY-MM-DD" → localDayStart()と同じ世界のzoned値 (不正なら null)
export function parseDateStr(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(t) ? t : null;
}
