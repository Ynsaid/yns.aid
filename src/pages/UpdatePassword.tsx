import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

let recovery = new Promise<string | null>((resolve) => {
  const url = new URL(window.location.href);

  const callback =
    new URLSearchParams(url.hash.slice(1))
      .get("type") === "recovery" ||
    url.searchParams.has("code");

  if (
    !callback ||
    url.pathname !== "/update-password"
  ) {
    resolve(null);
    return;
  }

  const timer = window.setTimeout(() => {
    finish(null);
  }, 15000);

  const { data } = supabase.auth.onAuthStateChange(
    (event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        finish(session?.user.id ?? null);
      }
    }
  );

  function finish(id: string | null) {
    window.clearTimeout(timer);
    data.subscription.unsubscribe();
    resolve(id);
  }
});

export default function UpdatePassword() {
  const ar = useTranslation().i18n.dir() === "rtl";

  const [id, setId] = useState<string | null>();

  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const busy = useRef(false);

  useEffect(() => {
    let active = true;

    void recovery.then((value) => {
      if (active) setId(value);
    });

    const { data } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT") {
          recovery = Promise.resolve(null);
          setId(null);
        }

        if (event === "SIGNED_IN") {
          setId((previous) =>
            previous &&
            previous !== session?.user.id
              ? null
              : previous
          );
        }
      }
    );

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!id || done || busy.current) return;

    const password = String(
      new FormData(event.currentTarget)
        .get("password") ?? ""
    );

    busy.current = true;
    setSaving(true);
    setError("");

    try {
      const user = await supabase.auth.getUser();

      if (
        user.error ||
        user.data.user?.id !== id
      ) {
        setId(null);
        return;
      }

      const change = await supabase.auth.updateUser({
        password,
      });

      if (change.error) throw change.error;

      recovery = Promise.resolve(null);

      setDone(true);

      const logout = await supabase.auth.signOut({
        scope: "local",
      });

      if (logout.error) {
        setError(
          ar
            ? "تم تغيير كلمة المرور، سجّل الخروج يدويًا."
            : "Password changed. Sign out manually."
        );
      }
    } catch {
      setError(
        ar
          ? "تحقق من الاتصال وشروط كلمة المرور."
          : "Check your connection and password requirements."
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <main
      className="grid min-h-screen place-items-center
      bg-slate-950 p-5 text-white"
    >
      <section
        className="w-full max-w-sm space-y-4
        rounded-xl bg-white/5 p-6"
      >
        {done ? (
          <p className="text-green-400" role="status">
            {ar
              ? "تم تغيير كلمة المرور بنجاح."
              : "Password updated."}
          </p>
        ) : id === undefined ? (
          <p role="status">
            {ar
              ? "جارٍ التحقق من الرابط..."
              : "Checking recovery link..."}
          </p>
        ) : !id ? (
          <p role="alert" className="text-red-400">
            {ar
              ? "الرابط غير صالح. اطلب رابط استرجاع جديدًا."
              : "Recovery link unavailable. Request a new link."}
          </p>
        ) : (
          <form
            onSubmit={submit}
            className="space-y-4"
          >
            <label htmlFor="new-password">
              {ar
                ? "كلمة المرور الجديدة"
                : "New password"}
            </label>

            <Input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              disabled={saving}
              dir="ltr"
              className="bg-white/10 text-white"
            />

            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white"
            >
              {saving
                ? "..."
                : ar
                  ? "حفظ"
                  : "Save"}
            </Button>
          </form>
        )}

        {error && (
          <p role="alert" className="text-amber-300">
            {error}
          </p>
        )}

        <Link
          to="/login"
          replace
          className="block underline"
        >
          {ar ? "العودة للدخول" : "Back to Login"}
        </Link>
      </section>
    </main>
  );
}
