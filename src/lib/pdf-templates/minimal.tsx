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
import { lighten,
  resolveAccentColor } from "@/lib/colors";
import { defaultAccentForTemplate } from "@/lib/templates";
import {
  CvName,
  activeEducation,
  activeExperience,
  activeReferences,
  dateRange,
  PDF_PAGE_SIZE,
  referenceContact,
  referenceMeta,
} from "@/lib/pdf-shared";

export function MinimalDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("minimal"),
  );
  const headerBg = lighten(accent, 0.88);
  const line = lighten(accent, 0.7);
  const experience = activeExperience(cv);
  const education = activeEducation(cv);
  const references = activeReferences(cv);

  const s = StyleSheet.create({
    page: {
      fontFamily: "Helvetica",
      fontSize: 9.5,
      color: "#222222",
      paddingBottom: 28,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: headerBg,
      paddingVertical: 20,
      paddingHorizontal: 32,
      gap: 18,
      borderBottomWidth: 3,
      borderBottomColor: accent,
    },
    photo: { width: 72, height: 90, objectFit: "cover" },
    headerText: { flex: 1 },
    name: {
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1.2,
      marginBottom: 4,
      color: accent,
    },
    headline: {
      fontSize: 10,
      color: "#5a5a5a",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    about: {
      paddingHorizontal: 32,
      paddingTop: 16,
      paddingBottom: 8,
    },
    sectionTitle: {
      fontSize: 10,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1.1,
      textTransform: "uppercase",
      marginBottom: 6,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: line,
      color: accent,
    },
    body: { color: "#5a5a5a", lineHeight: 1.45, fontSize: 9.5 },
    columns: {
      flexDirection: "row",
      paddingHorizontal: 32,
      paddingTop: 8,
      gap: 18,
    },
    left: { width: 170 },
    right: { flex: 1 },
    vline: { width: 1, backgroundColor: line },
    block: { marginBottom: 14 },
    item: { marginBottom: 10 },
    itemTitle: { fontFamily: "Helvetica-Bold", fontSize: 10, marginBottom: 2 },
    itemMeta: { color: "#5a5a5a", fontSize: 8.5, marginBottom: 3 },
    contactLine: { marginBottom: 5, color: "#5a5a5a", fontSize: 9 },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.header}>
          {cv.photoData ? (
            // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image
            <Image src={cv.photoData} style={s.photo} />
          ) : null}
          <View style={s.headerText}>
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
        </View>

        {cv.summary ? (
          <View style={s.about}>
            <Text style={s.sectionTitle}>Acerca de mí</Text>
            <Text style={s.body}>{cv.summary}</Text>
          </View>
        ) : null}

        <View style={s.columns}>
          <View style={s.left}>
            <View style={s.block}>
              <Text style={s.sectionTitle}>Contacto</Text>
              {cv.email ? <Text style={s.contactLine}>{cv.email}</Text> : null}
              {cv.phone ? <Text style={s.contactLine}>{cv.phone}</Text> : null}
              {cv.location ? (
                <Text style={s.contactLine}>{cv.location}</Text>
              ) : null}
            </View>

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
                <Text style={s.body}>{cv.skills.join(", ")}</Text>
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
                      <Text style={s.body}>{item.description}</Text>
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
