import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/swiss-india-collaboration")({
  head: () =>
    pageHead(
      publicPages["swiss-india-collaboration"].label + " | GMF India 2027",
      publicPages["swiss-india-collaboration"].intro,
      publicPages["swiss-india-collaboration"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="swiss-india-collaboration" />;
}
