"use client";

import { Analytics } from "@vercel/analytics/next";
import { sanitizeAnalyticsEvent } from "@/lib/analyticsPrivacy";

export function PrivacyAnalytics() {
  return <Analytics beforeSend={sanitizeAnalyticsEvent} />;
}
