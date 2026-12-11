import { createFileRoute } from "@tanstack/react-router";
import { BusinessConnectLanding } from "@/components/gmf/business-connect-landing";
import { pageHead } from "@/lib/gmf-content";
import { media } from "@/lib/india-public";

export const Route = createFileRoute("/b2b")({
  head: () =>
    pageHead(
      "GMF Business Connect | International Partnering in Bengaluru",
      "Discover. Connect. Collaborate. International scientific and business partnering at GMF India, 15-16 February 2027. Eligible confirmed ticket required.",
      media.workspace,
    ),
  component: Page,
});

function Page() {
  return <BusinessConnectLanding />;
}
