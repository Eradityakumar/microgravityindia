import { createFileRoute } from "@tanstack/react-router";
import { ExhibitorPortalPage } from "@/components/gmf/commercial-pages";
import { pageHead } from "@/lib/gmf-content";

export const Route = createFileRoute("/exhibitor-portal")({
  head: () => ({
    meta: [
      ...pageHead(
        "Exhibitor Portal | GMF India 2027",
        "Confirmed exhibitors assign four complimentary delegate passes per booth and designate one VIP Lounge representative. Opening soon.",
      ).meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ExhibitorPortalPage,
});
