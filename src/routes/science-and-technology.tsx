import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/science-and-technology")({
  head: () =>
    pageHead(
      publicPages["science-and-technology"].label + " | GMF India 2027",
      publicPages["science-and-technology"].intro,
      publicPages["science-and-technology"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="science-and-technology" />;
}
