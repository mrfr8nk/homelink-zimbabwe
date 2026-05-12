import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { PropertyForm } from "@/components/property/PropertyForm";

export const Route = createFileRoute("/_authenticated/dashboard/properties/new")({
  component: NewPropertyPage,
});

function NewPropertyPage() {
  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main className="relative max-w-3xl mx-auto px-4 pt-28 pb-20">
        <h1 className="font-display text-3xl font-bold">List a property</h1>
        <p className="text-muted-foreground mt-1 mb-8">Fill in the details to publish your listing.</p>
        <PropertyForm />
      </main>
    </div>
  );
}
