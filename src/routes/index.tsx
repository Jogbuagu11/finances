import { createFileRoute } from "@tanstack/react-router";
import { PersonalDashboard } from "@/features/finance/dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Personal overview — Money Wizard" },
      { name: "description", content: "A clear view of your income, spending, savings and debt." },
      { property: "og:title", content: "Personal overview — Money Wizard" },
      {
        property: "og:description",
        content: "A clear view of your income, spending, savings and debt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PersonalDashboard,
});
