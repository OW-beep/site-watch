import Link from "next/link";

export const metadata = { title: "シート・ツール", description: "印刷して使える稽古シートと、判断軸×重みの比較ツール、用語集をまとめたページです。" };

const ITEMS = [
  { href: "/sheets", title: "印刷して使う稽古シート", desc: "書き出しメモ、7ステップ、判断軸×重み表、読書ノート、書籍シート、モメごとを解くシート、なぜなぜシート、連想シートなど。A4で印刷できます。" },
  { href: "/tools/hikaku", title: "判断軸×重みの比較ツール", desc: "候補を点数にして比べます。引っ越し先、ノート、家電選びに。入力内容は保存されません。" },
  { href: "/tools/ai-shiwake", title: "AIに任せる/残す 仕分けツール", desc: "作業を3つの質問で仕分けます。AIとの付き合い方の目安が出ます。入力内容は保存されません。" },
  { href: "/tools/datsudeji-check", title: "脱デジ度チェック", desc: "10の質問で、デジタルの使い方のクセを診断します。結果に合わせて、おすすめの稽古を案内します。入力内容は保存されません。" },
  { href: "/tools/jitou-score", title: "地頭スコア診断", desc: "日常の14の場面で、思考の7手順の癖と強みを診断します。やや厳しめの採点で、白帯から初段までの判定が出ます。結果はSNSで共有できます。入力内容は保存されません。" },
  { href: "/tools/datsu-digi-game-okiba.html", title: "頭の体操ゲーム置き場", desc: "ルールがひとつ多い、3本の頭の体操ゲーム。たして10、共通点さがし、MECEにできるか。1回で終わるので、気軽にどうぞ。" },
  { href: "/tools/gaisan-drill.html", title: "概算ドリル", desc: "買い物の合計を100円単位の概算で当てる10問のドリル。レジ前で予算を見張る練習です。紙でもできます。" },
  { href: "/glossary", title: "用語集", desc: "MECE、フェルミ推定、仮説など、記事に出てくる言葉をやさしく説明します。" },
];

export default function ResourcesPage() {
  return (
    <main className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="font-display text-4xl"><span className="marker">シート・ツール</span></h1>
      <p className="mt-4 mb-8 text-sm leading-loose">紙とペンで稽古するための道具を、無料で用意しています。</p>
      <ul className="grid md:grid-cols-2 gap-6">
        {ITEMS.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="fuda block p-5 h-full">
              <span className="font-hand font-semibold text-lg block mb-2">{i.title}</span>
              <span className="text-sm leading-relaxed text-sumi-soft">{i.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
