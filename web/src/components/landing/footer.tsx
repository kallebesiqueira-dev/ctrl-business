import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";

/*
  CTRL Agency data verified from https://ctrlagency.dev (spec §19):
  tagline "Dall'identità al prodotto", Aosta (Valle d'Aosta, Italia),
  vendite@ctrlagency.dev / amministrazione@ctrlagency.dev.
  Do not add unverified company information here.
*/
export async function LandingFooter() {
  const tc = await getTranslations("common");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-100/60 bg-card px-4 py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            {tc("footerTagline")}
          </p>
          <p className="mt-2 text-xs text-ink-faint">
            CTRL® — Dall&apos;identità al prodotto. Aosta, Valle d&apos;Aosta, Italia.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 text-sm">
          <div>
            <p className="font-semibold text-ink">CTRL Agency</p>
            <ul className="mt-3 space-y-2 text-ink-soft">
              <li>
                <a href="https://ctrlagency.dev" target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                  ctrlagency.dev
                </a>
              </li>
              <li>
                <a href="https://www.instagram.com/ctrlragency" target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-ink">Contatti</p>
            <ul className="mt-3 space-y-2 text-ink-soft">
              <li>
                <a href="mailto:vendite@ctrlagency.dev" className="hover:text-brand-600">
                  vendite@ctrlagency.dev
                </a>
              </li>
              <li>
                <a href="mailto:amministrazione@ctrlagency.dev" className="hover:text-brand-600">
                  amministrazione@ctrlagency.dev
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-brand-100/60 pt-6 text-xs text-ink-faint">
        © {year} CTRL® Agency. {tc("allRightsReserved")}
      </p>
    </footer>
  );
}
