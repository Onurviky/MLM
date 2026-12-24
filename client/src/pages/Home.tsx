import { useCallback, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useFeaturedProducts } from "@/hooks/useProducts";
import { LookbookBanner } from "@/components/lookbook/LookbookBanner";
import { FloatingGarments } from "@/components/lookbook/FloatingGarments";
import { ModelFit } from "@/components/lookbook/ModelFit";
import { RackSelector } from "@/components/lookbook/RackSelector";
import { BigPhotos } from "@/components/lookbook/BigPhotos";
import { GalleryModal } from "@/components/lookbook/GalleryModal";
import type { Garment } from "@/components/lookbook/data";

export function Home() {
  const { data, isLoading } = useFeaturedProducts();
  const [gallery, setGallery] = useState<Garment | null>(null);
  const closeGallery = useCallback(() => setGallery(null), []);

  return (
    <div>
      <LookbookBanner />
      <FloatingGarments onOpen={setGallery} />
      <ModelFit />
      <RackSelector onOpen={setGallery} />
      <BigPhotos />

      {(isLoading || (data?.items.length ?? 0) > 0) && (
        <section id="destacados" className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-12">
            <h2 className="font-heading text-4xl tracking-wide text-ink">Destacados</h2>
          </div>
          {isLoading ? <Spinner /> : <ProductGrid products={data?.items ?? []} />}
        </section>
      )}

      <section className="border-y border-border bg-surface px-6 py-24">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-heading text-3xl leading-tight tracking-wide text-ink sm:text-5xl">
            Sin logos gritados. Sin temporadas. Solo la marca, bordada, en negro.
          </p>
        </div>
      </section>

      <GalleryModal garment={gallery} onClose={closeGallery} />
    </div>
  );
}
