import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Substack Scouter — 昨日の自分を計測する「個」のスクリーニング",
  description:
    "セルフチェックとスクリーニングで、自分の発信活動を見つめ直し、あるべき姿を言語化するツール。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
