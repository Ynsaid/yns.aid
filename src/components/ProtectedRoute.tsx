import type { ReactElement } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

type Props = { children: ReactElement };

export default function ProtectedRoute({ children }: Props) {
  const { user, loading, error: authError } = useAuth();
  const { i18n } = useTranslation();
  const ar = i18n.dir() === "rtl";


  const access = useQuery({
    queryKey: ["portfolio-admin", user?.id],
    enabled: Boolean(user?.id) && !loading && !authError,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase
        .rpc("yns_is_portfolio_admin")
        .abortSignal(signal);

      if (error || typeof data !== "boolean") {
        throw new Error("Admin verification failed");
      }
      return data;
    },
    retry: false,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
  });

  const panel = "min-h-screen grid place-content-center gap-4 bg-slate-950 px-4 text-center text-white";
  const link = "rounded-md px-3 py-2 text-blue-300 underline focus-visible:outline";

  if (authError || (user && (access.isError || access.isPaused))) {
    return (
      <main className={panel}>
        <p role="alert">
          {ar ? "تعذّر التحقق من الصلاحيات." : "Unable to verify access."}
        </p>
        <button type="button" className={link} onClick={() => window.location.reload()}>
          {ar ? "إعادة المحاولة" : "Try again"}
        </button>
        <Link to="/" className={link}>{ar ? "الرئيسية" : "Home"}</Link>
      </main>
    );
  }

  if (!loading && !user) return <Navigate to="/login" replace />;

  if (loading || !user || access.isPending || !access.isFetchedAfterMount) {
    return (
      <main className={panel}>
        <p role="status">{ar ? "جارٍ التحقق من الصلاحيات…" : "Checking access…"}</p>
      </main>
    );
  }

  if (access.data !== true) {
    return (
      <main className={panel}>
        <h1 className="text-xl font-semibold">
          {ar ? "هذا الحساب لا يملك صلاحية الإدارة." : "This account has no admin access."}
        </h1>
        <Link to="/" className={link} replace>{ar ? "الرئيسية" : "Home"}</Link>
        <Link to="/login" className={link} replace>
          {ar ? "الدخول بحساب آخر" : "Use another account"}
        </Link>
      </main>
    );
  }

  return children;
}
