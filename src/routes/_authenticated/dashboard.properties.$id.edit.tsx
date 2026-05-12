import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/site/Navbar";
import { PropertyForm } from "@/components/property/PropertyForm";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/properties/$id/edit")({
  component: EditPropertyPage,
});

function EditPropertyPage() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["edit-prop", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("properties").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <main className="relative max-w-3xl mx-auto px-4 pt-28 pb-20">
        <h1 className="font-display text-3xl font-bold">Edit property</h1>
        {isLoading || !data ? (
          <div className="grid place-items-center py-20">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mt-8">
            <PropertyForm
              propertyId={id}
              initial={{
                ...data,
                available_from: data.available_from ?? "",
                suburb: data.suburb ?? "",
                address: data.address ?? "",
                description: data.description ?? "",
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}
