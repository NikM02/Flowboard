import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Inter } from "next/font/google"
import { ThemeChromeSync } from "@/components/theme/theme-chrome-sync"
import "./globals.css"

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fcfcfc",
}

export const metadata: Metadata = {
  title: "King - My Journey",
  description: "Your personal command center for tasks, projects, habits, and growth",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "King",
    statusBarStyle: "default",
  },
  applicationName: "King",
  icons: {
    icon: [
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
}

const themeScript = `try {
  var saved = localStorage.getItem("vault-color-theme-v1");
  document.documentElement.dataset.theme = saved === "dark" ? "dark" : "light";
  document.documentElement.dataset.accent = "blue";
} catch (e) {
  document.documentElement.dataset.theme = "light";
  document.documentElement.dataset.accent = "blue";
}`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-accent="blue"
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="floating-action" content="yes" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeChromeSync />
        {children}
      </body>
    </html>
  )
}
