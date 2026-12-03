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
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

export function NavyDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("navy"),
  );
  const experience = activeExperience(cv);
  const education = activeEducation(cv);
  const mid = Math.ceil(cv.skills.length / 2);
  const skillsLeft = cv.skills.slice(0, mid);
  const skillsRight = cv.skills.slice(mid);

  const s = StyleSheet.create({
    page: {
      paddingTop: 36,
      paddingBottom: 36,
      paddingHorizontal: 40,
      fontFamily: "Helvetica",
      fontSize: 9.5,
      color: "#1f2937",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 18,
      gap: 16,
    },
    headerLeft: { flex: 1 },
    headerRight: { width: 180, alignItems: "flex-end" },
    photo: {
      width: 56,
      height: 56,
      borderRadius: 28,
      objectFit: "cover",
      marginBottom: 8,
    },
    name: {
      fontFamily: "Helvetica-Bold",
      color: accent,
      marginBottom: 4,
    },
    headline: { fontSize: 11, color: "#4b5563", marginBottom: 2 },
    contact: {
      fontSize: 8.5,
      color: "#4b5563",
      marginBottom: 3,
      textAlign: "right",
    },
    bar: {
      backgroundColor: accent,
      paddingVertical: 6,
      paddingHorizontal: 10,
      marginBottom: 10,
      marginTop: 4,
    },
    barText: {
      color: "#ffffff",
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
      letterSpacing: 0.4,
    },
    section: { marginBottom: 12 },
    body: { lineHeight: 1.45, color: "#374151", fontSize: 9.5 },
    item: { marginBottom: 10 },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 2,
    },
    role: { fontFamily: "Helvetica-Bold", fontSize: 10.5, color: "#111827" },
    dates: { color: "#4b5563", fontSize: 8.5 },
    company: { color: "#4b5563", fontSize: 9, marginBottom: 3 },
    eduGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    eduItem: { width: "46%", marginBottom: 8 },
    skillsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    skillCol: { width: "46%" },
    skill: { marginBottom: 3, color: "#374151", fontSize: 9 },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.header}>
          <View style={s.headerLeft}>
            <CvName fullName={cv.fullName} style={s.name} baseSize={22} />
            {cv.headline ? (
              <Text style={s.headline}>{cv.headline}</Text>
            ) : null}
          </View>
          <View style={s.headerRight}>
            {cv.photoData ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image
              <Image src={cv.photoData} style={s.photo} />
            ) : null}
            {cv.phone ? <Text style={s.contact}>{cv.phone}</Text> : null}
            {cv.email ? <Text style={s.contact}>{cv.email}</Text> : null}
            {cv.location ? (
              <Text style={s.contact}>{cv.location}</Text>
            ) : null}
          </View>
        </View>

        {cv.summary ? (
          <View style={s.section}>
            <View style={s.bar}>
              <Text style={s.barText}>Acerca de mí</Text>
            </View>
            <Text style={s.body}>{cv.summary}</Text>
          </View>
        ) : null}

        {experience.length > 0 ? (
          <View style={s.section}>
            <View style={s.bar}>
              <Text style={s.barText}>Experiencia laboral</Text>
            </View>
            {experience.map((item, index) => (
              <View key={index} style={s.item} wrap={false}>
                <View style={s.itemHeader}>
                  <Text style={s.role}>{item.role || "Rol"}</Text>
                  <Text style={s.dates}>
                    {dateRange(item.startDate, item.endDate)}
                  </Text>
                </View>
                {item.company ? (
                  <Text style={s.company}>{item.company}</Text>
                ) : null}
                {item.description ? (
                  <BulletLine color="#374151">{item.description}</BulletLine>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {education.length > 0 ? (
          <View style={s.section}>
            <View style={s.bar}>
              <Text style={s.barText}>Educación</Text>
            </View>
            <View style={s.eduGrid}>
              {education.map((item, index) => (
                <View key={index} style={s.eduItem}>
                  <Text style={s.role}>
                    {item.degree || "Estudios"}
                    {item.field ? ` · ${item.field}` : ""}
                  </Text>
                  <Text style={s.company}>
                    {[item.school, dateRange(item.startDate, item.endDate)]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {cv.skills.length > 0 ? (
          <View style={s.section}>
            <View style={s.bar}>
              <Text style={s.barText}>Habilidades clave</Text>
            </View>
            <View style={s.skillsGrid}>
              <View style={s.skillCol}>
                {skillsLeft.map((skill) => (
                  <Text key={skill} style={s.skill}>
                    • {skill}
                  </Text>
                ))}
              </View>
              <View style={s.skillCol}>
                {skillsRight.map((skill) => (
                  <Text key={skill} style={s.skill}>
                    • {skill}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
