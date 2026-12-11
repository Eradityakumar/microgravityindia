import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/gmf/public-page";
import { publicPages } from "@/lib/india-public";
import { pageHead } from "@/lib/gmf-content";
export const Route = createFileRoute("/vip-lounge")({
  head: () =>
    pageHead(
      publicPages["vip-lounge"].label + " | GMF India 2027",
      publicPages["vip-lounge"].intro,
      publicPages["vip-lounge"].image,
    ),
  component: Page,
});
function Page() {
  return <PublicPage page="vip-lounge" />;
}
