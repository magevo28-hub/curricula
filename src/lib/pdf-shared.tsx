import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import type {
  CvRecord,
  EducationItem,
  ExperienceItem,
  ReferenceItem,
} from "@/lib/types";

/**
 * US Letter — 8.5 × 11 in = 215.9 × 279.4 mm = 612 × 792 pt.
 * All CV PDF pages must use this size.
 */
export const PDF_PAGE_SIZE = "LETTER" as const;
export const PDF_PAGE_WIDTH_PT = 612;
export const PDF_PAGE_HEIGHT_PT = 792;

/** Never split a word mid-token (avoids "Ros-ales"). */
export function noHyphen(word: string): string[] {
  return [word];
}

export function dateRange(start?: string, end?: string): string {
  return [start, end].filter(Boolean).join(" – ");
}

export function activeExperience(cv: CvRecord): ExperienceItem[] {
  return cv.experience.filter((e) => e.company || e.role);
}

export function activeEducation(cv: CvRecord): EducationItem[] {
  return cv.education.filter((e) => e.school || e.degree);
}

/** Only when the flag is on and at least one named reference exists. */
export function activeReferences(cv: CvRecord): ReferenceItem[] {
  if (!cv.includeReferences) return [];
  return (cv.references ?? []).filter((r) => r.name.trim());
}

export function referenceMeta(item: ReferenceItem): string {
  return [item.relationship, item.company].filter(Boolean).join(" · ");
}

export function referenceContact(item: ReferenceItem): string {
  return [item.phone, item.email].filter(Boolean).join(" · ");
}

/**
 * Dense CVs (many skills / jobs) should use tighter spacing so content
 * prefers a single Letter page before spilling to page 2.
 */
export function isDenseCv(cv: CvRecord): boolean {
  const jobs = activeExperience(cv).length;
  const schools = activeEducation(cv).length;
  const skills = cv.skills.length;
  const summaryLen = (cv.summary ?? "").length;
  return skills >= 8 || jobs >= 4 || schools >= 3 || summaryLen >= 280;
}

export function splitName(fullName: string): { first: string; rest: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { first: fullName.trim(), rest: "" };
  return { first: parts[0], rest: parts.slice(1).join(" ") };
}

/**
 * Natural name lines: given name(s) then family name(s).
 * Never inserts mid-word hyphens — wrapping only happens between tokens.
 */
export function nameLines(fullName: string): string[] {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [""];
  if (parts.length === 1) return [parts[0]];
  if (parts.length === 2) return [parts[0], parts[1]];
  // 3+ (common ES pattern): first given name(s), last two as family names
  const familyStart = Math.max(1, parts.length - 2);
  return [
    parts.slice(0, familyStart).join(" "),
    parts.slice(familyStart).join(" "),
  ];
}

/** Shrink display size for long names so they fit without mid-word breaks. */
export function nameFontSize(base: number, fullName: string): number {
  const len = fullName.trim().length;
  if (len > 32) return Math.max(13, base - 7);
  if (len > 26) return Math.max(14, base - 5);
  if (len > 20) return Math.max(16, base - 3);
  if (len > 16) return Math.max(17, base - 2);
  return base;
}

type CvNameProps = {
  fullName: string;
  style?: Style | Style[];
  /** Base font size before length-based shrink. */
  baseSize?: number;
  uppercase?: boolean;
};

/** Renders a CV name as one or more natural lines with hyphenation disabled. */
export function CvName({
  fullName,
  style,
  baseSize = 22,
  uppercase = false,
}: CvNameProps) {
  const lines = nameLines(fullName);
  const size = nameFontSize(baseSize, fullName);
  const styles = Array.isArray(style) ? style : style ? [style] : [];

  return (
    <View>
      {lines.map((line, index) => (
        <Text
          key={`${index}-${line}`}
          style={[
            ...styles,
            {
              fontSize: size,
              marginBottom: index < lines.length - 1 ? 1 : undefined,
            },
          ]}
          hyphenationCallback={noHyphen}
        >
          {uppercase ? line.toUpperCase() : line}
        </Text>
      ))}
    </View>
  );
}

const bulletStyles = StyleSheet.create({
  row: { flexDirection: "row", marginBottom: 3 },
  bullet: { width: 10, fontSize: 9 },
  text: { flex: 1, fontSize: 9, lineHeight: 1.4 },
});

export function BulletLine({
  children,
  color = "#2a3138",
  bulletColor,
}: {
  children: string;
  color?: string;
  bulletColor?: string;
}) {
  return (
    <View style={bulletStyles.row}>
      <Text style={[bulletStyles.bullet, { color: bulletColor ?? color }]}>
        •
      </Text>
      <Text style={[bulletStyles.text, { color }]}>{children}</Text>
    </View>
  );
}
