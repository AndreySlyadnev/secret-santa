import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Тайный Санта — новогодняя жеребьевка подарков",
  description: "Соберите группу, проведите тайную жеребьевку и сохраните сюрприз до праздника.",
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
