import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";

export const Route = createFileRoute("/organizers")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPlatformOptions),
  head: () =>
    pageHead(
      publicPages["organizers"].label + " | GMF India 2027",
      publicPages["organizers"].intro,
      publicPages["organizers"].image,
    ),
  component: Page,
});

function Page() {
  return <PublicPage page="organizers" />;
}
