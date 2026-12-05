import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet } from "@react-pdf/renderer";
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
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

export function MonoDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("mono"),
  );
  const experience = activeExperience(cv);
  const education = activeEducation(cv);
  const references = activeReferences(cv);

  const s = StyleSheet.create({
    page: {
      paddingTop: 36,
      paddingBottom: 36,
      paddingHorizontal: 40,
      fontFamily: "Helvetica",
      fontSize: 9.5,
      color: "#1a1a1a",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 12,
      gap: 16,
    },
    headerLeft: { flex: 1 },
    headerRight: { width: 180, alignItems: "flex-end" },
    name: {
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1.4,
      marginBottom: 4,
      color: "#111111",
    },
    headline: {
      fontSize: 10,
      letterSpacing: 1,
      textTransform: "uppercase",
      color: accent,
    },
    contact: {
      fontSize: 8.5,
      color: "#4b5563",
      marginBottom: 3,
      textAlign: "right",
    },
    rule: {
      borderBottomWidth: 1.5,
      borderBottomColor: accent,
      marginBottom: 14,
    },
    about: { marginBottom: 14 },
    sectionTitle: {
      fontSize: 10,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1.1,
      textTransform: "uppercase",
      color: accent,
      marginBottom: 8,
    },
    body: { color: "#374151", lineHeight: 1.45, fontSize: 9.5 },
    columns: { flexDirection: "row", gap: 16 },
    left: { width: 170 },
    vline: { width: 1, backgroundColor: accent },
    right: { flex: 1 },
    block: { marginBottom: 14 },
    item: { marginBottom: 10 },
    itemTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
      marginBottom: 2,
      color: "#111111",
    },
    itemMeta: { color: "#6b7280", fontSize: 8.5, marginBottom: 3 },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.header}>
          <View style={s.headerLeft}>
            <CvName
              fullName={cv.fullName}
              style={s.name}
              baseSize={22}
              uppercase
            />
            {cv.headline ? (
              <Text style={s.headline}>{cv.headline}</Text>
            ) : null}
          </View>
          <View style={s.headerRight}>
            {cv.phone ? <Text style={s.contact}>{cv.phone}</Text> : null}
            {cv.email ? <Text style={s.contact}>{cv.email}</Text> : null}
            {cv.location ? (
              <Text style={s.contact}>{cv.location}</Text>
            ) : null}
          </View>
        </View>

        <View style={s.rule} />

        {cv.summary ? (
          <View style={s.about}>
            <Text style={s.sectionTitle}>Sobre mí</Text>
            <Text style={s.body}>{cv.summary}</Text>
          </View>
        ) : null}

        <View style={s.columns}>
          <View style={s.left}>
            {education.length > 0 ? (
              <View style={s.block} wrap={false}>
                <Text style={s.sectionTitle} minPresenceAhead={48}>
                  Educación
                </Text>
                {education.map((item, i) => (
                  <View key={i} style={s.item} wrap={false}>
                    <Text style={s.itemTitle}>
                      {item.degree || "Estudios"}
                      {item.field ? ` · ${item.field}` : ""}
                    </Text>
                    {item.school ? (
                      <Text style={s.itemMeta}>{item.school}</Text>
                    ) : null}
                    <Text style={s.itemMeta}>
                      {dateRange(item.startDate, item.endDate)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {cv.skills.length > 0 ? (
              <View style={s.block}>
                <Text style={s.sectionTitle}>Habilidades</Text>
                {cv.skills.map((skill) => (
                  <Text key={skill} style={[s.body, { marginBottom: 3 }]}>
                    • {skill}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>

          <View style={s.vline} />

          <View style={s.right}>
            {experience.length > 0 ? (
              <View style={s.block}>
                <Text style={s.sectionTitle}>Experiencia profesional</Text>
                {experience.map((item, index) => (
                  <View key={index} style={s.item} wrap={false}>
                    <Text style={s.itemTitle}>{item.role || "Rol"}</Text>
                    <Text style={s.itemMeta}>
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

            {references.length > 0 ? (
              <View style={s.block} wrap={false}>
                <Text style={s.sectionTitle} minPresenceAhead={48}>
                  Referencias
                </Text>
                {references.map((item, index) => (
                  <View key={index} style={s.item} wrap={false}>
                    <Text style={s.itemTitle}>{item.name}</Text>
                    {referenceMeta(item) ? (
                      <Text style={s.itemMeta}>{referenceMeta(item)}</Text>
                    ) : null}
                    {referenceContact(item) ? (
                      <Text style={s.body}>{referenceContact(item)}</Text>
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
