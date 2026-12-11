import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/gmf/admin-page";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      ...pageHead(
        "Private Administration | GMF India 2027",
        "Authorized administration of private GMF India expressions of interest.",
      ).meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});
