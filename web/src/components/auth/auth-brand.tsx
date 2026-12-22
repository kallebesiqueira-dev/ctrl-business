import Image from "next/image";
import { cn } from "@/lib/utils";

export function AuthBrand({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Image
      src={inverted ? "/images/ctrl-business-logo-dark.png" : "/images/ctrl-business-logo-light.png"}
      alt="CTRL Business"
      width={240}
      height={91}
      className={cn("h-12 w-auto", className)}
      priority
    />
  );
}
