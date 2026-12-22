"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppointmentModal } from "@/components/calendar/appointment-modal";

export function NewAppointmentForm({
  leads,
}: {
  leads: Array<{ id: string; companyName: string }>;
}) {
  const t = useTranslations("calendar");
  const [open, setOpen] = useState(false);
  const [todayIso, setTodayIso] = useState("");

  return (
    <>
      <Button
        onClick={() => {
          setTodayIso(new Date().toISOString());
          setOpen(true);
        }}
      >
        <Plus className="size-4" />
        {t("newAppointment")}
      </Button>
      {open && todayIso && (
        <AppointmentModal
          leads={leads}
          selectedDayIso={todayIso}
          defaultWithMeet
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
