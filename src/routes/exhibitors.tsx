import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/exhibitors")({
  head: () =>
    pageHead(
      publicPages["exhibitors"].label + " | GMF India 2027",
      publicPages["exhibitors"].intro,
      publicPages["exhibitors"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="exhibitors" />;
}
