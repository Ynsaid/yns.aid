
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Theme = "dark" | "light";

type ThemeContextType = {
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<
  ThemeContextType | undefined
>(undefined);

export const ThemeProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [systemIsDark, setSystemIsDark] = useState(true);
  const [initialized, setInitialized] = useState(false);

  const isDark =
    theme === null ? systemIsDark : theme === "dark";

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    let savedTheme: Theme | null = null;

    try {
      const stored = localStorage.getItem("theme");

      if (stored === "dark" || stored === "light") {
        savedTheme = stored;
      }
    } catch {
      // Fall back to system preference
    }

    setTheme(savedTheme);
    setSystemIsDark(mediaQuery.matches);
    setInitialized(true);

    const handleSystemChange = (
      event: MediaQueryListEvent
    ) => {
      setSystemIsDark(event.matches);
    };

    mediaQuery.addEventListener(
      "change",
      handleSystemChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleSystemChange
      );
    };
  }, []);

  useEffect(() => {
    if (!initialized) return;

    document.documentElement.classList.toggle(
      "dark",
      isDark
    );

    if (theme !== null) {
      try {
        localStorage.setItem("theme", theme);
      } catch {
        // Theme still works without localStorage
      }
    }
  }, [theme, isDark, initialized]);

  const toggleTheme = () => {
    setTheme((previousTheme) => {
      const currentTheme =
        previousTheme ??
        (systemIsDark ? "dark" : "light");

      return currentTheme === "dark"
        ? "light"
        : "dark";
    });
  };

  return (
    <ThemeContext.Provider
      value={{ isDark, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used within a ThemeProvider"
    );
  }

  return context;
};
