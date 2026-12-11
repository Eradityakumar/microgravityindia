import { useEffect, useState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { publicPlatformOptions } from "@/lib/public-queries";
import { formatInrFromMinor } from "@/lib/registration";
import {
  boothGridItems,
  boothGridSpecs,
  exhibitionPackageCodes,
  type BoothGridItem,
  type ExhibitionPackageCode,
} from "@/lib/exhibitor";

export function FloorPlan({
  onEnquire,
}: {
  onEnquire?: (category: ExhibitionPackageCode, boothId: string) => void;
}) {
  const { data: platform } = useQuery(publicPlatformOptions);
  const [filter, setFilter] = useState<ExhibitionPackageCode | "all">("all");
  const defaultAvailable = boothGridItems.find((b) => !b.blocked) ?? boothGridItems[0];
  const [selected, setSelected] = useState<BoothGridItem | undefined>(defaultAvailable);

  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get("category");
    const matched = exhibitionPackageCodes.find((c) => c === cat);
    if (matched) {
      setFilter(matched);
      const firstOpen =
        boothGridItems.find((b) => b.category === matched && !b.blocked) ??
        boothGridItems.find((b) => b.category === matched);
      if (firstOpen) setSelected(firstOpen);
    }
  }, []);

  const priceByCategory = new Map<ExhibitionPackageCode, number>();
  for (const spec of boothGridSpecs) {
    priceByCategory.set(spec.category, spec.unitPriceMinor);
  }
  for (const pkg of platform?.exhibitionPackages ?? []) {
    if (pkg.price_minor > 0) priceByCategory.set(pkg.code, pkg.price_minor);
  }

  function unitPriceFor(category: ExhibitionPackageCode): string {
    return formatInrFromMinor(priceByCategory.get(category) ?? 0);
  }

  function selectCategory(next: ExhibitionPackageCode | "all") {
    setFilter(next);
    if (next === "all") return;
    const firstOpen =
      boothGridItems.find((b) => b.category === next && !b.blocked) ??
      boothGridItems.find((b) => b.category === next);
    if (firstOpen) setSelected(firstOpen);
  }

  const visibleBooths = boothGridItems.filter((b) => filter === "all" || b.category === filter);

  return (
    <section
      id="floor-plan"
      className="floor-tool"
      aria-label="Interactive exhibition booth layout"
    >
      <p className="eyebrow">EXHIBITION BOOTH LAYOUT &amp; UNIT PRICING</p>
      <div className="booth-filters" aria-label="Filter booths by category">
        <Button
          type="button"
          variant={filter === "all" ? "default" : "outline"}
          aria-pressed={filter === "all"}
          onClick={() => selectCategory("all")}
        >
          All {boothGridItems.length} booths
        </Button>
        {boothGridSpecs.map((spec) => (
          <Button
            type="button"
            key={spec.category}
            variant={filter === spec.category ? "default" : "outline"}
            aria-pressed={filter === spec.category}
            onClick={() => selectCategory(spec.category)}
          >
            {`${spec.label} (${spec.count}) · ${unitPriceFor(spec.category)}`}
          </Button>
        ))}
      </div>

      <div className="booth-legend" aria-label="Booth status legend">
        <span>
          <i className="booth-legend-dot booth-legend-available" aria-hidden="true" />
          Available for booking
        </span>
        <span>
          <i className="booth-legend-dot booth-legend-blocked" aria-hidden="true" />
          Reserved
        </span>
      </div>

      <div className="booth-tool-layout">
        <div className="booth-grid">
          {visibleBooths.map((b) => {
            const isSelected = selected?.id === b.id;
            const unitPrice = unitPriceFor(b.category);
            return (
              <Button
                type="button"
                variant="outline"
                key={b.id}
                className={`booth-tile booth-${b.category}${b.blocked ? " booth-blocked" : ""}${
                  isSelected ? " booth-selected" : ""
                }`}
                aria-label={`${b.label} booth ${b.id}, ${unitPrice} (${b.blocked ? "Reserved" : "Available"})`}
                aria-pressed={isSelected}
                onClick={() => setSelected(b)}
              >
                <span className="booth-tile-code">{b.id}</span>
                <span className="booth-tile-price">{unitPrice}</span>
                {b.blocked && <Lock className="booth-tile-lock" size={10} aria-hidden="true" />}
              </Button>
            );
          })}
        </div>

        <div className="booth-detail" aria-live="polite">
          {selected && (
            <>
              <p className="eyebrow">
                {selected.label.toUpperCase()} · {selected.blocked ? "RESERVED" : "AVAILABLE"}
              </p>
              <h2>{selected.id}</h2>
              <p className="booth-detail-price">
                Unit price: <strong>{unitPriceFor(selected.category)}</strong>
              </p>
              <p>
                Dimensions: {selected.dimensions} · Exhibition space: {selected.areaSqm} m²
              </p>
              {selected.blocked ? (
                <>
                  <p>
                    This booth position is already reserved. Please select an available stall to
                    book.
                  </p>
                  <Button type="button" variant="outline" disabled>
                    <Lock size={14} /> Reserved
                  </Button>
                </>
              ) : (
                <>
                  <p>Select this stall to proceed with your exhibition booth booking enquiry.</p>
                  {onEnquire ? (
                    <Button type="button" onClick={() => onEnquire(selected.category, selected.id)}>
                      Book Stall <ArrowUpRight />
                    </Button>
                  ) : (
                    <Button asChild>
                      <a
                        href={`/exhibition?category=${encodeURIComponent(selected.category)}&booth=${encodeURIComponent(selected.id)}#book-booth`}
                      >
                        Book Stall <ArrowUpRight />
                      </a>
                    </Button>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
