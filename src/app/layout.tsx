import type { Metadata } from "next";
import {
  Anybody,
  Fraunces,
  Inter_Tight,
  Fredoka,
  Sedgwick_Ave_Display,
  Big_Shoulders,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";

const anybody = Anybody({
  subsets: ["latin"],
  variable: "--font-anybody",
  axes: ["wdth"],
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const sedgwick = Sedgwick_Ave_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sedgwick",
  display: "swap",
});

const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-big-shoulders",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Namma Juice Can — Bengaluru Fresh Juice Cans",
  description:
    "Six cans. One juicery. Zero filler. Cold-pressed Orange, Blueberry, Cold Coffee, Mango Juice, Apple, and Grapes from Namma Juice Can, Bengaluru.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anybody.variable} ${fraunces.variable} ${interTight.variable} ${fredoka.variable} ${sedgwick.variable} ${bigShoulders.variable} ${instrumentSerif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
