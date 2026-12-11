import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/floor-plan")({
  head: () =>
    pageHead(
      publicPages["floor-plan"].label + " | GMF India 2027",
      publicPages["floor-plan"].intro,
      publicPages["floor-plan"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="floor-plan" />;
}
