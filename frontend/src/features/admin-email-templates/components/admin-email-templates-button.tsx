"use client";

import { Settings2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/entities/user";
import { EmailTemplatesDrawer } from "./email-templates-drawer";

export function AdminEmailTemplatesButton() {
  const user = useCurrentUser();
  const t = useTranslations("adminEmailTemplates");
  const [open, setOpen] = useState(false);

  if (user?.role !== "ADMIN") return null;

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t("openSettings")}
        title={t("openSettings")}
        onClick={() => setOpen(true)}
      >
        <Settings2 aria-hidden />
      </Button>
      <EmailTemplatesDrawer open={open} onOpenChange={setOpen} />
    </>
  );
}
