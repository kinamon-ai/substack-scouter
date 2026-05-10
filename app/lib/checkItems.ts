// ===== Check Items Definition =====

export interface CheckItem {
  id: string;
  label: string;
  description: string;
  category: "mindset" | "content" | "strategy" | "boundary";
}

export interface ScreeningQuestion {
  id: string;
  linkedCheckId: string;
  question: string;
  placeholder: string;
  category: "mindset" | "content" | "strategy" | "boundary";
}

export const CATEGORIES = {
  mindset: { label: "マインドセット", emoji: "🧠", color: "#58a6ff" },
  content: { label: "コンテンツ制作", emoji: "✍️", color: "#3fb950" },
  strategy: { label: "戦略とアクション", emoji: "🎯", color: "#bc8cff" },
  boundary: { label: "撤退と継続の境界線", emoji: "🚪", color: "#f78166" },
} as const;

export const CHECK_ITEMS: CheckItem[] = [
  {
    id: "m1",
    label: "「昨日の自分」と比較できているか？",
    description:
      "影響力のある誰かと比較して焦るのではなく、過去の自分のコンテンツより深い理解や表現を目指せているか。",
    category: "mindset",
  },
  {
    id: "m2",
    label: "1〜2年後の自分を想像して構えられているか？",
    description:
      "短期的な数字の変動に一喜一憂せず、長期的な継続の先にある成果を見据えて活動できているか。",
    category: "mindset",
  },
  {
    id: "m3",
    label: "不自然な繋がりを作ろうとしていないか？",
    description:
      "興味のない相手との相互フォローに時間を費やすより、読者との誠実な繋がりに目を向けているか。",
    category: "mindset",
  },
  {
    id: "m4",
    label: "「継続」そのものを楽しむ余裕はあるか？",
    description:
      "肩の力を抜きすぎていないか、あるいは逆に力みすぎて燃え尽きそうになっていないか。",
    category: "mindset",
  },
  {
    id: "c1",
    label: "「自分にしか書けないこと」を発信しているか？",
    description:
      "毎日コツコツと良質なコンテンツを積み上げることこそが、唯一の近道であると自覚できているか。",
    category: "content",
  },
  {
    id: "c2",
    label: "「有益系」の枠に縛られすぎていないか？",
    description:
      "自分の世界観、日々の食事、写真、あるいはちょっとした裏話など、自分らしい色を出せているか。",
    category: "content",
  },
  {
    id: "c3",
    label: "全体の7〜8割が「オリジナルコンテンツ」になっているか？",
    description:
      "他人のコンテンツの紹介や反応ばかりにならず、自分の言葉が発信の主軸になっているか。",
    category: "content",
  },
  {
    id: "s1",
    label: "引用リスタックを独自の視点と共に活用できているか？",
    description:
      "単なる拡散ではなく、相手にも喜ばれるような自分なりの解釈や視点を付け加えて発信できているか。",
    category: "strategy",
  },
  {
    id: "s2",
    label: "外部の武器を出し惜しみせず使っているか？",
    description:
      "利用できるプラットフォームや人脈を、恥じることなく合理的にSubstackへのブーストとして活用できているか。",
    category: "strategy",
  },
  {
    id: "s3",
    label: "フォローしている相手はインスピレーション源になっているか？",
    description:
      "タイムラインが荒れない程度（目安10〜30名）に、本当に興味のある人を厳選してフォローできているか。",
    category: "strategy",
  },
];

export const SCREENING_QUESTIONS: ScreeningQuestion[] = [
  {
    id: "sq1",
    linkedCheckId: "m1",
    question:
      "昨日、あるいは過去の自分と比べて、今日一歩前進したと言えるポイントは何か？",
    placeholder: "例：先週のポストより、自分の体験をベースに書けた",
    category: "mindset",
  },
  {
    id: "sq2",
    linkedCheckId: "m2",
    question: "1年後、自分のSubstackがどのような「場所」になっていてほしいか？",
    placeholder: "例：同じ価値観を持つ50人が集まるコミュニティ",
    category: "mindset",
  },
  {
    id: "sq3",
    linkedCheckId: "c2",
    question:
      "「有益さ」を脇に置いた時、自分がどうしても語りたくなってしまう「偏愛」や「日常」は何か？",
    placeholder: "例：週末に通う喫茶店の話、読書記録、写真日記",
    category: "content",
  },
  {
    id: "sq4",
    linkedCheckId: "c1",
    question:
      "自分のコンテンツにおける「自分にしか出せない味（視点、経験、感性）」とは具体的に何か？",
    placeholder: "例：エンジニアリングと哲学を繋げる視点",
    category: "content",
  },
  {
    id: "sq5",
    linkedCheckId: "s2",
    question: "現在自分が持っている「使えるものは全部使う」と言える武器は何か？",
    placeholder: "例：Twitterのフォロワー、実務経験、デザインスキル",
    category: "strategy",
  },
  {
    id: "sq6",
    linkedCheckId: "s1",
    question:
      "最近注目している発信者は誰か？その人にどんな「独自の解釈」を添えて反応できるか？",
    placeholder: "例：○○さんの△△論に、自分の□□経験を重ねて書ける",
    category: "strategy",
  },
  {
    id: "sq7",
    linkedCheckId: "m4",
    question:
      "自分が「このやり方はもう辞めよう」と判断する基準（デッドラインや兆候）は何か？",
    placeholder: "例：3ヶ月連続で書くことが苦痛になったら、形式を変える",
    category: "boundary",
  },
];
