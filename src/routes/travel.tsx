import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/travel")({
  head: () =>
    pageHead(
      publicPages["travel"].label + " | GMF India 2027",
      publicPages["travel"].intro,
      publicPages["travel"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="travel" />;
}
