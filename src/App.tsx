import {
  lazy,
  Suspense,
  useEffect,
} from "react";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { useTranslation } from "react-i18next";

import { Toaster } from "@/components/ui/toaster";

import {
  Toaster as Sonner,
} from "@/components/ui/sonner";

import {
  TooltipProvider,
} from "@/components/ui/tooltip";

import {
  AuthProvider,
} from "@/contexts/AuthContext";

import {
  ThemeProvider,
} from "@/contexts/ThemeContext";

import ProtectedRoute from "@/components/ProtectedRoute";

import FreeConsultation from "@/components/portfolio/FreeConsultation";

import Index from "./pages/Index";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import UpdatePassword from "./pages/UpdatePassword";

const Admin = lazy(() => import("./pages/Admin"));

const queryClient = new QueryClient();

const App = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang =
      i18n.resolvedLanguage || i18n.language;

    document.documentElement.dir = i18n.dir();
  }, [i18n, i18n.language]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <div className="min-h-screen transition-colors duration-300">
            <Toaster />
            <Sonner />

            <AuthProvider>
              <BrowserRouter>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <>
                        <Index />
                        <FreeConsultation />
                      </>
                    }
                  />

                  <Route
                    path="/login"
                    element={<Login />}
                  />

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <Suspense
                          fallback={
                            <div
                              role="status"
                              className="min-h-screen
                              grid place-items-center"
                            >
                              {i18n.dir() === "rtl"
                                ? "جارٍ التحميل..."
                                : "Loading..."}
                            </div>
                          }
                        >
                          <Admin />
                        </Suspense>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/update-password"
                    element={<UpdatePassword />}
                  />

                  <Route
                    path="*"
                    element={<NotFound />}
                  />
                </Routes>
              </BrowserRouter>
            </AuthProvider>
          </div>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
