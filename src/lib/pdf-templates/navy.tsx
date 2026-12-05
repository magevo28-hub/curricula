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
  activeReferences,
  referenceContact,
  referenceMeta,
  BulletLine,
  dateRange,
  isDenseCv,
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

export function NavyDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("navy"),
  );
  const experience = activeExperience(cv);
  const education = activeEducation(cv);
  const references = activeReferences(cv);
  const dense = isDenseCv(cv);
  const mid = Math.ceil(cv.skills.length / 2);
  const skillsLeft = cv.skills.slice(0, mid);
  const skillsRight = cv.skills.slice(mid);
  const bodyLh = dense ? 1.3 : 1.45;

  const s = StyleSheet.create({
    page: {
      paddingTop: dense ? 24 : 36,
      paddingBottom: dense ? 22 : 36,
      paddingHorizontal: dense ? 32 : 40,
      fontFamily: "Helvetica",
      fontSize: dense ? 9 : 9.5,
      color: "#1f2937",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: dense ? 12 : 18,
      gap: 16,
    },
    headerLeft: { flex: 1 },
    headerRight: { width: 180, alignItems: "flex-end" },
    photo: {
      width: dense ? 48 : 56,
      height: dense ? 48 : 56,
      borderRadius: dense ? 24 : 28,
      objectFit: "cover",
      marginBottom: dense ? 5 : 8,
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
      paddingVertical: dense ? 4 : 6,
      paddingHorizontal: 10,
      marginBottom: dense ? 6 : 10,
      marginTop: dense ? 2 : 4,
    },
    barText: {
      color: "#ffffff",
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
      letterSpacing: 0.4,
    },
    section: { marginBottom: dense ? 8 : 12 },
    body: { lineHeight: bodyLh, color: "#374151", fontSize: dense ? 9 : 9.5 },
    item: { marginBottom: dense ? 7 : 10 },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 2,
    },
    role: { fontFamily: "Helvetica-Bold", fontSize: 10.5, color: "#111827" },
    dates: { color: "#4b5563", fontSize: 8.5 },
    company: { color: "#4b5563", fontSize: 9, marginBottom: 3 },
    eduGrid: { flexDirection: "row", flexWrap: "wrap", gap: dense ? 8 : 12 },
    eduItem: { width: "46%", marginBottom: dense ? 5 : 8 },
    skillsGrid: { flexDirection: "row", flexWrap: "wrap", gap: dense ? 6 : 8 },
    skillCol: { width: "46%" },
    skill: { marginBottom: dense ? 2 : 3, color: "#374151", fontSize: 9 },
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
          <View style={s.section} wrap={false}>
            <View style={s.bar}>
              <Text style={s.barText}>Educación</Text>
            </View>
            <View style={s.eduGrid}>
              {education.map((item, index) => (
                <View key={index} style={s.eduItem} wrap={false}>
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
          <View style={s.section} wrap={false}>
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

        {references.length > 0 ? (
          <View style={s.section} wrap={false}>
            <View style={s.bar}>
              <Text style={s.barText}>Referencias</Text>
            </View>
            {references.map((item, index) => (
              <View key={index} style={s.item} wrap={false}>
                <Text style={s.role}>{item.name}</Text>
                {referenceMeta(item) ? (
                  <Text style={s.company}>{referenceMeta(item)}</Text>
                ) : null}
                {referenceContact(item) ? (
                  <Text style={s.dates}>{referenceContact(item)}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
