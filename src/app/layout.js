import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://www.vanpelts.com.br"),
  title: "Vanpelts | Infrastructure Lab",
  description: "Homelab and software journey of Lyniker A. Aoyagui: cloud, infrastructure and software engineering.",
  openGraph: {
    title: "Vanpelts | Infrastructure Lab",
    description: "A closet-sized datacenter: what was built, what broke and what it taught me.",
    url: "/",
    siteName: "Vanpelts",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
