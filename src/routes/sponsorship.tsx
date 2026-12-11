import { createFileRoute } from "@tanstack/react-router";
import { SponsorshipPage } from "@/components/gmf/commercial-pages";
import { inventoryOptions } from "@/lib/commercial-queries";
import { publicPlatformOptions } from "@/lib/public-queries";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";

export const Route = createFileRoute("/sponsorship")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(inventoryOptions),
      context.queryClient.ensureQueryData(publicPlatformOptions),
    ]),
  head: () =>
    pageHead(
      publicPages["sponsorship"].label + " | GMF India 2027",
      publicPages["sponsorship"].intro,
      publicPages["sponsorship"].image,
    ),
  component: Page,
});

function Page() {
  return <SponsorshipPage />;
}
