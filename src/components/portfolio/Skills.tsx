import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/lib/supabase";
import type { IconType } from "react-icons";

import {
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiRedux,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiPostgresql,
  SiFirebase,
  SiSupabase,
  SiTailwindcss,
  SiBootstrap,
  SiKotlin,
  SiPython,
  SiFigma,
  SiCanva,
  SiAdobeillustrator,
  SiAdobephotoshop,
  SiGit,
  SiGithub,
  SiDocker,
  SiVite,
  SiFramer,
  SiJquery,
  SiLinux,
  SiUbuntu,
  SiCplusplus,
  SiPhp,
  SiDart,
  SiFlutter,
  SiAndroidstudio,
} from "react-icons/si";

import { RiJavaLine } from "react-icons/ri";
import { BsFiletypeXml } from "react-icons/bs";
import { FaTools, FaCode } from "react-icons/fa";

type Skill = {
  id: number | string;
  name: string;
};

type RowProps = {
  skills: Skill[];
  reverse: boolean;
  duration: number;
};

const ROWS = [
  { reverse: false, duration: 35 },
  { reverse: true, duration: 45 },
  { reverse: false, duration: 40 },
];

const MIN_ITEMS_PER_HALF = 14;

const icons = new Map<string, [IconType, string]>([
  ["html", [SiHtml5, "text-orange-500"]],
  ["css", [SiCss3, "text-blue-500"]],
  ["javascript", [SiJavascript, "text-yellow-400"]],
  ["typescript", [SiTypescript, "text-blue-400"]],
  ["react", [SiReact, "text-cyan-400"]],
  ["nextjs", [SiNextdotjs, "text-black dark:text-white"]],
  ["redux", [SiRedux, "text-purple-500"]],
  ["node", [SiNodedotjs, "text-green-500"]],
  ["express", [SiExpress, "text-black dark:text-white"]],
  ["mongodb", [SiMongodb, "text-green-600"]],
  ["mysql", [SiMysql, "text-blue-500"]],
  ["postgresql", [SiPostgresql, "text-blue-700"]],
  ["firebase", [SiFirebase, "text-yellow-500"]],
  ["supabase", [SiSupabase, "text-green-400"]],
  ["tailwind", [SiTailwindcss, "text-sky-400"]],
  ["bootstrap", [SiBootstrap, "text-purple-600"]],
  ["kotlin", [SiKotlin, "text-purple-300"]],
  ["java", [RiJavaLine, "text-red-500"]],
  ["python", [SiPython, "text-yellow-300"]],
  ["dart", [SiDart, "text-sky-500"]],
  ["flutter", [SiFlutter, "text-blue-400"]],
  ["php", [SiPhp, "text-indigo-400"]],
  ["androidstudio", [SiAndroidstudio, "text-green-600"]],
  ["figma", [SiFigma, "text-pink-400"]],
  ["canva", [SiCanva, "text-indigo-400"]],
  ["illustrator", [SiAdobeillustrator, "text-orange-400"]],
  ["photoshop", [SiAdobephotoshop, "text-blue-400"]],
  ["git", [SiGit, "text-orange-500"]],
  ["github", [SiGithub, "text-black dark:text-white"]],
  ["docker", [SiDocker, "text-blue-400"]],
  ["vite", [SiVite, "text-yellow-400"]],
  ["framer", [SiFramer, "text-black dark:text-white"]],
  ["jquery", [SiJquery, "text-blue-400"]],
  ["linux", [SiLinux, "text-yellow-500 dark:text-yellow-100"]],
  ["ubuntu", [SiUbuntu, "text-orange-400"]],
  ["cplusplus", [SiCplusplus, "text-blue-400"]],
  ["tools", [FaTools, "text-gray-400"]],
  ["xml", [BsFiletypeXml, "text-orange-400"]],
  ["code", [FaCode, "text-gray-400"]],
]);

const aliases = new Map([
  ["html5", "html"],
  ["css3", "css"],
  ["reactjs", "react"],
  ["nodejs", "node"],
  ["expressjs", "express"],
  ["tailwindcss", "tailwind"],
  ["adobeillustrator", "illustrator"],
  ["adobephotoshop", "photoshop"],
  ["framermotion", "framer"],
]);

function SkillCard({ skill }: { skill: Skill }) {
  const key = skill.name
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]/g, "");

  const [Icon, color] = icons.get(aliases.get(key) ?? key) ?? [
    FaCode,
    "text-gray-400",
  ];

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <div
        className="flex h-16 w-16 items-center justify-center
        rounded-lg bg-black/5 transition-colors duration-300
        hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/20"
      >
        <Icon
          aria-hidden="true"
          className={`h-8 w-8 ${color}`}
        />
      </div>

      <span
        dir="auto"
        className="text-center text-sm text-gray-600 dark:text-white"
      >
        {skill.name}
      </span>
    </div>
  );
}

function MarqueeRow({ skills, reverse, duration }: RowProps) {
  if (skills.length === 0) return null;

  const repeats = Math.ceil(
    MIN_ITEMS_PER_HALF / skills.length
  );

  const half = Array.from(
    { length: repeats },
    () => skills
  ).flat();

  return (
    <div
      dir="ltr"
      className="skills-mask overflow-hidden"
    >
      <div
        className="skills-track flex w-max py-2"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 gap-6 pr-6"
          >
            {half.map((skill, i) => (
              <SkillCard
                key={`${skill.id}-${i}`}
                skill={skill}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Skills() {
  const { t, i18n } = useTranslation();

  const ar = i18n.dir() === "rtl";

  const query = useQuery({
    queryKey: ["public-skills"],
    retry: false,

    queryFn: async ({ signal }) => {
      const { data, error } = await supabase
        .from("skills")
        .select("id, name")
        .order("id", {
          ascending: true,
        })
        .abortSignal(signal)
        .returns<Skill[]>();

      if (error) throw error;

      return data.filter(
        (skill) =>
          typeof skill.name === "string" &&
          skill.name.trim() !== ""
      );
    },
  });

  const skills = query.data;

  const rows = useMemo(() => {
    const result: Skill[][] = ROWS.map(() => []);

    skills?.forEach((skill, i) => {
      result[i % ROWS.length].push(skill);
    });

    return result;
  }, [skills]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="bg-white px-4 py-20 text-gray-700
      dark:bg-blue-900/20 dark:text-white"
    >
      <style>{`
        @keyframes skills-scroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        .skills-mask {
          -webkit-mask-image: linear-gradient(
            to right,
            transparent,
            black 8%,
            black 92%,
            transparent
          );

          mask-image: linear-gradient(
            to right,
            transparent,
            black 8%,
            black 92%,
            transparent
          );
        }

        .skills-track {
          animation: skills-scroll linear infinite;
        }

        .skills-mask:hover .skills-track {
          animation-play-state: paused;
        }
      `}</style>

      <div className="mx-auto max-w-6xl text-center">
        <h2
          id="skills-title"
          className="mb-12 text-4xl font-bold
          text-black dark:text-white"
        >
          {t("skills.title")}
        </h2>

        {!skills && query.isPaused ? (
          <p role="status">
            {ar
              ? "في انتظار عودة الاتصال بالإنترنت…"
              : "Waiting for a connection…"}
          </p>
        ) : !skills && query.isError ? (
          <div role="alert">
            <p>
              {ar
                ? "تعذّر تحميل المهارات."
                : "Could not load skills."}
            </p>

            <button
              type="button"
              className="mt-3 text-blue-600 underline
              dark:text-blue-400"
              onClick={() => void query.refetch()}
            >
              {ar ? "إعادة المحاولة" : "Try again"}
            </button>
          </div>
        ) : !skills ? (
          <p role="status">
            {ar
              ? "جارٍ تحميل المهارات…"
              : "Loading skills…"}
          </p>
        ) : skills.length === 0 ? (
          <p>
            {ar
              ? "لا توجد مهارات لعرضها حاليًا."
              : "No skills to display yet."}
          </p>
        ) : (
          <>
            <ul
              className="sr-only
              motion-reduce:not-sr-only
              motion-reduce:flex
              motion-reduce:flex-wrap
              motion-reduce:justify-center
              motion-reduce:gap-6"
            >
              {skills.map((skill) => (
                <li key={skill.id}>
                  <SkillCard skill={skill} />
                </li>
              ))}
            </ul>

            <div
              aria-hidden="true"
              className="flex flex-col gap-6 motion-reduce:hidden"
            >
              {ROWS.map((row, i) => (
                <MarqueeRow
                  key={i}
                  skills={rows[i]}
                  {...row}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
