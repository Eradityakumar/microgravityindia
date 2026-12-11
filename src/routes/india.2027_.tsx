import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027_")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
