CREATE TABLE "NotificationEmailTemplate" (
    "notificationType" "NotificationType" NOT NULL,
    "locale" "Locale" NOT NULL,
    "subject" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "ctaLabel" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationEmailTemplate_pkey" PRIMARY KEY ("notificationType", "locale")
);

CREATE TABLE "NotificationEmailBranding" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "primaryColor" TEXT NOT NULL,
    "buttonColor" TEXT NOT NULL,
    "footerTextUk" TEXT NOT NULL,
    "footerTextEn" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationEmailBranding_pkey" PRIMARY KEY ("id")
);
