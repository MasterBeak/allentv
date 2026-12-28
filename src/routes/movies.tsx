import { createFileRoute } from "@tanstack/react-router";
import { CollectionScreen } from "@/components/screens";

export const Route = createFileRoute("/movies")({
  component: MoviesPage,
});

function MoviesPage() {
  return <CollectionScreen kind="movie" />;
}
