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
import { darken,
  lighten,
  resolveAccentColor } from "@/lib/colors";
import { defaultAccentForTemplate } from "@/lib/templates";
import {
  CvName,
  activeEducation,
  activeExperience,
  activeReferences,
  dateRange,
  isDenseCv,
  PDF_PAGE_SIZE,
  referenceContact,
  referenceMeta,
} from "@/lib/pdf-shared";

const SIDE = 190;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function SidebarDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("sidebar"),
  );
  const deep = darken(accent, 0.35);
  const line = lighten(accent, 0.55);
  const experience = activeExperience(cv);
  const education = activeEducation(cv);
  const references = activeReferences(cv);
  const dense = isDenseCv(cv);
  const bodyLh = dense ? 1.3 : 1.45;
  const photoSize = dense ? 80 : 96;

  const s = StyleSheet.create({
    page: {
      flexDirection: "row",
      fontFamily: "Helvetica",
      fontSize: dense ? 9 : 9.5,
      color: "#1f2933",
    },
    sidebar: {
      width: SIDE,
      backgroundColor: accent,
      color: "#ffffff",
      paddingTop: dense ? 18 : 28,
      paddingBottom: dense ? 16 : 28,
      paddingHorizontal: 18,
      minHeight: "100%",
    },
    photoWrap: { alignItems: "center", marginBottom: dense ? 12 : 18 },
    photo: {
      width: photoSize,
      height: photoSize,
      borderRadius: photoSize / 2,
      borderWidth: 3,
      borderColor: "#ffffff",
      objectFit: "cover",
    },
    photoPlaceholder: {
      width: photoSize,
      height: photoSize,
      borderRadius: photoSize / 2,
      borderWidth: 3,
      borderColor: "#ffffff",
      backgroundColor: deep,
      alignItems: "center",
      justifyContent: "center",
    },
    photoInitials: {
      color: "#ffffff",
      fontSize: dense ? 18 : 22,
      fontFamily: "Helvetica-Bold",
    },
    sideSection: { marginBottom: dense ? 10 : 16 },
    sideTitle: {
      fontSize: 10,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1.1,
      textTransform: "uppercase",
      marginBottom: dense ? 4 : 6,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: "rgba(255,255,255,0.45)",
    },
    sideText: {
      color: "#f3f7fb",
      lineHeight: bodyLh,
      marginBottom: dense ? 2 : 4,
      fontSize: 9,
    },
    main: { flex: 1, backgroundColor: "#ffffff" },
    header: {
      backgroundColor: deep,
      paddingVertical: dense ? 14 : 22,
      paddingHorizontal: 24,
    },
    name: {
      color: "#ffffff",
      fontFamily: "Helvetica-Bold",
      letterSpacing: 0.8,
      marginBottom: 4,
    },
    headline: {
      color: lighten(accent, 0.75),
      fontSize: 10,
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    body: {
      paddingHorizontal: 24,
      paddingTop: dense ? 12 : 18,
      paddingBottom: dense ? 18 : 28,
    },
    section: { marginBottom: dense ? 10 : 14 },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      color: deep,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: dense ? 5 : 8,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: line,
    },
    bodyText: {
      lineHeight: bodyLh,
      color: "#334155",
      fontSize: dense ? 9 : 9.5,
    },
    item: { marginBottom: dense ? 7 : 10, paddingLeft: 12, position: "relative" },
    timelineDot: {
      position: "absolute",
      left: 0,
      top: 3,
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: deep,
    },
    timelineLine: {
      position: "absolute",
      left: 2.5,
      top: 10,
      bottom: -6,
      width: 1,
      backgroundColor: line,
    },
    role: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10.5,
      color: deep,
      marginBottom: 1,
    },
    meta: { color: "#64748b", fontSize: 8.5, marginBottom: 3 },
    skill: { color: "#f3f7fb", marginBottom: dense ? 2 : 3, fontSize: 9 },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.sidebar}>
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

          <View style={s.sideSection}>
            <Text style={s.sideTitle}>Contacto</Text>
            {cv.phone ? <Text style={s.sideText}>{cv.phone}</Text> : null}
            {cv.email ? <Text style={s.sideText}>{cv.email}</Text> : null}
            {cv.location ? <Text style={s.sideText}>{cv.location}</Text> : null}
          </View>

          {cv.skills.length > 0 ? (
            <View style={s.sideSection}>
              <Text style={s.sideTitle}>Habilidades</Text>
              {cv.skills.map((skill) => (
                <Text key={skill} style={s.skill}>
                  • {skill}
                </Text>
              ))}
            </View>
          ) : null}

          {education.length > 0 ? (
            <View style={s.sideSection} wrap={false}>
              <Text style={s.sideTitle} minPresenceAhead={48}>
                Educación
              </Text>
              {education.map((item, i) => (
                <View key={i} style={{ marginBottom: 8 }} wrap={false}>
                  <Text style={[s.sideText, { fontFamily: "Helvetica-Bold" }]}>
                    {item.degree || "Estudios"}
                    {item.field ? ` · ${item.field}` : ""}
                  </Text>
                  {item.school ? (
                    <Text style={s.sideText}>{item.school}</Text>
                  ) : null}
                  <Text style={s.sideText}>
                    {dateRange(item.startDate, item.endDate)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={s.main}>
          <View style={s.header}>
            <CvName
              fullName={cv.fullName}
              style={s.name}
              baseSize={20}
              uppercase
            />
            {cv.headline ? (
              <Text style={s.headline}>{cv.headline}</Text>
            ) : null}
          </View>

          <View style={s.body}>
            {cv.summary ? (
              <View style={s.section}>
                <Text style={s.sectionTitle}>Acerca de mí</Text>
                <Text style={s.bodyText}>{cv.summary}</Text>
              </View>
            ) : null}

            {experience.length > 0 ? (
              <View style={s.section}>
                <Text style={s.sectionTitle}>Experiencia laboral</Text>
                {experience.map((item, index) => (
                  <View key={index} style={s.item} wrap={false}>
                    {index < experience.length - 1 ? (
                      <View style={s.timelineLine} />
                    ) : null}
                    <View style={s.timelineDot} />
                    <Text style={s.role}>
                      {item.role || "Rol"}
                      {item.company ? ` · ${item.company}` : ""}
                    </Text>
                    <Text style={s.meta}>
                      {dateRange(item.startDate, item.endDate)}
                    </Text>
                    {item.description ? (
                      <Text style={s.bodyText}>{item.description}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}

            {references.length > 0 ? (
              <View style={s.section} wrap={false}>
                <Text style={s.sectionTitle} minPresenceAhead={48}>
                  Referencias
                </Text>
                {references.map((item, index) => (
                  <View key={index} style={s.item} wrap={false}>
                    <Text style={s.role}>{item.name}</Text>
                    {referenceMeta(item) ? (
                      <Text style={s.meta}>{referenceMeta(item)}</Text>
                    ) : null}
                    {referenceContact(item) ? (
                      <Text style={s.bodyText}>{referenceContact(item)}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        </View>
      </Page>
    </Document>
  );
}
