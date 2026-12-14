"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";

// 地頭スコア診断:思考の7手順を軸に、日常の場面での「考え方の選び方」の傾向を見る自己診断です。
// 答えが1つに決まるクイズではありません。型が効く選び方に寄せて配点し、採点はやや厳しめです。
// 点数は優劣ではなく、今の癖を知るためのものです。ランキングはありません。

type Axis = { label: string; desc: string; link: [string, string] };

const AXES: Axis[] = [
  { label: "問う", desc: "何を決めるのかを言葉にする", link: ["/posts/toi-no-tatekata", "質問が思いつかない人のための、問いの立て方"] },
  { label: "前提・目的・定義を置く", desc: "何を正しいとして進めるかを先に決める", link: ["/posts/zentei-mokuteki-teigi", "前提と目的と定義を先に置く考え方"] },
  { label: "当たりを付ける", desc: "集める前に、幅で予想を置く", link: ["/posts/sakini-yoso-1pun", "「先に予想」を1分書くだけの稽古"] },
  { label: "集める", desc: "足りないものだけを絞ってそろえる", link: ["/posts/setsumei-shitsumon-kata", "説明をそのまま受け取らない考え方:後悔しないための質問の型"] },
  { label: "分けて比べる", desc: "因子に分け、数字にして、境目を出す", link: ["/posts/inshi-ni-wakete-kuraberu", "比べるときは、因子に分けて数字で見る考え方"] },
  { label: "決めて出す", desc: "結論を一文で言い、行動に移す", link: ["/posts/kangaeru-hayasa", "考えを速くする3つの持ち物"] },
  { label: "ずれを記録する", desc: "予想と結果の差を残し、次の精度を上げる", link: ["/posts/shiko-7tejun", "考える進め方は7つの手順"] },
];

type Choice = { text: string; pts: number };
type Question = { axis: number; scene: string; choices: Choice[] };

// 各軸2問、計14問。配点は型が効く選び方ほど高く、変換も厳しめです。
const QUESTIONS: Question[] = [
  { axis: 0, scene: "会議で「売上を上げよう」と言われました。まず何をしますか?", choices: [
    { text: "売上の内訳の数字を集め始める", pts: 2 },
    { text: "何を、どれだけ上げるのか。決めることを言葉にする", pts: 3 },
    { text: "とりあえず施策のアイデアを出す", pts: 1 },
    { text: "様子を見て、誰かが動くのを待つ", pts: 0 },
  ]},
  { axis: 0, scene: "なんとなく家計が苦しい気がします。最初の一手は?", choices: [
    { text: "節約術を検索する", pts: 1 },
    { text: "気のせいだと思って過ごす", pts: 0 },
    { text: "「何を変えたいのか」を一文で書く", pts: 3 },
    { text: "家計簿アプリを開いて、眺めてみる", pts: 2 },
  ]},
  { axis: 1, scene: "定価2万円分が1万円の福袋を見つけました。買う前に考えるのは?", choices: [
    { text: "半額だから得だと思って買う", pts: 0 },
    { text: "自分が使う分はどれくらいか、前提を置く", pts: 3 },
    { text: "定価の合計で得かどうかを決める", pts: 1 },
    { text: "開ける楽しさにいくら払えるか、先に決める", pts: 2 },
  ]},
  { axis: 1, scene: "「習い事は必要か」と聞かれました。どう答えますか?", choices: [
    { text: "月謝の金額を調べる", pts: 2 },
    { text: "必要だと思うか、思わないかで即答する", pts: 0 },
    { text: "周りの家庭がどうしているか聞く", pts: 1 },
    { text: "何のための習い事か、目的を分けてから答える", pts: 3 },
  ]},
  { axis: 2, scene: "スーパーで買い物中です。レジに行く前に、合計をどうしますか?", choices: [
    { text: "ざっくり合計を予想してからレジへ行く", pts: 3 },
    { text: "予想はせず、レジの表示で知る", pts: 1 },
    { text: "何も考えずに並ぶ", pts: 0 },
    { text: "1円単位まで暗算しようとする", pts: 2 },
  ]},
  { axis: 2, scene: "旅行の総額を見積もる場面です。まずどうしますか?", choices: [
    { text: "全項目を正確に調べてから合計する", pts: 1 },
    { text: "行ってから考える", pts: 0 },
    { text: "似た旅行の金額を思い出し、そこから比べる", pts: 2 },
    { text: "「だいたいこのくらい」と、幅で当たりを付ける", pts: 3 },
  ]},
  { axis: 3, scene: "冷蔵庫を買います。店員の説明を聞いたあと、どうしますか?", choices: [
    { text: "説明をそのまま受け取って決める", pts: 0 },
    { text: "口コミを全部読む", pts: 1 },
    { text: "自分の使い方の前提に合うか、質問する", pts: 3 },
    { text: "他の機種と比べる表を作る", pts: 2 },
  ]},
  { axis: 3, scene: "調べものをするときの進め方は?", choices: [
    { text: "関係ありそうなものを、全部集める", pts: 1 },
    { text: "予想を置いてから、足りない分だけ調べる", pts: 3 },
    { text: "最初に見つけた答えで決める", pts: 0 },
    { text: "結論を左右する情報だけに絞って集める", pts: 2 },
  ]},
  { axis: 4, scene: "ポイント10%還元と10%値引き。同じ1万円の買い物なら、どう考えますか?", choices: [
    { text: "同じ10%だから、同じだと思う", pts: 0 },
    { text: "ポイントの方がお得な気がする", pts: 1 },
    { text: "比べる土台が違うので、実質いくら得か数字で比べる", pts: 3 },
    { text: "ポイントを使う予定があるかで考える", pts: 2 },
  ]},
  { axis: 4, scene: "引っ越し先を2つで迷っています。比べ方は?", choices: [
    { text: "家賃の安い方に決める", pts: 1 },
    { text: "条件を因子に分けて、重みを付けて点数で比べる", pts: 3 },
    { text: "迷ったまま、期限まで決めない", pts: 0 },
    { text: "家賃の差×住む年数で、総額を比べる", pts: 2 },
  ]},
  { axis: 5, scene: "判断材料が7割そろいました。締切は明日です。どうしますか?", choices: [
    { text: "残り3割がそろうまで待つ", pts: 1 },
    { text: "誰かに決めてもらう", pts: 0 },
    { text: "前提を言葉にして決め、結論を一文で伝える", pts: 3 },
    { text: "締切を延ばす交渉をする", pts: 2 },
  ]},
  { axis: 5, scene: "会議で意見を求められました。話し方は?", choices: [
    { text: "経緯から順に、全部話す", pts: 1 },
    { text: "結論を先に一文で言ってから、理由を添える", pts: 3 },
    { text: "考えがまとまるまで黙る", pts: 0 },
    { text: "質問の形で返す", pts: 2 },
  ]},
  { axis: 6, scene: "予想と結果が外れました。そのあと、どうしますか?", choices: [
    { text: "予想していたこと自体を忘れる", pts: 0 },
    { text: "次の予想は、幅で置くようにする", pts: 2 },
    { text: "外れた理由を一言メモして残す", pts: 3 },
    { text: "気に留めて、次に活かそうと思うだけ", pts: 1 },
  ]},
  { axis: 6, scene: "1か月続けた習慣が途切れました。どうしますか?", choices: [
    { text: "自分を責めて、最初からやり直す", pts: 1 },
    { text: "そのままやめる", pts: 0 },
    { text: "続いた日数を数えて、次はそれを超える目標にする", pts: 2 },
    { text: "途切れた日の状況を記録して、再開の条件を決める", pts: 3 },
  ]},
];

// 厳しめ変換:素点の割合をそのまま点数にせず、高いほど伸びにくい曲線で変換します。
function strictScore(ratio: number): number {
  return Math.round(100 * Math.pow(Math.max(0, Math.min(1, ratio)), 1.35));
}

type Belt = { label: string; level: string; cls: string; comment: string; min: number };
const BELTS: Belt[] = [
  { label: "初段", level: "免許皆伝への入口", cls: "bg-sumi text-marker", min: 90, comment: "7手順が一通り身についています。厳しめの診断でここまで来るのは、なかなかのものです。次は、自分の前提とずれの記録を、人に渡せる型にしていく段階です。" },
  { label: "黒帯", level: "実務", cls: "bg-sumi text-white", min: 80, comment: "仕事の現場でそのまま使える進め方ができています。あとは、弱い軸を1つ決めて、そこだけ反復することです。" },
  { label: "青帯", level: "上級", cls: "bg-pencil text-white", min: 65, comment: "仮説を立て、根拠で支えて結論を出す形ができてきました。前提の置き方と、ずれの記録を足すと、さらに安定します。" },
  { label: "緑帯", level: "中級", cls: "bg-[#2E7D4F] text-white", min: 50, comment: "型を使って、数字や原因を扱えています。集める前に当たりを付ける習慣が付くと、速さが変わります。" },
  { label: "黄帯", level: "初級", cls: "bg-marker text-sumi", min: 35, comment: "身近な題材で、型を一つ覚える段階です。まずは「問いを言葉にする」と「前提を置く」の2つからで十分です。" },
  { label: "白帯", level: "入門", cls: "bg-white text-sumi", min: 0, comment: "ここからが稽古の始まりです。道具も知識もいりません。1日1回、予想を置いてから確かめる。それだけで進み始めます。" },
];

function judgeBelt(score: number): { belt: Belt; next: Belt | null; toNext: number } {
  const idx = BELTS.findIndex((b) => score >= b.min);
  const belt = BELTS[idx];
  const next = idx > 0 ? BELTS[idx - 1] : null;
  return { belt, next, toNext: next ? next.min - score : 0 };
}

type TypeInfo = { name: string; desc: string };
function judgeType(axisScores: number[]): TypeInfo {
  const range = Math.max(...axisScores) - Math.min(...axisScores);
  if (range <= 12) return { name: "バランス型", desc: "7手順のどこか1つに偏らず、全体を通して進められています。弱点が少ない分、次は金額の大きい判断で7手順を全部通す練習が効きます。" };
  const grouped: [number, TypeInfo][] = [
    [axisScores[0], { name: "問いを立てる探究型", desc: "決めることを言葉にするのが得意です。問いが立つと、集めるものが絞れます。次は、前提を置くところまで言葉にすると、結論がぶれにくくなります。" }],
    [axisScores[1], { name: "前提を置く慎重型", desc: "目的と定義を先に決めてから進むので、結論が安定します。次は、当たりを付ける速さを足すと、慎重さと速さが両立します。" }],
    [axisScores[2], { name: "当たりの速い直感型", desc: "集める前に予想を置けるので、考える速さがあります。次は、予想と結果のずれを記録すると、直感の精度が上がります。" }],
    [(axisScores[3] + axisScores[4]) / 2, { name: "集めて分ける分析型", desc: "情報を絞って集め、因子に分けて比べるのが得意です。次は、決めて出すところを一文にすると、分析が行動につながります。" }],
    [axisScores[5], { name: "決めて動く実行型", desc: "材料がそろい切らなくても決めて出せるので、物事が進みます。次は、決める前に前提を一言置くと、後悔が減ります。" }],
    [axisScores[6], { name: "記録で伸びる成長型", desc: "予想と結果のずれを残せるので、回を重ねるほど精度が上がります。次は、問いと前提の言葉化を足すと、記録がさらに活きます。" }],
  ];
  return grouped.reduce((a, b) => (b[0] > a[0] ? b : a))[1];
}

export default function JitouScore() {
  const [ans, setAns] = useState<number[]>(Array(QUESTIONS.length).fill(-1));
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLElement>(null);
  const answered = ans.filter((a) => a >= 0).length;

  const { axisScores, total, beltInfo, type, strong, weak } = useMemo(() => {
    const raw = AXES.map(() => 0);
    QUESTIONS.forEach((q, i) => { if (ans[i] >= 0) raw[q.axis] += q.choices[ans[i]].pts; });
    const axisScores = raw.map((r) => strictScore(r / 6));
    const totalRaw = raw.reduce((s, r) => s + r, 0);
    const total = strictScore(totalRaw / (QUESTIONS.length * 3));
    const order = axisScores.map((s, i) => [s, i] as const).sort((a, b) => b[0] - a[0]);
    return {
      axisScores, total,
      beltInfo: judgeBelt(total),
      type: judgeType(axisScores),
      strong: order.slice(0, 2).map(([, i]) => i),
      weak: order[order.length - 1][1],
    };
  }, [ans]);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/tools/jitou-score` : "https://datsu-digi.vercel.app/tools/jitou-score";
  const shareText = `地頭スコア診断の結果は${total}点、${beltInfo.belt.label}(${beltInfo.belt.level})、タイプは「${type.name}」でした。やや厳しめの診断で、点数は優劣ではなく今の考え方の癖を知るためのもの。 #脱デジ道場`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { setCopied(false); }
  }

  function drawImage(): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    const x = c.getContext("2d")!;
    x.fillStyle = "#fbf9f3"; x.fillRect(0, 0, 1200, 630);
    x.strokeStyle = "rgba(47,93,168,0.12)"; x.lineWidth = 1;
    for (let i = 0; i <= 1200; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 630); x.stroke(); }
    for (let i = 0; i <= 630; i += 40) { x.beginPath(); x.moveTo(0, i); x.lineTo(1200, i); x.stroke(); }
    x.strokeStyle = "#1a1a1a"; x.lineWidth = 6; x.strokeRect(24, 24, 1152, 582);
    x.fillStyle = "#d8352a"; x.font = "bold 34px sans-serif";
    x.fillText("地頭スコア診断", 64, 96);
    x.fillStyle = "#1a1a1a"; x.font = "bold 150px sans-serif";
    x.fillText(`${total}`, 56, 270);
    const totalW = x.measureText(`${total}`).width;
    x.font = "bold 44px sans-serif"; x.fillText("点 / 100点", 72 + totalW, 270);
    x.font = "bold 64px sans-serif"; x.fillStyle = "#d8352a";
    x.fillText(`${beltInfo.belt.label}・${beltInfo.belt.level}`, 64, 368);
    x.fillStyle = "#1a1a1a"; x.font = "bold 44px sans-serif";
    x.fillText(`タイプ:${type.name}`, 64, 440);
    x.font = "28px sans-serif"; x.fillStyle = "#5b5b57";
    x.fillText("点数は優劣ではなく、今の考え方の癖を知るためのものです", 64, 500);
    x.fillText("脱デジ道場", 64, 560);
    // 軸ごとの棒グラフ(右側)
    const gx = 740, gw = 320, gy = 120, gh = 28, gap = 30;
    x.font = "bold 24px sans-serif";
    AXES.forEach((a, i) => {
      const y = gy + i * (gh + gap);
      x.fillStyle = "#1a1a1a";
      x.fillText(a.label.split("・")[0], gx, y - 6);
      x.strokeStyle = "#1a1a1a"; x.lineWidth = 3; x.strokeRect(gx, y, gw, gh);
      x.fillStyle = i === weak ? "#d8352a" : "#2f5da8";
      x.fillRect(gx, y, (gw * axisScores[i]) / 100, gh);
      x.fillStyle = "#1a1a1a"; x.font = "bold 24px sans-serif";
      x.fillText(`${axisScores[i]}`, gx + gw + 12, y + 26);
    });
    return c;
  }

  function downloadImage() {
    const a = document.createElement("a");
    a.href = drawImage().toDataURL("image/png");
    a.download = "jitou-score.png";
    a.click();
  }

  async function shareImage() {
    const canvas = drawImage();
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "jitou-score.png", { type: "image/png" });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.canShare && nav.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], text: shareText, url: shareUrl }); return; } catch { /* fallthrough */ }
      }
      downloadImage();
    }, "image/png");
  }

  return (
    <div>
      <div className="space-y-4">
        {QUESTIONS.map((q, i) => (
          <fieldset key={i} className="fuda p-4 bg-white">
            <legend className="text-sm font-bold px-1">問{i + 1}. {q.scene}</legend>
            <div className="space-y-2 mt-2">
              {q.choices.map((ch, j) => (
                <label key={j} className={`flex items-start gap-2 text-sm leading-relaxed border-2 px-3 py-2.5 cursor-pointer ${ans[i] === j ? "border-sumi bg-marker/40 font-bold" : "border-sumi/20 hover:border-sumi/60"}`}>
                  <input type="radio" name={`q${i}`} className="mt-1 shrink-0" checked={ans[i] === j}
                    onChange={() => { const n = [...ans]; n[i] = j; setAns(n); setDone(false); }} />
                  <span>{ch.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <button type="button" disabled={answered < QUESTIONS.length}
        onClick={() => { setDone(true); setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }}
        className="stamp px-6 py-2 text-lg bg-white hover:bg-marker disabled:opacity-40 mt-6">
        診断する({answered}/{QUESTIONS.length})
      </button>

      {done && (
        <section ref={resultRef} className="fuda p-6 mt-8 bg-paper-kraft" aria-live="polite">
          <p className="text-xs font-bold text-shu">地頭スコア診断の結果(やや厳しめ)</p>
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2 mt-2">
            <p className="font-display text-6xl leading-none">{total}<span className="text-xl">点 / 100点</span></p>
            <p className={`inline-block border-2 border-sumi px-3 py-1 font-display text-2xl ${beltInfo.belt.cls}`}>{beltInfo.belt.label}・{beltInfo.belt.level}</p>
          </div>
          <h2 className="font-display text-2xl mt-4">タイプ:{type.name}</h2>
          <p className="text-sm leading-loose mt-2">{type.desc}</p>
          <p className="text-sm leading-loose mt-2">{beltInfo.belt.comment}</p>
          {beltInfo.next && (
            <p className="text-sm font-bold mt-2">次の{beltInfo.next.label}まで、あと{beltInfo.toNext}点です。</p>
          )}

          <h3 className="font-bold text-sm mt-6 mb-3">思考の7手順ごとの傾向</h3>
          <ul className="space-y-2.5">
            {AXES.map((a, i) => (
              <li key={a.label} className="text-sm">
                <span className="flex justify-between gap-3"><span className="font-bold">{i + 1}. {a.label}</span><span className="font-bold">{axisScores[i]}点</span></span>
                <span className="block h-4 border-2 border-sumi bg-white mt-1" role="img" aria-label={`${a.label} ${axisScores[i]}点`}>
                  <span className={`block h-full ${i === weak ? "bg-shu" : "bg-pencil"}`} style={{ width: `${axisScores[i]}%` }} />
                </span>
                <span className="block text-xs text-sumi-soft mt-0.5">{a.desc}</span>
              </li>
            ))}
          </ul>

          <h3 className="font-bold text-sm mt-6 mb-2">強みと、次の稽古</h3>
          <p className="text-sm leading-loose">
            強みは「{AXES[strong[0]].label}」と「{AXES[strong[1]].label}」です。
            次の稽古は、一番伸びしろのある「{AXES[weak].label}」からがおすすめです。
          </p>
          <ul className="list-disc pl-5 text-sm space-y-1.5 mt-2">
            <li><Link href={AXES[weak].link[0]} className="underline">{AXES[weak].link[1]}</Link>(次の稽古)</li>
            <li><Link href="/posts/shiko-7tejun" className="underline">考える進め方は7つの手順:福袋の損得を例に</Link>(全体像)</li>
            <li><Link href="/tools/datsudeji-check" className="underline">脱デジ度チェック</Link>(デジタルの使い方のクセを見る診断)</li>
          </ul>

          <h3 className="font-bold text-sm mt-6 mb-2">結果を共有する</h3>
          <div className="flex flex-wrap gap-3">
            <a href={xUrl} target="_blank" rel="noopener noreferrer" className="fuda bg-white px-4 py-2 text-sm font-bold">Xに投稿する</a>
            <button type="button" onClick={copyResult} className="fuda bg-white px-4 py-2 text-sm font-bold">{copied ? "コピーしました" : "結果テキストをコピー"}</button>
            <button type="button" onClick={shareImage} className="fuda bg-white px-4 py-2 text-sm font-bold">結果画像を共有・保存</button>
          </div>
          <p className="text-xs text-sumi-soft mt-4 leading-relaxed">
            この診断はやや厳しめに採点しています。高得点が出にくいのは仕様です。点数は優劣ではなく、今の考え方の癖を知るためのもので、ランキングも付けていません。
            考え方の傾向を見る簡易診断であり、能力や効果を断定するものではありません。入力した内容は、この画面の中だけで処理され、保存・送信されません。
          </p>
        </section>
      )}
    </div>
  );
}
