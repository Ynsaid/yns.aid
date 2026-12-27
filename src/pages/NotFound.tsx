import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const ar =
    useTranslation().i18n.dir() === "rtl";

  return (
    <main className="grid min-h-screen place-content-center gap-4 bg-background px-4 text-center text-foreground">
      <h1 className="text-4xl font-bold">
        404
      </h1>

      <p>
        {ar
          ? "الصفحة غير موجودة"
          : "Page not found"}
      </p>

      <Link
        to="/"
        className="text-blue-600 underline dark:text-blue-400"
      >
        {ar
          ? "العودة للرئيسية"
          : "Return home"}
      </Link>
    </main>
  );
}
