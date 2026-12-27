import { useTranslation } from "react-i18next";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

const navItems = [
  { key: "home", href: "#home" },
  { key: "about", href: "#about" },
  { key: "services", href: "#services" },
  { key: "skills", href: "#skills" },
  { key: "projects", href: "#portfolio" },
  { key: "contact", href: "#contact" },
];

const Navbar = () => {
  const { isDark, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeKey, setActiveKey] = useState("home");
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  const { t, i18n } = useTranslation();
  const ar = i18n.dir() === "rtl";
  const activeLanguage = (i18n.resolvedLanguage || i18n.language).split("-")[0];

  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // Scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      setScrollProgress(Math.min(100, Math.max(0, progress)));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleScroll)
        : null;
    observer?.observe(document.body);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      observer?.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    let active = true;

    const update = () => {
      const element = linkRefs.current[activeKey];

      if (!active || !element) return;

      setPill({
        left: element.offsetLeft,
        width: element.offsetWidth,
        ready: true,
      });
    };

    update();

    document.fonts?.ready.then(update);

    window.addEventListener("resize", update);

    return () => {
      active = false;

      window.removeEventListener("resize", update);
    };
  }, [activeKey, i18n.language]);


  const renderControls = () => (
    <div className="flex items-center gap-1 bg-gray-100/80 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/50 rounded-full p-1 backdrop-blur-md transition-colors duration-300 w-fit">
      <div className="flex items-center">
        {[
          { code: "en", label: "English" },
          { code: "ar", label: "العربية" },
        ].map((lang) => (
          <button
            key={lang.code}
            type="button"
            lang={lang.code}
            aria-pressed={activeLanguage === lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-300 ${
              activeLanguage === lang.code
                ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>

      <div className="w-[1px] h-6 bg-gray-300 dark:bg-gray-600 mx-1"></div>

      <button
        type="button"
        onClick={toggleTheme}
        className="p-2 flex items-center justify-center rounded-full text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-gray-700/50 transition-all duration-300"
        aria-label={
          isDark
            ? (ar ? "تفعيل الوضع الفاتح" : "Switch to light mode")
            : (ar ? "تفعيل الوضع الداكن" : "Switch to dark mode")
        }
      >
        {isDark ? (
          <Sun className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
        ) : (
          <Moon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        )}
      </button>
    </div>
  );

  return (
    <nav
      dir="ltr"
      className="fixed top-0 inset-x-0 w-full bg-gray-200/50 dark:bg-blue-900/20 backdrop-blur-lg border-b border-gray-300/50 dark:border-blue-400/20 z-[60] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Website Name */}
          <div className="text-2xl font-bold text-black dark:text-white transition-colors duration-300">
            Younes Aid
          </div>

          {/* Desktop Navigation with sliding bubble */}
          <div
            dir={i18n.dir()}
            className="hidden lg:flex relative items-center gap-1 rounded-full p-1 bg-gray-100/60 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/50 backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 shadow-md transition-all duration-500 ease-out motion-reduce:transition-none"
              style={{
                left: pill.left,
                width: pill.width,
                opacity: pill.ready ? 1 : 0,
              }}
            />

            {navItems.map((item) => (
              <a
                key={item.key}
                ref={(el) => {
                  linkRefs.current[item.key] = el;
                }}
                href={item.href}
                onClick={() => setActiveKey(item.key)}
                className={`relative z-10 px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-300 ${
                  activeKey === item.key
                    ? "text-white"
                    : "text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white"
                }`}
              >
                {t(`nav.${item.key}`)}
              </a>
            ))}
          </div>

          {/* Desktop Language and Theme Controls */}
          <div className="hidden lg:flex">{renderControls()}</div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen((prev) => !prev)}
              className="text-black dark:text-white hover:bg-gray-300/50 dark:hover:bg-white/10"
              aria-label={
                isOpen
                  ? (ar ? "إغلاق قائمة التنقل" : "Close navigation menu")
                  : (ar ? "فتح قائمة التنقل" : "Open navigation menu")
              }
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isOpen && (
          <div className="lg:hidden animate-fade-in">
            <div
              dir={i18n.dir()}
              className="px-2 pt-2 pb-4 space-y-2 sm:px-3 bg-white/90 dark:bg-black/40 backdrop-blur-md rounded-lg mb-4 shadow-lg border border-gray-200 dark:border-white/10 transition-colors duration-300"
            >
              <div className="flex flex-col space-y-1">
                {navItems.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    onClick={() => {
                      setActiveKey(item.key);
                      setIsOpen(false);
                    }}
                    className={`block px-3 py-2 rounded-md transition-all duration-300 ${
                      activeKey === item.key
                        ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md"
                        : "text-gray-800 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"
                    }`}
                  >
                    {t(`nav.${item.key}`)}
                  </a>
                ))}
              </div>

              <div className="pt-4 mt-2 border-t border-gray-200 dark:border-gray-700/50 flex justify-center">
                {renderControls()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Scroll progress bar */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[3px] overflow-hidden bg-gray-300/30 dark:bg-blue-400/10 pointer-events-none"
      >
        <div
          className="h-full w-full origin-left bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 transition-transform duration-150 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>
    </nav>
  );
};

export default Navbar;
