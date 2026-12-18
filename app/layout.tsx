import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "গাওয়াঘর • GAWAGHOR — খাঁটি গাওয়া ঘি | Pure Village Gawa Ghee",
  description:
    "১০০% খাঁটি গ্রামীণ দানাদার গাওয়া ঘি — মাটির চুলায় তৈরি, ফুড-গ্রেড জারে ক্যাশ অন ডেলিভারি।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${jakarta.variable}`}>
      <body className="font-[family-name:var(--font-bengali),var(--font-sans),sans-serif] antialiased">
        {children}
      </body>
    </html>
  );
}
