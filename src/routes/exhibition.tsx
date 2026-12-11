import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";

export const Route = createFileRoute("/exhibition")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPlatformOptions),
  head: () =>
    pageHead(
      publicPages["exhibition"].label + " | GMF India 2027",
      publicPages["exhibition"].intro,
      publicPages["exhibition"].image,
    ),
  component: Page,
});

function Page() {
  return <PublicPage page="exhibition" />;
}
