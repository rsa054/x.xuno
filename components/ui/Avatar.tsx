import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Avatar({
  name,
  color = "#07b675",
  size = 44,
  className,
}: {
  name: string;
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid place-items-center rounded-full font-bold text-white shrink-0",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: size * 0.38,
      }}
    >
      {initialsOf(name)}
    </div>
  );
}
