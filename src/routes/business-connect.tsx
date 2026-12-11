import { createFileRoute } from "@tanstack/react-router";
import { BusinessConnectPage } from "@/components/gmf/business-connect";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/business-connect")({
  ssr: false,
  head: () => ({
    meta: [
      ...pageHead(
        "GMF Business Connect | GMF India 2027",
        "Private B2B matchmaking for confirmed GMF India 2027 participants.",
      ).meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: BusinessConnectPage,
});
