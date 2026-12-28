import { createFileRoute } from "@tanstack/react-router";
import { CollectionScreen } from "@/components/screens";

export const Route = createFileRoute("/shows")({
  component: ShowsPage,
});

function ShowsPage() {
  return <CollectionScreen kind="series" />;
}
