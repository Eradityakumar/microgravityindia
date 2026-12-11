import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/venue")({
  head: () =>
    pageHead(
      publicPages["venue"].label + " | GMF India 2027",
      publicPages["venue"].intro,
      publicPages["venue"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="venue" />;
}
