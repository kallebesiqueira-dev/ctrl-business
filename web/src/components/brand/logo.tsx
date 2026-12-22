import Image from "next/image";
import { cn } from "@/lib/utils";

/*
  Official CTRL Business logo:
  dark rounded square with a white dollar symbol,
  "CTRL®" and "Business" lockup. No extra taglines allowed.
*/
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/ctrl-business-icon.png"
      alt=""
      width={36}
      height={36}
      className={cn("size-9 shrink-0", className)}
      aria-hidden
    />
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Image
      src={light ? "/images/ctrl-business-logo-dark.png" : "/images/ctrl-business-logo-light.png"}
      alt="CTRL Business"
      width={220}
      height={83}
      className={cn("h-9 w-auto", className)}
      priority
    />
  );
}
