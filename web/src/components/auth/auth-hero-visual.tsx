import Image from "next/image";

export function AuthHeroVisual({ alt }: { alt: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <Image
        src="/auth/ctrl-mascot-laptop.webp"
        alt={alt}
        width={1922}
        height={1174}
        priority
        className="relative z-10 h-auto w-full"
      />
    </div>
  );
}
