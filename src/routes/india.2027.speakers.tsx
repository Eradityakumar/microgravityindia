import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/speakers")({
  beforeLoad: () => {
    throw redirect({ to: "/speakers", statusCode: 301 });
  },
});
