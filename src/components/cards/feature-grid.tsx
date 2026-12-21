import type { FeatureItem } from "@/config/content";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { FeatureCard } from "./feature-card";

const cols = { 2: "sm:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

type FeatureGridProps = { items: FeatureItem[]; columns?: 2 | 3 | 4; cardClassName?: string };

export function FeatureGrid({ items, columns = 3, cardClassName }: FeatureGridProps) {
  return (
    <div className={cn("grid gap-5", cols[columns])}>
      {items.map((item, i) => (
        <Reveal key={item.title} delay={i * 90}>
          <FeatureCard {...item} className={cardClassName} />
        </Reveal>
      ))}
    </div>
  );
}
