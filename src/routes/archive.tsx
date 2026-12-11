import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/archive")({
  head: () =>
    pageHead(
      publicPages["archive"].label + " | GMF India 2027",
      publicPages["archive"].intro,
      publicPages["archive"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="archive" />;
}
