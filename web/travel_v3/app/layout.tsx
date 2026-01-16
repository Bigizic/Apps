import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "Atlas Studio",
  description: "Next-generation travel animation studio",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white">
        {children}
      </body>
    </html>
  );
}
