import { createFileRoute } from "@tanstack/react-router";
import { WhosWatching } from "@/components/setup";

export const Route = createFileRoute("/profiles")({
  component: ProfilesPage,
});

function ProfilesPage() {
  return <WhosWatching framed />;
}
