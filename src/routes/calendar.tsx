import { createFileRoute } from "@tanstack/react-router";
import { CalendarPage } from "@/features/finance/goals-calendar";
export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Money calendar — Money Wizard" },
      { name: "description", content: "Keep track of bills, payments and paydays." },
      { property: "og:title", content: "Money calendar — Money Wizard" },
      { property: "og:description", content: "Keep track of bills, payments and paydays." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});
