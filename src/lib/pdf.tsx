import React from "react";
import { Font, renderToBuffer } from "@react-pdf/renderer";
import type { CvRecord } from "@/lib/types";
import { resolveTemplateId, type TemplateId } from "@/lib/templates";
import { noHyphen } from "@/lib/pdf-shared";
import { SidebarDocument } from "@/lib/pdf-templates/sidebar";
import { TwoColumnDocument } from "@/lib/pdf-templates/twocolumn";
import { MinimalDocument } from "@/lib/pdf-templates/minimal";
import { NavyDocument } from "@/lib/pdf-templates/navy";
import { RoseDocument } from "@/lib/pdf-templates/rose";
import { MonoDocument } from "@/lib/pdf-templates/mono";
import { PortraitDocument } from "@/lib/pdf-templates/portrait";
import { CutoutDocument } from "@/lib/pdf-templates/cutout";

// Global: never insert mid-word hyphens in any PDF text.
Font.registerHyphenationCallback(noHyphen);

function CvDocument({ cv }: { cv: CvRecord }) {
  const templateId: TemplateId = resolveTemplateId(cv.templateId);
  switch (templateId) {
    case "twocolumn":
      return <TwoColumnDocument cv={cv} />;
    case "minimal":
      return <MinimalDocument cv={cv} />;
    case "navy":
      return <NavyDocument cv={cv} />;
    case "rose":
      return <RoseDocument cv={cv} />;
    case "mono":
      return <MonoDocument cv={cv} />;
    case "portrait":
      return <PortraitDocument cv={cv} />;
    case "cutout":
      return <CutoutDocument cv={cv} />;
    case "sidebar":
    default:
      return <SidebarDocument cv={cv} />;
  }
}

export async function renderCvPdf(cv: CvRecord): Promise<Buffer> {
  const buffer = await renderToBuffer(<CvDocument cv={cv} />);
  return Buffer.from(buffer);
}

export function pdfFilename(cv: CvRecord): string {
  const slug = cv.fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `cv-${slug || cv.id}.pdf`;
}
