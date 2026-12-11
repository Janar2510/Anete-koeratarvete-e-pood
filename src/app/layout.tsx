import type { Metadata } from "next";
import { shellContent } from "@/components/sites/mummu/content/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: shellContent.meta.title,
  description: shellContent.meta.description,
};

/** Returning visitors never see the preloader: flag <html> before first paint (see .preloader-seen in globals.css). */
const preloaderSeenScript = `try{if(localStorage.getItem(${JSON.stringify(
  shellContent.preloader.storageKey,
)}))document.documentElement.classList.add("preloader-seen")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="et" suppressHydrationWarning>
      <head>
        {shellContent.fonts.preload.map((href) => (
          <link
            key={href}
            rel="preload"
            href={href}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ))}
        <script dangerouslySetInnerHTML={{ __html: preloaderSeenScript }} />
      </head>
      <body className="page-index page-home">{children}</body>
    </html>
  );
}
