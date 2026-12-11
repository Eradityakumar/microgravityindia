import { queryOptions } from "@tanstack/react-query";
import { getPublicPlatformData } from "./public-platform.functions";

export const publicPlatformOptions = queryOptions({
  queryKey: ["gmf-public-platform"],
  queryFn: () => getPublicPlatformData(),
  staleTime: 15_000,
});
