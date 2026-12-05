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
import { contrastText,
  lighten,
  resolveAccentColor } from "@/lib/colors";
import { defaultAccentForTemplate } from "@/lib/templates";
import {
  CvName,
  activeEducation,
  activeExperience,
  activeReferences,
  referenceContact,
  referenceMeta,
  dateRange,
  isDenseCv,
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

const SIDE = 185;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function RoseDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("rose"),
  );
  const tint = lighten(accent, 0.82);
  const sideText = contrastText(accent);
  const experience = activeExperience(cv);
  const education = activeEducation(cv);
  const references = activeReferences(cv);
  const dense = isDenseCv(cv);
  const bodyLh = dense ? 1.3 : 1.45;
  const ring = dense ? 88 : 104;
  const photo = dense ? 78 : 92;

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
      color: sideText,
      paddingTop: dense ? 16 : 26,
      paddingBottom: dense ? 16 : 26,
      paddingHorizontal: 16,
      minHeight: "100%",
    },
    photoWrap: { alignItems: "center", marginBottom: dense ? 12 : 18 },
    photoRing: {
      width: ring,
      height: ring,
      borderRadius: ring / 2,
      backgroundColor: "#ffffff",
      alignItems: "center",
      justifyContent: "center",
    },
    photo: {
      width: photo,
      height: photo,
      borderRadius: photo / 2,
      objectFit: "cover",
    },
    photoPlaceholder: {
      width: photo,
      height: photo,
      borderRadius: photo / 2,
      backgroundColor: lighten(accent, 0.25),
      alignItems: "center",
      justifyContent: "center",
    },
    photoInitials: {
      color: sideText,
      fontSize: dense ? 17 : 20,
      fontFamily: "Helvetica-Bold",
    },
    sideBand: {
      backgroundColor: tint,
      paddingVertical: 4,
      paddingHorizontal: 8,
      marginBottom: dense ? 5 : 8,
      marginTop: dense ? 2 : 4,
    },
    sideBandText: {
      color: "#1f2933",
      fontSize: 9,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    sideText: {
      color: sideText === "#ffffff" ? "#f8fafc" : "#1f2933",
      lineHeight: bodyLh,
      marginBottom: dense ? 2 : 4,
      fontSize: 9,
      opacity: 0.95,
    },
    sideSection: { marginBottom: dense ? 10 : 14 },
    main: { flex: 1, backgroundColor: "#ffffff" },
    headerBand: {
      backgroundColor: tint,
      paddingVertical: dense ? 14 : 22,
      paddingHorizontal: 24,
    },
    name: {
      fontFamily: "Times-Bold",
      color: "#1a1a1a",
      marginBottom: 4,
    },
    headline: {
      fontSize: 10,
      color: accent,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      marginBottom: dense ? 5 : 8,
    },
    summary: {
      fontSize: dense ? 9 : 9.5,
      color: "#374151",
      lineHeight: bodyLh,
    },
    body: {
      paddingHorizontal: 24,
      paddingTop: dense ? 10 : 16,
      paddingBottom: dense ? 18 : 28,
    },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      color: accent,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: dense ? 6 : 10,
    },
    item: {
      marginBottom: dense ? 7 : 10,
      paddingLeft: 12,
      position: "relative",
    },
    timelineDot: {
      position: "absolute",
      left: 0,
      top: 4,
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: accent,
    },
    timelineLine: {
      position: "absolute",
      left: 2.5,
      top: 12,
      bottom: -4,
      width: 1,
      backgroundColor: accent,
    },
    role: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10.5,
      color: "#111827",
      marginBottom: 1,
    },
    meta: { color: accent, fontSize: 8.5, marginBottom: 3 },
    bodyText: {
      lineHeight: bodyLh,
      color: "#374151",
      fontSize: dense ? 9 : 9.5,
    },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.sidebar}>
          <View style={s.photoWrap}>
            <View style={s.photoRing}>
              {cv.photoData ? (
                // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image
                <Image src={cv.photoData} style={s.photo} />
              ) : (
                <View style={s.photoPlaceholder}>
                  <Text style={s.photoInitials}>{initials(cv.fullName)}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={s.sideSection}>
            <View style={s.sideBand}>
              <Text style={s.sideBandText}>Contacto</Text>
            </View>
            {cv.phone ? <Text style={s.sideText}>{cv.phone}</Text> : null}
            {cv.email ? <Text style={s.sideText}>{cv.email}</Text> : null}
            {cv.location ? <Text style={s.sideText}>{cv.location}</Text> : null}
          </View>

          {cv.skills.length > 0 ? (
            <View style={s.sideSection}>
              <View style={s.sideBand}>
                <Text style={s.sideBandText}>Habilidades</Text>
              </View>
              {cv.skills.map((skill) => (
                <Text key={skill} style={s.sideText}>
                  • {skill}
                </Text>
              ))}
            </View>
          ) : null}

          {education.length > 0 ? (
            <View style={s.sideSection} wrap={false}>
              <View style={s.sideBand}>
                <Text style={s.sideBandText}>Educación</Text>
              </View>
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
          <View style={s.headerBand}>
            <CvName fullName={cv.fullName} style={s.name} baseSize={22} />
            {cv.headline ? (
              <Text style={s.headline}>{cv.headline}</Text>
            ) : null}
            {cv.summary ? <Text style={s.summary}>{cv.summary}</Text> : null}
          </View>

          <View style={s.body}>
            {experience.length > 0 ? (
              <View>
                <Text style={s.sectionTitle}>Experiencia laboral</Text>
                {experience.map((item, index) => (
                  <View key={index} style={s.item} wrap={false}>
                    {index < experience.length - 1 ? (
                      <View style={s.timelineLine} />
                    ) : null}
                    <View style={s.timelineDot} />
                    <Text style={s.meta}>
                      {dateRange(item.startDate, item.endDate)}
                    </Text>
                    <Text style={s.role}>
                      {item.role || "Rol"}
                      {item.company ? ` · ${item.company}` : ""}
                    </Text>
                    {item.description ? (
                      <Text style={s.bodyText}>{item.description}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}

            {references.length > 0 ? (
              <View wrap={false}>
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
