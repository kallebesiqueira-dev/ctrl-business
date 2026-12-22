import Image from "next/image";

export function AuthHeroVisual({ alt }: { alt: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div
        className="pointer-events-none absolute inset-x-[12%] bottom-[6%] h-24 rounded-full bg-[#7c3aed]/45 blur-3xl"
        aria-hidden
      />
      <Image
        src="/auth/ctrl-mascot-laptop.webp"
        alt={alt}
        width={1922}
        height={1174}
        priority
        className="relative z-10 h-auto w-full drop-shadow-[0_28px_50px_rgb(76_29_149_/_0.45)]"
      />
    </div>
  );
}
