import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "ABF — All Body Fitness",
  description: "ABF (All Body Fitness) gym management: members, plans, payments, attendance, training, store and insights.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#e50914",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
