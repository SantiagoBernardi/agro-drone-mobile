import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { darkTheme, lightTheme } from '../theme'
import type { Theme } from '../theme'

type ThemeContextValue = {
  theme: Theme
  darkMode: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(false)

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: darkMode ? darkTheme : lightTheme,
      darkMode,
      toggleTheme: () => setDarkMode((prev) => !prev),
    }),
    [darkMode],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
