import { createFileRoute } from "@tanstack/react-router";
import { ServicePicker } from "@/components/setup";

export const Route = createFileRoute("/services")({
  component: ServicesPage,
});

function ServicesPage() {
  return <ServicePicker mode="edit" />;
}
