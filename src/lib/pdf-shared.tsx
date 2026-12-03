import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import type { CvRecord, EducationItem, ExperienceItem } from "@/lib/types";

export function dateRange(start?: string, end?: string): string {
  return [start, end].filter(Boolean).join(" – ");
}

export function activeExperience(cv: CvRecord): ExperienceItem[] {
  return cv.experience.filter((e) => e.company || e.role);
}

export function activeEducation(cv: CvRecord): EducationItem[] {
  return cv.education.filter((e) => e.school || e.degree);
}

export function splitName(fullName: string): { first: string; rest: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { first: fullName, rest: "" };
  return { first: parts[0], rest: parts.slice(1).join(" ") };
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
