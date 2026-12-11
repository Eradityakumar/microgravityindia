import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india_")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
