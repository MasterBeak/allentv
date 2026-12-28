import { createFileRoute } from "@tanstack/react-router";
import { TitleScreen } from "@/components/screens";

export const Route = createFileRoute("/title/$titleId")({
  component: TitlePage,
});

function TitlePage() {
  const { titleId } = Route.useParams();
  return <TitleScreen titleId={titleId} />;
}
