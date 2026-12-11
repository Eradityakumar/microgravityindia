import { createFileRoute } from "@tanstack/react-router";
import { DelegatePage } from "@/components/gmf/commercial-pages";
import { pageHead } from "@/lib/gmf-content";

export const Route = createFileRoute("/delegate")({
  head: () => ({
    meta: [
      ...pageHead(
        "Delegate Account | GMF India 2027",
        "GMF India registration opening soon. Delegate accounts and digital event tickets remain inactive until organizer authorization.",
      ).meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: DelegatePage,
});
