"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const FAQ_COUNT = 5;

export function FaqSection() {
  const t = useTranslations("landing.faq");
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="px-4 pb-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-3xl font-bold text-ink">{t("title")}</h2>
        <div className="mt-8 space-y-3">
          {Array.from({ length: FAQ_COUNT }, (_, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="overflow-hidden rounded-xl2 bg-card shadow-card">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-ink">{t(`items.${i}.q`)}</span>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-brand-600 transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    >
                      <p className="px-6 pb-5 text-sm leading-relaxed text-ink-soft">
                        {t(`items.${i}.a`)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
