import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/screens";

export const Route = createFileRoute("/")({
  component: HomeScreen,
});
