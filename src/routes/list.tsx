import { createFileRoute } from "@tanstack/react-router";
import { ListScreen } from "@/components/screens";

export const Route = createFileRoute("/list")({
  component: ListScreen,
});
