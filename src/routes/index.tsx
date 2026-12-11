import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/gmf/home-page";
import { pageHead } from "@/lib/gmf-content";
import { media } from "@/lib/india-public";
import { inventoryOptions } from "@/lib/commercial-queries";
import { publicPlatformOptions } from "@/lib/public-queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(inventoryOptions),
      context.queryClient.ensureQueryData(publicPlatformOptions),
    ]),
  head: () =>
    pageHead(
      "Global Microgravity Forum India 2027 | Bengaluru | International Science & Industry Summit",
      "Global Microgravity Forum India 2027 in Bengaluru on 15-16 February, connecting space, pharmaceuticals, biotechnology, advanced manufacturing, defence and international business through scientific dialogue, technology exhibition and B2B networking.",
      media.orbit,
    ),
  component: HomePage,
});
