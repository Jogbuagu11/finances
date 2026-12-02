import { createFileRoute } from "@tanstack/react-router";
import { GoalsPage } from "@/features/finance/goals-calendar";
export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { title: "Financial goals — Money Wizard" },
      { name: "description", content: "Build your savings, payoff and business goals." },
      { property: "og:title", content: "Financial goals — Money Wizard" },
      { property: "og:description", content: "Build your savings, payoff and business goals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GoalsPage,
});
