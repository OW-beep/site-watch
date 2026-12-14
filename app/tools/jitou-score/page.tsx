import Link from "next/link";
import JitouScore from "@/components/JitouScore";

export const metadata = {
  title: "地頭スコア診断",
  description: "日常の14の場面で、思考の7手順(問う・前提を置く・当たりを付ける・集める・分けて比べる・決めて出す・ずれを記録する)の癖と強みが分かる自己診断です。やや厳しめの採点で、白帯から初段までの判定が出ます。結果はSNSで共有できます。入力内容は保存されません。",
};

export default function Page() {
  return (
    <main className="max-w-3xl mx-auto px-5 py-12">
      <h1 className="font-display text-4xl"><span className="marker">地頭スコア診断</span></h1>
      <p className="mt-4 text-sm leading-loose">
        日常の14の場面で、「自分はどう考えるか」を選んでください。答えが1つに決まるクイズではなく、
        思考の7手順(問う→前提・目的・定義を置く→当たりを付ける→集める→分けて比べる→決めて出す→ずれを記録する)の
        どこが強く、どこに癖があるかを見る診断です。
      </p>
      <p className="mt-3 text-sm leading-loose">
        採点は<strong>やや厳しめ</strong>です。高得点はなかなか出ません。結果は100点満点のスコアと、
        白帯・黄帯・緑帯・青帯・黒帯・初段の判定で出ます。点数は優劣ではなく、今の考え方の癖を知るためのもので、ランキングは付けていません。
        結果はテキストや画像で、SNSに共有できます。
      </p>
      <p className="mt-3 mb-8 text-sm leading-loose">
        既存の<Link href="/tools/datsudeji-check" className="underline font-bold">脱デジ度チェック</Link>は「デジタルの使い方のクセ」を見る診断で、
        こちらは「考える進め方の癖」を見る診断です。入力した内容は、この画面の中だけで処理され、保存・送信されません。
      </p>
      <JitouScore />
      <p className="mt-10 text-sm leading-loose">
        診断の土台になっている進め方は、<Link href="/posts/shiko-7tejun" className="underline font-bold">考える進め方は7つの手順:福袋の損得を例に</Link>で読めます。
        紙とペンで練習する道具は<Link href="/resources" className="underline font-bold">シート・ツール</Link>にあります。
      </p>
    </main>
  );
}
