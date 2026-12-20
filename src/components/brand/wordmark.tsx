import { cn } from "@/lib/utils";

type WordmarkProps = {
  className?: string;
};

/**
 * The CRIMSON wordmark: lowercase Bodoni Moda Regular. Wherever the name
 * appears in running interface, it is rendered by this component so the
 * letterforms and spacing stay identical.
 */
export function Wordmark({ className }: WordmarkProps) {
  return <span className={cn("font-heading leading-none", className ?? "")}>crimson</span>;
}
