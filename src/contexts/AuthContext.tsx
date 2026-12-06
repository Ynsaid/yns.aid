
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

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

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
};
