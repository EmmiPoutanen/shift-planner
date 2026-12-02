/** Shared native button with typed visual variants and caller utility overrides. */
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";

const variants = cva(
  "inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md border px-3 py-2 text-sm/5 font-semibold",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-white",
        outline: "border-line-strong bg-surface text-heading shadow-card",
        ghost: "border-transparent bg-transparent text-muted",
        destructive: "border-transparent bg-danger text-white",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

/** Native props are forwarded; additional utilities can override the defaults. */
export function Button({
  className,
  variant,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof variants>) {
  return (
    <button className={twMerge(variants({ variant }), className)} {...props} />
  );
}
