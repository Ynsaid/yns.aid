import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useTranslation } from "react-i18next";

import {
  Plus,
  Edit,
  Trash2,
  LogOut,
  Menu,
  X,
  Award,
  LayoutDashboard,
  Wrench,
  FolderKanban,
  BadgeCheck,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

// TYPES

type Kind = "skills" | "projects" | "certificates";

type Tab = Kind | "overview";

type Row = {
  id: number | string;
  name?: string;
  category?: string;
  level?: number;
  title?: string;
  description?: string;
  description_ar?: string;
  image?: string | null;
  type?: string;
  technologies?: string[] | string;
  liveUrl?: string;
  githubUrl?: string;
};

type Stats = {
  total: number;
  months: number[];
  days: number[];
};

// STORAGE CONFIGURATION

const buckets = {
  projects: "project-images",
  certificates: "Certificates",
};

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

// SHARED STYLES

const panel =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900";

const input =
  "w-full min-w-0 rounded-md border border-slate-300 bg-white p-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white";

const blue =
  "bg-blue-600 text-white hover:bg-blue-700";

// PAGE VIEW STATISTICS

async function readStats(
  signal: AbortSignal
): Promise<Stats> {
  const views = () => supabase.from("Visitors");

  const { count, error } = await views()
    .select("visited_at", {
      count: "exact",
      head: true,
    })
    .abortSignal(signal);

  if (error || count == null) {
    throw new Error("Failed to count page views");
  }

  // Algeria UTC+1
  const hour = 3600000;

  const now = new Date(Date.now() + hour);

  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  const start = (value: number) =>
    new Date(
      Date.UTC(value, 0, 1) - hour
    ).toISOString();

  const months = Array<number>(12).fill(0);

  const days = Array<number>(
    new Date(
      Date.UTC(year, month + 1, 0)
    ).getUTCDate()
  ).fill(0);

  let offset = 0;
  let total = count;

  while (offset < total) {
    const result = await views()
      .select(
        "visited_at",
        offset ? {} : { count: "exact" }
      )
      .gte("visited_at", start(year))
      .lt("visited_at", start(year + 1))
      .order("visited_at")
      .range(offset, offset + 999)
      .abortSignal(signal);

    if (result.error || !result.data) {
      throw new Error("Failed to load statistics");
    }

    if (!offset) {
      if (result.count == null) {
        throw new Error("Missing statistics count");
      }

      total = result.count;
    }

    if (!result.data.length && offset < total) {
      throw new Error("Incomplete statistics");
    }

    for (const row of result.data) {
      if (offset >= total) break;

      const date = new Date(
        Date.parse(row.visited_at) + hour
      );

      if (date.getUTCFullYear() !== year) {
        throw new Error("Invalid date");
      }

      months[date.getUTCMonth()]++;

      if (date.getUTCMonth() === month) {
        days[date.getUTCDate() - 1]++;
      }

      offset++;
    }
  }

  return {
    total: count,
    months,
    days,
  };
}

// LOAD DATABASE RECORDS

async function loadRows(
  table: Kind,
  signal: AbortSignal
) {
  const rows: Row[] = [];

  let total = Infinity;

  while (rows.length < total) {
    const offset = rows.length;

    const result = await supabase
      .from(table)
      .select(
        "*",
        offset ? {} : { count: "exact" }
      )
      .order("id", { ascending: false })
      .range(offset, offset + 999)
      .abortSignal(signal)
      .returns<Row[]>();

    if (result.error || !result.data) {
      throw new Error("Failed to load records");
    }

    if (!offset) {
      total = result.count ?? result.data.length;
    }

    if (!result.data.length && offset < total) {
      throw new Error("Incomplete records");
    }

    rows.push(...result.data);
  }

  return rows;
}

// REUSABLE CHART

function Chart({
  title,
  values,
  color,
}: {
  title: string;
  values: number[];
  color: string;
}) {
  const data = values.map((count, index) => ({
    name: String(index + 1),
    count,
  }));

  return (
    <section className={panel + " min-w-0"}>
      <h3 className="mb-4 font-semibold">
        {title}
      </h3>

      <div dir="ltr" className="h-64">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#94a3b840"
            />

            <XAxis dataKey="name" />

            <YAxis
              allowDecimals={false}
              width={42}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="count"
              stroke={color}
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

// ADMIN COMPONENT

export default function Admin() {
  const { i18n } = useTranslation();

  const ar = i18n.dir() === "rtl";

  const t = (en: string, arabic: string) =>
    ar ? arabic : en;

  // GENERAL STATE

  const [tab, setTab] = useState<Tab>("overview");

  const [menu, setMenu] = useState(false);

  const [rows, setRows] = useState<
    Record<Kind, Row[]>
  >({
    skills: [],
    projects: [],
    certificates: [],
  });

  const [load, setLoad] = useState<
    "loading" | "error" | "ready"
  >("loading");

  const [retry, setRetry] = useState(0);

  // STATISTICS STATE

  const [stats, setStats] =
    useState<Stats | null>(null);

  const [statsError, setStatsError] =
    useState(false);

  const [statsRetry, setStatsRetry] =
    useState(0);

  // EDITOR STATE

  const [editor, setEditor] = useState<{
    row?: Row;
    key: number;
  } | null>(null);

  const serial = useRef(0);

  const dirty = useRef(false);

  const [notice, setNotice] = useState("");

  const [saving, setSaving] = useState(false);

  const busy = useRef(false);

  const [warning, setWarning] =
    useState(false);

  // LOAD CONTENT

  useEffect(() => {
    const controller = new AbortController();

    setLoad("loading");

    Promise.all([
      loadRows("skills", controller.signal),
      loadRows("projects", controller.signal),
      loadRows("certificates", controller.signal),
    ])
      .then(([skills, projects, certificates]) => {
        if (controller.signal.aborted) return;

        setRows({
          skills,
          projects,
          certificates,
        });

        setLoad("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoad("error");
        }
      });

    return () => controller.abort();
  }, [retry]);

  // LOAD STATISTICS

  useEffect(() => {
    const controller = new AbortController();

    setStatsError(false);

    readStats(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setStats(result);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatsError(true);
        }
      });

    return () => controller.abort();
  }, [statsRetry]);

  // LOGOUT

  const logout = useCallback(
    async (idle: boolean) => {
      if (busy.current) return;

      busy.current = true;
      setSaving(true);

      try {
        const { error } =
          await supabase.auth.signOut({
            scope: idle ? "local" : "global",
          });

        if (error) throw error;

        window.location.replace("/login");
      } catch {
        busy.current = false;
        setSaving(false);

        setNotice(
          ar
            ? "تعذر تسجيل الخروج"
            : "Sign out failed"
        );
      }
    },
    [ar]
  );

  // AUTOMATIC LOGOUT AFTER INACTIVITY

  useEffect(() => {
    let warningTimer: number;
    let logoutTimer: number;

    function clear() {
      window.clearTimeout(warningTimer);
      window.clearTimeout(logoutTimer);
    }

    function reset() {
      clear();

      setWarning(false);

      warningTimer = window.setTimeout(() => {
        setWarning(true);
      }, 9 * 60 * 1000);

      logoutTimer = window.setTimeout(() => {
        if (busy.current) {
          reset();
        } else {
          void logout(true);
        }
      }, 10 * 60 * 1000);
    }

    const events = [
      "pointerdown",
      "keydown",
      "wheel",
      "input",
    ];

    reset();

    events.forEach((event) => {
      window.addEventListener(event, reset);
    });

    return () => {
      clear();

      events.forEach((event) => {
        window.removeEventListener(event, reset);
      });
    };
  }, [logout]);

  // RESET EDITOR

  function closeEditor() {
    setEditor(null);
    dirty.current = false;
  }

  // OPEN TAB OR EDITOR

  function open(
    next: Tab,
    edit = false,
    row?: Row
  ) {
    if (busy.current) return;

    if (
      dirty.current &&
      !window.confirm(
        t(
          "Discard unsaved changes?",
          "هل تريد تجاهل التعديلات غير المحفوظة؟"
        )
      )
    ) {
      return;
    }

    closeEditor();

    setMenu(false);
    setNotice("");
    setTab(next);

    if (edit) {
      setEditor({
        row,
        key: ++serial.current,
      });
    }
  }

  // PREVENT DUPLICATE REQUESTS

  async function run(
    task: () => Promise<void>
  ) {
    if (busy.current || load !== "ready") {
      return;
    }

    busy.current = true;

    setSaving(true);
    setNotice("");

    try {
      await task();
    } catch {
      setNotice(
        t(
          "Change not confirmed. Refresh before retrying.",
          "تعذر تأكيد العملية. راجع البيانات قبل إعادة المحاولة."
        )
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  // REMOVE UNUSED STORAGE FILES

  async function clean(
    table: Exclude<Kind, "skills">,
    path?: string | null
  ) {
    if (!path) return;

    try {
      if (!/^[\w-]+\.[a-z0-9]+$/i.test(path)) {
        throw new Error("Invalid file path");
      }

      const result = await supabase
        .from(table)
        .select("id")
        .eq("image", path)
        .limit(1);

      if (result.error || !result.data) {
        throw new Error("Reference check failed");
      }

      // Preserve shared files
      if (result.data.length > 0) return;

      const removed = await supabase.storage
        .from(buckets[table])
        .remove([path]);

      if (
        removed.error ||
        !removed.data?.length
      ) {
        throw new Error("Storage removal failed");
      }
    } catch {
      setNotice(
        t(
          "Record changed. Check storage for ",
          "تم تحديث السجل. راجع الملف "
        ) + path
      );
    }
  }

  // DELETE SKILL, PROJECT OR CERTIFICATE

  function remove(table: Kind, row: Row) {
    if (editor?.row?.id === row.id) {
      setNotice(
        t(
          "Cancel editing first.",
          "ألغِ التعديل أولًا."
        )
      );

      return;
    }

    if (
      !window.confirm(
        t(
          "Delete this item?",
          "هل تريد حذف هذا العنصر؟"
        )
      )
    ) {
      return;
    }

    void run(async () => {
      const { data, error } = await supabase
        .from(table)
        .delete()
        .eq("id", row.id)
        .select(
          table === "skills"
            ? "id"
            : "id,image"
        )
        .single<Row>();

      if (error || data?.id !== row.id) {
        throw new Error("Deletion not confirmed");
      }

      setRows((previous) => ({
        ...previous,

        [table]: previous[table].filter(
          (item) => item.id !== row.id
        ),
      }));

      if (table !== "skills") {
        await clean(table, data.image);
      }
    });
  }

  // CREATE OR UPDATE RECORDS

  function save(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (tab === "overview" || !editor) {
      return;
    }

    const table = tab;
    const old = editor.row;

    const form = new FormData(
      event.currentTarget
    );

    const text = (key: string) =>
      String(form.get(key) ?? "").trim();

    void run(async () => {
      let payload: Partial<Row>;

      let uploaded = "";

      // SKILLS

      if (table === "skills") {
        const name = text("name");
        const category = text("category");
        const level = Number(text("level"));

        if (
          !name ||
          !category ||
          !text("level") ||
          !Number.isInteger(level) ||
          level < 0 ||
          level > 100
        ) {
          return setNotice(
            t(
              "Check the name, category and level (0–100).",
              "راجع الاسم والفئة والمستوى من 0 إلى 100."
            )
          );
        }

        payload = {
          name,
          category,
          level,
        };
      } else {
        const title = text("title");

        if (!title) {
          return setNotice(
            t(
              "Enter a title.",
              "أدخل العنوان."
            )
          );
        }

        payload = { title };

        // PROJECTS

        if (table === "projects") {
          const description =
            text("description");

          if (!description) {
            return setNotice(
              t(
                "Enter a description.",
                "أدخل وصف المشروع."
              )
            );
          }

          const liveUrl = text("liveUrl");

          const githubUrl = text("githubUrl");

          try {
            for (const url of [
              liveUrl,
              githubUrl,
            ]) {
              if (
                url &&
                !["http:", "https:"].includes(
                  new URL(url).protocol
                )
              ) {
                throw new Error("Invalid URL");
              }
            }
          } catch {
            return setNotice(
              t(
                "Use valid HTTP or HTTPS links.",
                "استعمل روابط HTTP أو HTTPS صحيحة."
              )
            );
          }

          payload = {
            title,
            description,
            description_ar:
              text("description_ar"),
            type: text("type"),
            liveUrl,
            githubUrl,

            technologies: text("technologies")
              .split(",")
              .map((tech) => tech.trim())
              .filter(Boolean),
          };

          if (!old) {
            payload.image = "";
          }
        }

        // FILE UPLOAD

        const file = form.get("file");

        if (
          file instanceof File &&
          file.name
        ) {
          const extension =
            extensions[file.type];

          if (
            !extension ||
            !file.size ||
            (extension === "pdf" &&
              table === "projects")
          ) {
            return setNotice(
              t(
                "Unsupported or empty file.",
                "الملف فارغ أو غير مدعوم."
              )
            );
          }

          uploaded =
            crypto.randomUUID() +
            "." +
            extension;

          const result = await supabase.storage
            .from(buckets[table])
            .upload(uploaded, file, {
              upsert: false,
            });

          if (result.error) {
            return setNotice(
              table === "projects"
                ? t(
                    "Upload failed. Project not saved.",
                    "فشل رفع الصورة. لم يُحفظ المشروع."
                  )
                : t(
                    "Certificate upload failed.",
                    "فشل رفع الشهادة."
                  )
            );
          }

          payload.image = uploaded;
        } else if (table === "certificates") {
          return setNotice(
            t(
              "Choose a file.",
              "اختر ملف الشهادة."
            )
          );
        }
      }

      // SAVE TO DATABASE

      let saved: Row;

      try {
        const query = supabase.from(table);

        const operation = old
          ? query
              .update(payload)
              .eq("id", old.id)
          : query.insert(payload);

        const { data, error } =
          await operation
            .select()
            .single<Row>();

        if (
          error ||
          data?.id == null ||
          (old && data.id !== old.id)
        ) {
          throw new Error(
            "Save not confirmed"
          );
        }

        saved = data;
      } catch {
        return setNotice(
          t(
            "Save not confirmed. Check before retrying. ",
            "تعذر تأكيد الحفظ. راجع السجل والملف قبل المحاولة. "
          ) + uploaded
        );
      }

      // UPDATE LOCAL STATE

      setRows((previous) => ({
        ...previous,

        [table]: old
          ? previous[table].map((item) =>
              item.id === old.id
                ? saved
                : item
            )
          : [saved, ...previous[table]],
      }));

      closeEditor();

      // CLEAN OLD PROJECT IMAGE

      if (
        uploaded &&
        saved.image !== uploaded
      ) {
        setNotice(
          t(
            "Check the uploaded file ",
            "راجع الملف المرفوع "
          ) + uploaded
        );
      } else if (
        uploaded &&
        table === "projects" &&
        old?.image !== uploaded
      ) {
        await clean(table, old?.image);
      }
    });
  }

  // NAVIGATION

  const items = [
    [
      "overview",
      t("Overview", "نظرة عامة"),
      LayoutDashboard,
    ],
    [
      "skills",
      t("Skills", "المهارات"),
      Wrench,
    ],
    [
      "projects",
      t("Projects", "المشاريع"),
      FolderKanban,
    ],
    [
      "certificates",
      t("Certificates", "الشهادات"),
      BadgeCheck,
    ],
  ] as const;

  const heading = items.find(
    (item) => item[0] === tab
  )?.[1];

  const noun =
    tab === "skills"
      ? t("Skill", "مهارة")
      : tab === "projects"
        ? t("Project", "مشروع")
        : t("Certificate", "شهادة");

  const views = statsError
    ? "—"
    : stats?.total ?? "…";

  const old = editor?.row;

  // REUSABLE INPUT

  const field = (
    name: string,
    label: string,
    value: string | number = "",
    type = "text"
  ) => (
    <label className="grid min-w-0 gap-1 text-sm">
      {label}

      <Input
        name={name}
        id={
          name === "name"
            ? "skillName"
            : name
        }
        placeholder={label}
        type={type}
        defaultValue={value}
        className={input}
        dir={
          name === "description_ar"
            ? "rtl"
            : "auto"
        }
        min={
          name === "level" ? 0 : undefined
        }
        max={
          name === "level" ? 100 : undefined
        }
      />
    </label>
  );

  // ADMIN INTERFACE

  return (
    <div
      dir={i18n.dir()}
      className="min-h-screen bg-slate-50
      text-slate-900 dark:bg-slate-950
      dark:text-white lg:flex"
    >
      {/* MOBILE OVERLAY */}

      {menu && (
        <button
          aria-label={t("Close", "إغلاق")}
          onClick={() => setMenu(false)}
          className="fixed inset-0 z-40
          bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={
          (menu ? "flex" : "hidden") +
          " fixed inset-y-0 start-0 z-50 w-64 shrink-0 flex-col gap-2 overflow-auto border-e border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 lg:sticky lg:flex lg:h-screen"
        }
      >
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-bold">
            {t("Admin Panel", "لوحة الإدارة")}
          </h1>

          <button
            className="lg:hidden"
            aria-label={t(
              "Close menu",
              "إغلاق القائمة"
            )}
            onClick={() => setMenu(false)}
          >
            <X />
          </button>
        </div>

        {items.map(([key, label, Icon]) => (
          <button
            key={key}
            disabled={saving}
            aria-current={
              tab === key
                ? "page"
                : undefined
            }
            onClick={() =>
              key === tab
                ? setMenu(false)
                : open(key)
            }
            className={
              "flex items-center gap-3 rounded-xl p-3 " +
              (key === tab
                ? blue
                : "hover:bg-blue-500/10")
            }
          >
            <Icon size={20} />
            {label}
          </button>
        ))}

        {/* LOGOUT DIALOG */}

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              disabled={saving}
              className="mt-auto border text-red-500"
            >
              <LogOut />
              {t("Logout", "تسجيل الخروج")}
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent
            className="bg-white text-slate-900
            dark:bg-slate-900 dark:text-white"
          >
            <AlertDialogTitle>
              {t(
                "Confirm Logout",
                "تأكيد تسجيل الخروج"
              )}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {t(
                "Log out on all devices? Unsaved edits will be lost.",
                "هل تريد تسجيل الخروج من جميع الأجهزة؟ ستفقد التعديلات غير المحفوظة."
              )}
            </AlertDialogDescription>

            <AlertDialogFooter>
              <AlertDialogCancel className="bg-transparent">
                {t("Cancel", "إلغاء")}
              </AlertDialogCancel>

              <AlertDialogAction
                onClick={() => void logout(false)}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {t("Logout", "خروج")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-w-0 flex-1">
        <header
          className="sticky top-0 z-20
          flex flex-wrap items-center gap-3
          bg-white p-5 shadow-sm dark:bg-slate-900"
        >
          <button
            aria-label={t(
              "Open menu",
              "فتح القائمة"
            )}
            className="lg:hidden"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>

          <h2 className="text-xl font-semibold">
            {heading}
          </h2>

          <span
            className="ms-auto flex
            items-center gap-2 text-sm"
          >
            <BarChart3 size={18} />

            {t("Page views", "المشاهدات")}
            {" · "}
            {views}
          </span>

          {/* INACTIVITY WARNING */}

          {warning && (
            <p
              role="alert"
              className="w-full rounded-lg
              bg-amber-100 p-3 text-amber-950"
            >
              {t(
                "Logout in one minute. Click or type to stay.",
                "سيتم تسجيل خروجك خلال دقيقة. اضغط أو اكتب للاستمرار."
              )}
            </p>
          )}

          {/* ERROR NOTIFICATIONS */}

          {notice && (
            <p
              role="alert"
              className="w-full break-words
              text-red-600 dark:text-red-300"
            >
              {notice}
            </p>
          )}
        </header>

        <div className="space-y-4 p-4 md:p-6">
          {/* STATISTICS ERROR */}

          {statsError && (
            <button
              className="underline"
              onClick={() =>
                setStatsRetry((n) => n + 1)
              }
            >
              {t(
                "Retry page views",
                "إعادة تحميل المشاهدات"
              )}
            </button>
          )}

          {/* LOADING ERROR */}

          {load === "error" ? (
            <button
              className="underline"
              onClick={() =>
                setRetry((n) => n + 1)
              }
            >
              {t(
                "Failed to load. Try again",
                "فشل التحميل. أعد المحاولة"
              )}
            </button>
          ) : load === "loading" ? (
            <p role="status">
              {t("Loading...", "جارٍ التحميل...")}
            </p>
          ) : tab === "overview" ? (
            <>
              {/* OVERVIEW CARDS */}

              <div className="grid gap-4 md:grid-cols-3">
                {[
                  [
                    items[1][1],
                    rows.skills.length,
                  ],
                  [
                    items[2][1],
                    rows.projects.length,
                  ],
                  [
                    t(
                      "Page views",
                      "المشاهدات"
                    ),
                    views,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className={panel}
                  >
                    {label}

                    <p className="text-4xl font-bold text-blue-500">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* CHARTS */}

              {stats && (
                <div className="grid gap-4 xl:grid-cols-2">
                  <Chart
                    title={t(
                      "Views by month",
                      "المشاهدات حسب الشهر"
                    )}
                    values={stats.months}
                    color="#3b82f6"
                  />

                  <Chart
                    title={t(
                      "Views by day",
                      "المشاهدات حسب اليوم"
                    )}
                    values={stats.days}
                    color="#10b981"
                  />
                </div>
              )}
            </>
          ) : (
            <fieldset
              className={
                panel + " min-w-0 space-y-5"
              }
              disabled={saving}
              aria-busy={saving}
            >
              {/* ADD BUTTON */}

              <Button
                className={blue}
                onClick={() => open(tab, true)}
              >
                <Plus />

                {t("Add ", "إضافة ") + noun}
              </Button>

              {/* FORM */}

              {editor && (
                <form
                  key={editor.key}
                  noValidate
                  onSubmit={save}
                  onChange={() => {
                    dirty.current = true;
                  }}
                  className="grid gap-4
                  rounded-xl bg-slate-500/10
                  p-4 md:grid-cols-2 xl:grid-cols-3"
                >
                  {/* SKILLS FORM */}

                  {tab === "skills" ? (
                    <>
                      {field(
                        "name",
                        t(
                          "Skill Name",
                          "اسم المهارة"
                        ),
                        old?.name
                      )}

                      {field(
                        "category",
                        t("Category", "الفئة"),
                        old?.category
                      )}

                      {field(
                        "level",
                        t("Level (%)", "المستوى (%)"),
                        old?.level ?? 0,
                        "number"
                      )}
                    </>
                  ) : (
                    <>
                      {/* TITLE */}

                      {field(
                        "title",
                        tab === "projects"
                          ? t("Title", "العنوان")
                          : t(
                              "Certificate title",
                              "عنوان الشهادة"
                            ),
                        old?.title
                      )}

                      {/* PROJECTS FORM */}

                      {tab === "projects" && (
                        <>
                          <label className="grid gap-1 text-sm">
                            {t(
                              "Project type",
                              "نوع المشروع"
                            )}

                            <select
                              className={input}
                              name="type"
                              defaultValue={
                                old?.type || ""
                              }
                            >
                              <option value="">
                                {t(
                                  "Select type",
                                  "اختر النوع"
                                )}
                              </option>

                              <option value="website">
                                Website
                              </option>

                              <option value="ai">
                                AI
                              </option>

                              <option value="uiux">
                                UI/UX
                              </option>

                              <option value="mobile">
                                Mobile
                              </option>

                              <option value="other">
                                {t("Other", "أخرى")}
                              </option>
                            </select>
                          </label>

                          {field(
                            "description",
                            "Description (English)",
                            old?.description
                          )}

                          {field(
                            "description_ar",
                            "الوصف بالعربية",
                            old?.description_ar
                          )}

                          {field(
                            "technologies",
                            t(
                              "Technologies (comma separated)",
                              "التقنيات مفصولة بفاصلة"
                            ),
                            Array.isArray(
                              old?.technologies
                            )
                              ? old.technologies.join(
                                  ", "
                                )
                              : old?.technologies
                          )}

                          {field(
                            "liveUrl",
                            "Live URL",
                            old?.liveUrl
                          )}

                          {field(
                            "githubUrl",
                            "GitHub URL",
                            old?.githubUrl
                          )}
                        </>
                      )}

                      {/* FILE INPUT */}

                      <label className="grid min-w-0 gap-1 text-sm">
                        {tab === "projects"
                          ? t(
                              "Project image",
                              "صورة المشروع"
                            )
                          : t(
                              "Certificate file",
                              "ملف الشهادة"
                            )}

                        <Input
                          className={input}
                          type="file"
                          name="file"
                          accept={Object.keys(
                            extensions
                          )
                            .filter(
                              (key) =>
                                tab ===
                                  "certificates" ||
                                key !==
                                  "application/pdf"
                            )
                            .join(",")}
                        />
                      </label>
                    </>
                  )}

                  {/* SAVE AND CANCEL BUTTONS */}

                  <div className="col-span-full flex gap-2">
                    <Button
                      type="submit"
                      className="bg-emerald-600
                      text-white hover:bg-emerald-700"
                    >
                      {saving
                        ? "..."
                        : old
                          ? t("Update", "تعديل")
                          : t("Add", "إضافة")}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        closeEditor();
                        setNotice("");
                      }}
                    >
                      {t("Cancel", "إلغاء")}
                    </Button>
                  </div>
                </form>
              )}

              {/* RECORDS LIST */}

              <div className="grid gap-3 xl:grid-cols-2">
                {rows[tab].map((row) => {
                  const label =
                    row.name ||
                    row.title ||
                    String(row.id);

                  return (
                    <div
                      key={row.id}
                      className="flex
                      items-center justify-between
                      gap-3 rounded-xl border
                      border-slate-300 p-4
                      dark:border-slate-700"
                    >
                      <div className="min-w-0 break-words">
                        <strong>
                          {tab ===
                            "certificates" && (
                            <Award className="me-1 inline" />
                          )}

                          {label}
                        </strong>

                        {tab === "skills" && (
                          <p>
                            {row.category}
                            {" · "}
                            {row.level}%
                          </p>
                        )}

                        {tab === "projects" && (
                          <>
                            <p className="text-sm text-blue-500">
                              {row.type}
                            </p>

                            <p dir="ltr">
                              {row.description}
                            </p>

                            <p dir="rtl">
                              {row.description_ar}
                            </p>
                          </>
                        )}
                      </div>

                      {/* RECORD ACTIONS */}

                      <div className="flex shrink-0 gap-1">
                        {tab !==
                          "certificates" && (
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={
                              t("Edit ", "تعديل ") +
                              noun +
                              " " +
                              label
                            }
                            onClick={() =>
                              open(tab, true, row)
                            }
                          >
                            <Edit />
                          </Button>
                        )}

                        <Button
                          size="icon"
                          className="bg-red-600
                          text-white hover:bg-red-700"
                          aria-label={
                            t("Delete ", "حذف ") +
                            noun +
                            " " +
                            label
                          }
                          onClick={() =>
                            remove(tab, row)
                          }
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          )}
        </div>
      </main>
    </div>
  );
}
