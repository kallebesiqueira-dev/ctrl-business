"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { landingBootScript } from "./motion";

export function LandingBoot() {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: landingBootScript }} />;
  });

  return null;
}
