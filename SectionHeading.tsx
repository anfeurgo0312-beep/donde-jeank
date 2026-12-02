import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export default function SectionHeading({ eyebrow, title, description, align = "center", className }: Props) {
  return (
    <div className={cn("mb-12 max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p
        className={cn(
          "mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-brand-orange",
          align === "center" && "justify-center",
        )}
      >
        <span className="h-px w-6 bg-brand-orange" aria-hidden="true" />
        {eyebrow}
        <span className="h-px w-6 bg-brand-orange" aria-hidden="true" />
      </p>
      <h2 className="font-display text-5xl uppercase leading-[0.95] tracking-wide sm:text-6xl">{title}</h2>
      {description && <p className="mt-4 text-base text-brand-muted sm:text-lg">{description}</p>}
    </div>
  );
}
