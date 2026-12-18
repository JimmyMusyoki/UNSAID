import type { Metadata } from "next";
import "./globals.css";
import "./redesign.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://myunsaid.me"),
  title: {
    default: "UNSAID — A space to let it out",
    template: "%s — UNSAID",
  },
  description: "Say what you can't say anywhere else. Be heard. Leave no trace.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "UNSAID — A space to let it out",
    description: "Say what you can't say anywhere else. Be heard. Leave no trace.",
    url: "https://myunsaid.me",
    siteName: "UNSAID",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "UNSAID — A space to let it out",
    description: "Say what you can't say anywhere else. Be heard. Leave no trace.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
