import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/finance/settings";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings and data — Money Wizard" },
      { name: "description", content: "Manage, import and export your private financial records." },
      { property: "og:title", content: "Settings and data — Money Wizard" },
      {
        property: "og:description",
        content: "Manage, import and export your private financial records.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});
