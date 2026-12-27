"use client"

import { useEffect } from "react"
import { useThemeStore } from "@/store/use-theme-store"

/**
 * Keeps PWA/browser-chrome colours in step with the active Arc theme.
 * Arc dark/light values are tuned separately rather than inverted, so the
 * status bar, splash screen and theme-color meta follow the active theme.
 */
export function ThemeChromeSync() {
  const colorTheme = useThemeStore((s) => s.colorTheme)

  useEffect(() => {
    const isDark = colorTheme === "dark"
    const manifestHref = isDark ? "/manifest.webmanifest" : "/manifest-light.webmanifest"

    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!link) {
      link = document.createElement("link")
      link.rel = "manifest"
      document.head.appendChild(link)
    }
    if (link.getAttribute("href") !== manifestHref) link.setAttribute("href", manifestHref)

    const appleStatusBar = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-status-bar-style"]')
    const statusBarValue = isDark ? "black-translucent" : "default"
    if (appleStatusBar) {
      appleStatusBar.setAttribute("content", statusBarValue)
    } else {
      const meta = document.createElement("meta")
      meta.name = "apple-mobile-web-app-status-bar-style"
      meta.content = statusBarValue
      document.head.appendChild(meta)
    }

    let themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!themeColor) {
      themeColor = document.createElement("meta")
      themeColor.name = "theme-color"
      document.head.appendChild(themeColor)
    }
    themeColor.content = isDark ? "#29292d" : "#fcfcfc"
  }, [colorTheme])

  return null
}
