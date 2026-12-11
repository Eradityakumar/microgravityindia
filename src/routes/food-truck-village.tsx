import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/food-truck-village")({
  head: () =>
    pageHead(
      publicPages["food-truck-village"].label + " | GMF India 2027",
      publicPages["food-truck-village"].intro,
      publicPages["food-truck-village"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="food-truck-village" />;
}
