import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";

export const Route = createFileRoute("/speakers")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPlatformOptions),
  head: () =>
    pageHead(
      publicPages["speakers"].label + " | GMF India 2027",
      publicPages["speakers"].intro,
      publicPages["speakers"].image,
    ),
  component: Page,
});

function Page() {
  return <PublicPage page="speakers" />;
}
