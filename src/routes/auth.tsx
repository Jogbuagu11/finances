import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/features/finance/auth";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Money Wizard" },
      { name: "description", content: "Sign in to your private Money Wizard workspace." },
      { property: "og:title", content: "Sign in — Money Wizard" },
      { property: "og:description", content: "Sign in to your private Money Wizard workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});
