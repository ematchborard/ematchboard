// PandaScoreの一時的な取得失敗(429/5xx等、本物の404ではない)時に出す案内。
// ここは「ページが存在しない」わけではないので notFound() は呼ばない
// (呼ぶとGooglebotがインデックスから外してしまう)。
// data-em-unavailable属性は custom-worker.ts がこの応答本文から「本当は
// 一時的な取得失敗であって200を返すべきでない」ことを検知するためのマーカー。
// Next.jsのpage.tsxからは任意のHTTPステータスを直接返す手段が無いため
// (notFound()=404/redirect()=3xx以外は無い)、Worker側で本文を見て
// 503+Retry-Afterに書き換える(見た目のテキストに依存させないためdata属性にする)
export default function UpstreamUnavailable() {
  return (
    <p
      data-em-unavailable="1"
      className="rounded-xl border border-border-subtle bg-surface px-4 py-10 text-center text-sm text-muted"
    >
      データの取得に失敗しました。しばらくしてからもう一度お試しください。
    </p>
  );
}
