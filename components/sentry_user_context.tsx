"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import type { User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

const setSentryUser = (user: User | null) => {
  if (!user) {
    // 로그아웃 상태에서는 이전 사용자 정보가 Sentry에 남지 않도록 비운다.
    Sentry.setUser(null);
    return;
  }

  Sentry.setUser({
    id: user.id,
    email: user.email,
  });
};

export const SentryUserContext = () => {
  useEffect(() => {
    let isMounted = true;

    const syncCurrentUser = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (error) {
        Sentry.captureException(error, {
          tags: {
            area: "sentry_user_context",
            action: "getSession",
          },
        });

        Sentry.setUser(null);
        return;
      }

      setSentryUser(session?.user ?? null);
    };

    syncCurrentUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // 로그인/로그아웃 상태가 바뀔 때마다 Sentry 사용자 정보도 같이 갱신한다.
      setSentryUser(session?.user ?? null);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return null;
};
