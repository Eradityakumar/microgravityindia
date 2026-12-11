import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/workshops")({
  head: () =>
    pageHead(
      publicPages["workshops"].label + " | GMF India 2027",
      publicPages["workshops"].intro,
      publicPages["workshops"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="workshops" />;
}
