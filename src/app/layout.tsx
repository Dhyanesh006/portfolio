import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const displaySerif = Playfair_Display({
  variable: "--font-display-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dhyanesh V | Portfolio",
  description:
    "B.E Computer Science And Engineering Student. Cybersecurity Enthusiast, and Cloud & Networking Learner.",
  keywords: [
    "Dhyanesh V",
    "Portfolio",

    "Cybersecurity",
    "Spring Boot",
    "React",
    "Java",
  ],
  authors: [{ name: "Dhyanesh V" }],
  openGraph: {
    title: "Dhyanesh V | Portfolio",
    description:
      "B.E Computer Science And Engineering Student. Cybersecurity Enthusiast.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${displaySerif.variable} antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#000000] text-[#FFFFFF]">
        {children}
      </body>
    </html>
  );
}
