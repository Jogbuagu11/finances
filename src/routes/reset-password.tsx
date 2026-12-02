import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/features/finance/auth";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Money Wizard" },
      { name: "description", content: "Securely reset your Money Wizard account password." },
      { property: "og:title", content: "Reset password — Money Wizard" },
      { property: "og:description", content: "Securely reset your Money Wizard account password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});
