"use client";
import { useTranslation } from "react-i18next";
import { useReducedMotion } from "framer-motion";
import { AiOutlineWhatsApp } from "react-icons/ai";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowDown,
  ChevronDown,
  Download,
  Facebook,
  FileText,
  Github,
  Instagram,
  Linkedin,
} from "lucide-react";
import { TypeAnimation } from "react-type-animation";

const Hero = () => {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const goToProjects = () => {
    document
      .getElementById("portfolio")
      ?.scrollIntoView({
  behavior: reduce ? "auto" : "smooth",
});
  };

  return (
    <section
      id="home"
      className="min-h-screen bg-white dark:bg-blue-900/20  flex items-center justify-center px-4 pt-16"
    >
      <div className="max-w-4xl mx-auto text-center">
        <div className="animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold text-black dark:text-white mb-6">
            {t("hero.welcome")}{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              <TypeAnimation
                key={i18n.language}
                sequence={[
                  t("hero.name"), // Types Younes Aid
                  2000, // Wait 2 seconds
                  "", // Clears text
                  100,
                  t("hero.name"),
                ]}
                wrapper="span"
                speed={50}
                repeat={Infinity}
              />
            </span>
          </h1>

          <p className="text-xl md:text-2xl   text-black dark:text-white mb-8 max-w-2xl mx-auto">
            {t("hero.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              size="lg"
              onClick={goToProjects}
              className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-0 px-6 py-3
             before:absolute before:top-0 before:left-[-120%] before:h-full before:w-[80px]
             before:bg-[linear-gradient(120deg,transparent_20%,rgba(255,255,255,0.45)_50%,transparent_80%)]
             before:animate-[glare_1.5s_linear_infinite]"
              aria-label="Go to see Project Button"
            >
              <span className="relative z-10">{t("hero.seework")}</span>
            </Button>

            {/* CV Dropdown */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto border-blue-300/60 dark:bg-white text-black dark:text-black hover:bg-blue-500/20 hover:text-black dark:hover:text-black hover:border-blue-300/50"
                  aria-label="Download CV Button"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t("hero.downloadcv")}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="center"
                sideOffset={8}
                className="min-w-[220px]"
              >
                <DropdownMenuItem asChild className="cursor-pointer">
                  <a
                    href="/cv.pdf"
                    download="cv.pdf"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    CV - UI/UX Desinger
                  </a>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="cursor-pointer">
                  <a
                    href="/cv_ai.pdf"
                    download="cv_ai.pdf"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    CV - AI Engineer
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex justify-center md:flex gap-8">
            <a
              href="https://github.com/Ynsaid"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-blue-100 transition-colors"
              aria-label="Visit Younes Aid's Github profile"
            >
              <Github className="h-6 w-6" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/yyynsaid"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-blue-100 transition-colors"
              aria-label="Visit Younes Aid's Linkedin profile"
            >
              <Linkedin className="h-6 w-6" aria-hidden="true" />
            </a>
            <a
              href="https://www.facebook.com/yyyns.aid"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-blue-100 transition-colors"
              aria-label="Visit Younes Aid's Facebook profile"
            >
              <Facebook className="h-6 w-6" aria-hidden="true" />
            </a>
            <a
              href="https://www.instagram.com/yns.aid/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-blue-100 transition-colors"
              aria-label="Visit Younes Aid's Instagram profile"
            >
              <Instagram className="h-6 w-6" aria-hidden="true" />
            </a>
            <a
              href="https://wa.me/213795065655"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-green-500 transition-colors"
              aria-label="WhatsApp"
            >
              <AiOutlineWhatsApp className="h-6 w-6" />
            </a>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <ArrowDown className="h-6 w-6 text-blue-300" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
