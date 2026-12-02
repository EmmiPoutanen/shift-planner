/** Root document, shared styles, and page metadata for the Finnish demo. */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shift-planner · Työvuorot",
  description:
    "Kotisiivouksen ja toimistosiivouksen työvuorosuunnittelun demo.",
};

/** Wrap every route in the Finnish-language HTML document. */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fi">
      <body>{children}</body>
    </html>
  );
}
