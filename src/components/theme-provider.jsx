"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

export function ThemeProvider({ children, ...props }) {
  // Migrate users who previously had "system" stored so default stays light unless dark is chosen.
  if (typeof window !== "undefined" && localStorage.getItem("theme") === "system") {
    localStorage.setItem("theme", "light")
  }
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
} 