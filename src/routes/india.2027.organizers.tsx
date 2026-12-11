import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/india/2027/organizers")({
  beforeLoad: () => {
    throw redirect({ to: "/organizers", statusCode: 301 });
  },
});
