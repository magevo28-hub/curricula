import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
  } from "@react-pdf/renderer";
import type { CvRecord } from "@/lib/types";
import { resolveAccentColor } from "@/lib/colors";
import { defaultAccentForTemplate } from "@/lib/templates";
import {
  CvName,
  activeEducation,
  activeExperience,
  BulletLine,
  dateRange,
  noHyphen,
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function PortraitDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("portrait"),
  );
  const experience = activeExperience(cv);
  const education = activeEducation(cv);

  const s = StyleSheet.create({
    page: {
      paddingTop: 32,
      paddingBottom: 36,
      paddingHorizontal: 40,
      fontFamily: "Helvetica",
      fontSize: 9.5,
      color: "#1f2937",
    },
    // Full-width name band — never squeezed beside the photo
    nameBand: {
      marginBottom: 14,
    },
    headline: {
      fontSize: 10,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      color: accent,
      marginBottom: 4,
    },
    name: {
      fontFamily: "Helvetica-Bold",
      color: "#111111",
      marginBottom: 2,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 22,
      gap: 16,
    },
    photoWrap: { alignItems: "center" },
    photo: {
      width: 78,
      height: 78,
      borderRadius: 39,
      objectFit: "cover",
      borderWidth: 2,
      borderColor: accent,
    },
    photoPlaceholder: {
      width: 78,
      height: 78,
      borderRadius: 39,
      backgroundColor: accent,
      alignItems: "center",
      justifyContent: "center",
    },
    photoInitials: {
      color: "#ffffff",
      fontSize: 18,
      fontFamily: "Helvetica-Bold",
    },
    headerRight: { flex: 1, alignItems: "flex-end" },
    contact: { fontSize: 8.5, color: "#4b5563", marginBottom: 4 },
    contactDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: accent,
      marginRight: 6,
      marginTop: 2,
    },
    contactRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 4,
      justifyContent: "flex-end",
    },
    timeline: { paddingLeft: 14, position: "relative" },
    rail: {
      position: "absolute",
      left: 2,
      top: 4,
      bottom: 4,
      width: 2,
      backgroundColor: accent,
    },
    section: { marginBottom: 16, paddingLeft: 10, position: "relative" },
    sectionDot: {
      position: "absolute",
      left: -14,
      top: 2,
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: accent,
    },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 8,
      color: "#111111",
    },
    body: { lineHeight: 1.45, color: "#374151", fontSize: 9.5 },
    item: { marginBottom: 10 },
    role: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10.5,
      color: "#111827",
      marginBottom: 2,
    },
    meta: { color: accent, fontSize: 8.5, marginBottom: 3 },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.nameBand}>
          {cv.headline ? (
            <Text style={s.headline} hyphenationCallback={noHyphen}>
              {cv.headline}
            </Text>
          ) : null}
          <CvName fullName={cv.fullName} style={s.name} baseSize={24} />
        </View>

        <View style={s.metaRow}>
          <View style={s.photoWrap}>
            {cv.photoData ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image
              <Image src={cv.photoData} style={s.photo} />
            ) : (
              <View style={s.photoPlaceholder}>
                <Text style={s.photoInitials}>{initials(cv.fullName)}</Text>
              </View>
            )}
          </View>

          <View style={s.headerRight}>
            {cv.phone ? (
              <View style={s.contactRow}>
                <View style={s.contactDot} />
                <Text style={s.contact} hyphenationCallback={noHyphen}>
                  {cv.phone}
                </Text>
              </View>
            ) : null}
            {cv.email ? (
              <View style={s.contactRow}>
                <View style={s.contactDot} />
                <Text style={s.contact} hyphenationCallback={noHyphen}>
                  {cv.email}
                </Text>
              </View>
            ) : null}
            {cv.location ? (
              <View style={s.contactRow}>
                <View style={s.contactDot} />
                <Text style={s.contact} hyphenationCallback={noHyphen}>
                  {cv.location}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={s.timeline}>
          <View style={s.rail} />

          {cv.summary ? (
            <View style={s.section}>
              <View style={s.sectionDot} />
              <Text style={s.sectionTitle}>Sobre mí</Text>
              <Text style={s.body}>{cv.summary}</Text>
            </View>
          ) : null}

          {cv.skills.length > 0 ? (
            <View style={s.section}>
              <View style={s.sectionDot} />
              <Text style={s.sectionTitle}>Habilidades</Text>
              <Text style={s.body}>{cv.skills.join(" · ")}</Text>
            </View>
          ) : null}

          {experience.length > 0 ? (
            <View style={s.section}>
              <View style={s.sectionDot} />
              <Text style={s.sectionTitle}>Experiencia laboral</Text>
              {experience.map((item, index) => (
                <View key={index} style={s.item} wrap={false}>
                  <Text style={s.role}>{item.role || "Rol"}</Text>
                  <Text style={s.meta}>
                    {[item.company, dateRange(item.startDate, item.endDate)]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                  {item.description ? (
                    <BulletLine color="#374151">{item.description}</BulletLine>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}

          {education.length > 0 ? (
            <View style={s.section}>
              <View style={s.sectionDot} />
              <Text style={s.sectionTitle}>Educación</Text>
              {education.map((item, index) => (
                <View key={index} style={s.item}>
                  <Text style={s.role}>
                    {item.degree || "Estudios"}
                    {item.field ? ` · ${item.field}` : ""}
                  </Text>
                  <Text style={s.meta}>
                    {[item.school, dateRange(item.startDate, item.endDate)]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </Page>
    </Document>
  );
}
