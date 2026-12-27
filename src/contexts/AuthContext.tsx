import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { AuthContext, type AuthContextType } from "@/hooks/use-auth";

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  const [auth, setAuth] = useState<AuthContextType>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    let authChanged = false;

    const initializeAuth = async () => {
      try {

        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;
        if (!active || authChanged) return;

        setAuth({
          user: data.session?.user ?? null,
          loading: false,
          error: null,
        });

      } catch {
        if (!active || authChanged) return;

        setAuth({
          user: null,
          loading: false,
          error: "Unable to initialize authentication",
        });
      }
    };

    const { data: { subscription }, } = supabase.auth.onAuthStateChange(
      
      (event, session) => {
        if (!active || event === "INITIAL_SESSION") return;

        authChanged = true;

        setAuth({
          user: session?.user ?? null,
          loading: false,
          error: null,
        });
      }
    );

    void initializeAuth();

    return () => {
      active = false;
      subscription.unsubscribe();
    };

  }, []);

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
};
