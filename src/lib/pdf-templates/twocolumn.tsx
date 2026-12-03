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
  nameLines,
  noHyphen,
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

const SIDE = 200;

export function TwoColumnDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("twocolumn"),
  );
  const lines = nameLines(cv.fullName);
  const experience = activeExperience(cv);
  const education = activeEducation(cv);

  const s = StyleSheet.create({
    page: {
      flexDirection: "row",
      fontFamily: "Helvetica",
      fontSize: 9.5,
      color: "#1a1a1a",
    },
    sidebar: {
      width: SIDE,
      backgroundColor: accent,
      color: "#ffffff",
      paddingTop: 28,
      paddingBottom: 28,
      paddingHorizontal: 18,
      minHeight: "100%",
    },
    photoWrap: { alignItems: "center", marginBottom: 20 },
    photo: {
      width: 100,
      height: 100,
      borderRadius: 50,
      borderWidth: 2,
      borderColor: "#ffffff",
      objectFit: "cover",
    },
    sideSection: {
      marginBottom: 16,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: "rgba(255,255,255,0.25)",
    },
    sideTitle: {
      fontSize: 10,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 8,
    },
    sideText: {
      color: "#e8eaeb",
      lineHeight: 1.45,
      fontSize: 9,
      marginBottom: 4,
    },
    main: {
      flex: 1,
      paddingTop: 32,
      paddingBottom: 28,
      paddingHorizontal: 26,
      backgroundColor: "#ffffff",
    },
    firstName: { fontSize: 16, color: "#6b7280", marginBottom: 2 },
    lastName: {
      fontFamily: "Helvetica-Bold",
      color: "#111827",
      marginBottom: 12,
    },
    contactRow: { marginBottom: 4, color: "#374151", fontSize: 9 },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: "#d1d5db",
      marginVertical: 14,
    },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 10,
      color: accent,
    },
    item: { marginBottom: 12 },
    dates: { color: "#6b7280", fontSize: 8.5, marginBottom: 2 },
    company: { fontFamily: "Helvetica-Bold", fontSize: 10.5, marginBottom: 1 },
    role: { color: "#374151", fontSize: 9.5, marginBottom: 4 },
    body: { color: "#374151", lineHeight: 1.45, fontSize: 9 },
    skill: { marginBottom: 3, color: "#374151", fontSize: 9 },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.sidebar}>
          <View style={s.photoWrap}>
            {cv.photoData ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image
              <Image src={cv.photoData} style={s.photo} />
            ) : null}
          </View>

          {cv.summary ? (
            <View style={[s.sideSection, { borderTopWidth: 0, paddingTop: 0 }]}>
              <Text style={s.sideTitle}>Resumen profesional</Text>
              <Text style={s.sideText}>{cv.summary}</Text>
            </View>
          ) : null}

          {education.length > 0 ? (
            <View style={s.sideSection}>
              <Text style={s.sideTitle}>Formación</Text>
              {education.map((item, i) => (
                <View key={i} style={{ marginBottom: 10 }}>
                  <Text style={[s.sideText, { color: "#cbd5e1" }]}>
                    {dateRange(item.startDate, item.endDate) || "—"}
                  </Text>
                  <Text style={[s.sideText, { fontFamily: "Helvetica-Bold" }]}>
                    {item.school || "Institución"}
                  </Text>
                  <Text style={s.sideText}>
                    {[item.degree, item.field].filter(Boolean).join(" · ")}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={s.main}>
          {lines.length > 1 ? (
            <>
              <Text style={s.firstName} hyphenationCallback={noHyphen}>
                {lines[0]}
              </Text>
              <CvName
                fullName={lines.slice(1).join(" ")}
                style={s.lastName}
                baseSize={22}
              />
            </>
          ) : (
            <CvName fullName={cv.fullName} style={s.lastName} baseSize={22} />
          )}
          {cv.headline ? (
            <Text style={{ color: accent, marginBottom: 10, fontSize: 10 }}>
              {cv.headline}
            </Text>
          ) : null}

          {cv.phone ? <Text style={s.contactRow}>{cv.phone}</Text> : null}
          {cv.email ? <Text style={s.contactRow}>{cv.email}</Text> : null}
          {cv.location ? <Text style={s.contactRow}>{cv.location}</Text> : null}

          <View style={s.divider} />

          {experience.length > 0 ? (
            <View style={{ marginBottom: 8 }}>
              <Text style={s.sectionTitle}>Historial laboral</Text>
              {experience.map((item, index) => (
                <View key={index} style={s.item} wrap={false}>
                  <Text style={s.dates}>
                    {dateRange(item.startDate, item.endDate)}
                  </Text>
                  <Text style={s.company}>{item.company || "Empresa"}</Text>
                  <Text style={s.role}>{item.role || "Rol"}</Text>
                  {item.description ? (
                    <BulletLine color="#374151">{item.description}</BulletLine>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}

          {cv.skills.length > 0 ? (
            <View>
              <View style={s.divider} />
              <Text style={s.sectionTitle}>Habilidades</Text>
              {cv.skills.map((skill) => (
                <Text key={skill} style={s.skill}>
                  • {skill}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </Page>
    </Document>
  );
}
