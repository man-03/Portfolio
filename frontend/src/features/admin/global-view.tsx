"use client";

import { PublicPortfolio } from "@/components/portfolio/public-portfolio";
import { FormBanner, LoadingBlock } from "@/components/ui/feedback";
import { usePortfolioSettings } from "@/features/admin/portfolio-settings";
import { useSession } from "@/hooks/use-session";

export function GlobalView() {
  const session = useSession();
  const settings = usePortfolioSettings();

  if (!session) {
    return <LoadingBlock label="Checking your session" />;
  }

  return (
    <>
      {settings.error ? <FormBanner message={settings.error} /> : null}
      <PublicPortfolio
        userName={session.userName}
        mode="preview"
        sectionOrder={settings.hydrated ? settings.order : undefined}
        hiddenSections={settings.hydrated ? settings.hidden : undefined}
      />
    </>
  );
}
