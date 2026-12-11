import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      publicPages["about"].label + " | GMF India 2027",
      publicPages["about"].intro,
      publicPages["about"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="about" />;
}
