import { cn, getInitials } from "@/lib/utils";

const palette = ["bg-blue-500", "bg-amber-500", "bg-emerald-500", "bg-purple-500", "bg-red-500", "bg-pink-500", "bg-cyan-500"];

type AvatarProps = {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
};

const sizes = { sm: "size-10 text-sm", md: "size-14 text-lg", lg: "size-20 text-2xl", xl: "size-28 text-3xl" };

function colorFor(name: string) {
  const sum = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return palette[sum % palette.length];
}

export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  const base = cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white", sizes[size], className);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={cn(base, "object-cover")} />;
  }
  return <span className={cn(base, colorFor(name))}>{getInitials(name)}</span>;
}
