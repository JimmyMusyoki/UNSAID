import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UNHEARD — A space to let it out",
  description: "Say what you can't say anywhere else. Be heard. Leave no trace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
