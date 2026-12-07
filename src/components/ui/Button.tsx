import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "whatsapp";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-orange text-black hover:bg-brand-orange-dark shadow-[0_8px_30px_-8px_rgba(255,140,26,0.55)]",
  outline: "border border-white/20 text-white hover:border-brand-orange hover:text-brand-orange",
  ghost: "text-brand-muted hover:text-white",
  whatsapp: "bg-[#25D366] text-black hover:bg-[#1FB855]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-14 px-7 text-base",
};

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  size?: Size;
  external?: boolean;
};

/** Botón-enlace reutilizable. Usa `external` para abrir en pestaña nueva. */
export default function ButtonLink({
  variant = "primary",
  size = "md",
  external,
  className,
  children,
  ...props
}: Props) {
  return (
    <a
      {...props}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold uppercase tracking-wide transition-all duration-200 active:scale-[0.97]",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </a>
  );
}
