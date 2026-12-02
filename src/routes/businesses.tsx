import { createFileRoute } from "@tanstack/react-router";
import { BusinessPage } from "@/features/finance/business";
export const Route = createFileRoute("/businesses")({
  head: () => ({
    meta: [
      { title: "Business finances — Money Wizard" },
      { name: "description", content: "Plan business revenue, costs, hiring and owner pay." },
      { property: "og:title", content: "Business finances — Money Wizard" },
      {
        property: "og:description",
        content: "Plan business revenue, costs, hiring and owner pay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BusinessPage,
});
