import { cn } from "@/lib/utils";
import { Container } from "./container";

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  tone?: "white" | "surface" | "dark";
  containerClassName?: string;
};

const tones = { white: "bg-white", surface: "bg-surface", dark: "bg-navy-700 text-white" };

export function Section({ tone = "white", className, containerClassName, children, ...props }: SectionProps) {
  return (
    <section className={cn("py-20 scroll-mt-24", tones[tone], className)} {...props}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
