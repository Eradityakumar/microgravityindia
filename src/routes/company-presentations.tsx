import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/company-presentations")({
  head: () =>
    pageHead(
      publicPages["company-presentations"].label + " | GMF India 2027",
      publicPages["company-presentations"].intro,
      publicPages["company-presentations"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="company-presentations" />;
}
