'use client';

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from '@/lib/supabase';
import { useTranslation } from 'react-i18next';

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
} from 'react-icons/si';

import { RiJavaLine } from 'react-icons/ri';
import { BsFiletypeXml } from 'react-icons/bs';
import { FaTools, FaCode } from 'react-icons/fa';

// Mapping of skill names to their corresponding icons
const skillIcons: Record<string, JSX.Element> = {
  html: <SiHtml5 className="w-8 h-8 text-orange-500" />,
  css: <SiCss3 className="w-8 h-8 text-blue-500" />,
  javascript: <SiJavascript className="w-8 h-8 text-yellow-400" />,
  typescript: <SiTypescript className="w-8 h-8 text-blue-400" />,
  react: <SiReact className="w-8 h-8 text-cyan-400" />,
  nextjs: <SiNextdotjs className="w-8 h-8 text-black dark:text-white" />,
  redux: <SiRedux className="w-8 h-8 text-purple-500" />,
  node: <SiNodedotjs className="w-8 h-8 text-green-500" />,
  express: <SiExpress className="w-8 h-8 text-black dark:text-white" />,
  mongodb: <SiMongodb className="w-8 h-8 text-green-600" />,
  mysql: <SiMysql className="w-8 h-8 text-blue-500" />,
  postgresql: <SiPostgresql className="w-8 h-8 text-blue-700" />,
  firebase: <SiFirebase className="w-8 h-8 text-yellow-500" />,
  supabase: <SiSupabase className="w-8 h-8 text-green-400" />,
  tailwind: <SiTailwindcss className="w-8 h-8 text-sky-400" />,
  bootstrap: <SiBootstrap className="w-8 h-8 text-purple-600" />,
  kotlin: <SiKotlin className="w-8 h-8 text-purple-300" />,
  java: <RiJavaLine className="w-8 h-8 text-red-500" />,
  python: <SiPython className="w-8 h-8 text-yellow-300" />,
  dart: <SiDart className="w-8 h-8 text-sky-500" />,
  flutter: <SiFlutter className="w-8 h-8 text-blue-400" />,
  php: <SiPhp className="w-8 h-8 text-indigo-400" />,
  androidstudio: <SiAndroidstudio className="w-8 h-8 text-green-600" />,
  figma: <SiFigma className="w-8 h-8 text-pink-400" />,
  canva: <SiCanva className="w-8 h-8 text-indigo-400" />,
  illustrator: <SiAdobeillustrator className="w-8 h-8 text-orange-400" />,
  photoshop: <SiAdobephotoshop className="w-8 h-8 text-blue-400" />,
  git: <SiGit className="w-8 h-8 text-orange-500" />,
  github: <SiGithub className="w-8 h-8 text-black dark:text-white" />,
  docker: <SiDocker className="w-8 h-8 text-blue-400" />,
  vite: <SiVite className="w-8 h-8 text-yellow-400" />,
  framer: <SiFramer className="w-8 h-8 text-black dark:text-white" />,
  jquery: <SiJquery className="w-8 h-8 text-blue-400" />,
  linux: <SiLinux className="w-8 h-8 text-yellow-500 dark:text-yellow-100" />,
  ubuntu: <SiUbuntu className="w-8 h-8 text-orange-400" />,
  cplusplus: <SiCplusplus className="w-8 h-8 text-blue-400" />,
  tools: <FaTools className="w-8 h-8 text-gray-400" />,
  xml: <BsFiletypeXml className="w-8 h-8 text-orange-400" />,
  code: <FaCode className="w-8 h-8 text-gray-300" />,
};

type Skill = {
  id: number;
  name: string;
  level: number;
  category: string;
};

const ROWS = [
  { reverse: false, duration: 35 },
  { reverse: true, duration: 45 },
  { reverse: false, duration: 40 },
];

const MIN_ITEMS_PER_HALF = 12;

const SkillCard = ({ skill }: { skill: Skill }) => {
  const icon =
    skillIcons[skill.name.toLowerCase()] ?? (
      <FaCode className="w-8 h-8 text-gray-400" />
    );

  return (
    <div className="flex flex-col items-center gap-2 mr-6 shrink-0">
      <div className="w-16 h-16 flex items-center justify-center bg-black/5 dark:bg-white/5 rounded-lg hover:bg-black/10 dark:hover:bg-white/20 transition duration-300">
        {icon}
      </div>

      <span className="text-sm text-gray-600 dark:text-white text-center whitespace-nowrap">
        {skill.name}
      </span>
    </div>
  );
};

const MarqueeRow = ({
  skills,
  reverse,
  duration,
}: {
  skills: Skill[];
  reverse: boolean;
  duration: number;
}) => {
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
      className="marquee-mask overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
      }}
    >
      <div
        className="marquee-track flex w-max py-2"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? 'reverse' : 'normal',
        }}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0"
          >
            {half.map((skill, i) => (
              <SkillCard
                key={`${copy}-${skill.id}-${i}`}
                skill={skill}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const Skills = () => {
const { t, i18n } = useTranslation();

  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    const fetchSkills = async () => {
      const { data, error } = await supabase
        .from('skills')
        .select('*');

      if (error) {
        console.error('Error fetching skills:', error);
      } else {
        setSkills(data || []);
      }
    };

    fetchSkills();
  }, []);

  // Split skills across the 3 rows in turn
  const rows = useMemo(() => {
    const result: Skill[][] = ROWS.map(() => []);

    skills.forEach((skill, i) => {
      result[i % ROWS.length].push(skill);
    });

    return result;
  }, [skills]);

  return (
    <section
      id="skills"
      className="py-20 px-4 bg-white dark:bg-blue-900/20"
    >
      <style>{`
        @keyframes marquee-scroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        .marquee-track {
          animation-name: marquee-scroll;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .marquee-mask:hover .marquee-track {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .marquee-track {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-black dark:text-white text-center mb-12">
          {t('skills.title')}
        </h2>

        {/* Accessible skills list */}
        {skills.length > 0 && (
          <ul className="sr-only">
            {skills.map((skill) => (
              <li key={skill.id}>
                {skill.name}
              </li>
            ))}
          </ul>
        )}

        {/* Visual animation hidden from screen readers */}
        <div
          aria-hidden="true"
          className="flex flex-col gap-6"
        >
          {ROWS.map((row, i) => (
            <MarqueeRow
              key={i}
              skills={rows[i]}
              reverse={row.reverse}
              duration={row.duration}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
