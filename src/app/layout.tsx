import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DarkRise RPG",
  description: "ソシャゲ風RPG",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body style={{ background: "#0D0D1A", minHeight: "100vh", display: "flex", justifyContent: "center" }}>
        {children}
      </body>
    </html>
  );
}
