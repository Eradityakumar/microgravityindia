import { queryOptions } from "@tanstack/react-query";
import { publicInventory } from "./commercial.functions";
export const inventoryOptions = queryOptions({
  queryKey: ["gmf-public-inventory"],
  queryFn: () => publicInventory(),
  staleTime: 15000,
});
