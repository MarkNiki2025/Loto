"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { LotDetailsStep } from "./lot-details-step";
import { LotPhotosStep } from "./lot-photos-step";
import { LotPriceTimeStep } from "./lot-price-time-step";
import { LotReviewStep } from "./lot-review-step";

export function SellLotScreen() {
  const t = useTranslations("sellWizard");
  const [activeStep, setActiveStep] = useState(0);
  const [detailsValid, setDetailsValid] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [draftId, setDraftId] = useState<number | null>(null);
  const [photosReady, setPhotosReady] = useState(false);
  const [scheduleReady, setScheduleReady] = useState(false);
  const steps = [
    t("steps.details"),
    t("steps.photos"),
    t("steps.schedule"),
    t("steps.review"),
  ];

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 content-start gap-6 px-4 py-6 sm:px-6">
      <header className="grid gap-1">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("stepCount", { current: activeStep + 1, total: steps.length })}
        </p>
      </header>

      <nav aria-label={t("stepsLabel")}>
        <ol className="grid grid-cols-4 gap-2">
          {steps.map((label, index) => (
            <li key={label}>
              <button
                type="button"
                aria-current={index === activeStep ? "step" : undefined}
                disabled={index > activeStep}
                onClick={() => setActiveStep(index)}
                className="grid w-full gap-2 text-left text-xs text-muted-foreground disabled:cursor-not-allowed sm:text-sm"
              >
                <span
                  className={`h-1 rounded-full ${
                    index <= activeStep ? "bg-gold" : "bg-border"
                  }`}
                />
                <span className={index === activeStep ? "text-gold" : undefined}>
                  {index + 1}. {label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <section
        aria-labelledby="sell-lot-step-title"
        className="grid min-h-72 content-between gap-8 rounded-2xl border bg-card p-5 sm:p-8"
      >
        <div className="grid gap-3">
          <h2 id="sell-lot-step-title" className="font-display text-xl font-semibold">
            {steps[activeStep]}
          </h2>
          <LotDetailsStep
            hidden={activeStep !== 0}
            onValidityChange={setDetailsValid}
            onDraftCreated={setDraftId}
            onSavedChange={setDetailsSaved}
          />
          {draftId !== null ? (
            <LotPhotosStep
              hidden={activeStep !== 1}
              lotId={draftId}
              onReadyChange={setPhotosReady}
            />
          ) : null}
          {draftId !== null ? (
            <LotPriceTimeStep
              hidden={activeStep !== 2}
              lotId={draftId}
              onReadyChange={setScheduleReady}
            />
          ) : null}
          {draftId !== null ? (
            <LotReviewStep
              hidden={activeStep !== 3}
              lotId={draftId}
            />
          ) : null}
        </div>

        <div className="flex justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={activeStep === 0}
            onClick={() => setActiveStep((step) => step - 1)}
          >
            {t("back")}
          </Button>
          <Button
            type="button"
            disabled={
              activeStep === steps.length - 1 ||
              (activeStep === 0 &&
                (!detailsValid || !detailsSaved || draftId === null)) ||
              (activeStep === 1 && !photosReady) ||
              (activeStep === 2 && !scheduleReady)
            }
            onClick={() => setActiveStep((step) => Math.min(step + 1, steps.length - 1))}
          >
            {t("next")}
          </Button>
        </div>
      </section>
    </div>
  );
}
