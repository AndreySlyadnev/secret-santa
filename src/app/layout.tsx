import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Тайный Санта",
  description: "Организуйте тайную жеребьёвку подарков для своей группы",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
