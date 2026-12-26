import { useEffect, useRef } from "react";

import { supabase } from "@/lib/supabase";

export default function useTrackVisitor() {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;

    sent.current = true;

    async function track() {
      const { error } = await supabase
        .from("Visitors")
        .insert({
          user_agent: navigator.userAgent,
        });

      if (error) throw error;
    }

    void track().catch(() => {
      console.warn("View not recorded");
    });
  }, []);
}
