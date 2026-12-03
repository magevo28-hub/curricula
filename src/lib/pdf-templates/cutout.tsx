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
  dateRange,
  noHyphen,
  PDF_PAGE_SIZE,
} from "@/lib/pdf-shared";

const HEADER_H = 168;
const SIDE = 185;
const SIDE_PAD = 16;
const SKILL_TRACK_W = SIDE - SIDE_PAD * 2;
const PHOTO_W = 132;
const PHOTO_H = 168;

/** Visual skill levels when the data model has no explicit scores. */
function skillLevel(index: number): number {
  const levels = [0.95, 0.86, 0.78, 0.9, 0.72, 0.84];
  return levels[index % levels.length];
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function CutoutDocument({ cv }: { cv: CvRecord }) {
  const accent = resolveAccentColor(
    cv.accentColor,
    defaultAccentForTemplate("cutout"),
  );
  const headerBg = "#2c3640";
  const sideBg = "#f0f1f3";
  const barTrack = lighten(accent, 0.72);
  const experience = activeExperience(cv);
  const education = activeEducation(cv);

  const s = StyleSheet.create({
    page: {
      fontFamily: "Helvetica",
      fontSize: 9.5,
      color: "#1a1a1a",
      backgroundColor: "#ffffff",
    },
    header: {
      height: HEADER_H,
      backgroundColor: headerBg,
      flexDirection: "row",
      alignItems: "flex-end",
      paddingRight: 28,
      position: "relative",
    },
    photoCol: {
      width: PHOTO_W + 18,
      height: HEADER_H,
      justifyContent: "flex-end",
      alignItems: "center",
      paddingLeft: 10,
    },
    photo: {
      width: PHOTO_W,
      height: PHOTO_H,
      objectFit: "contain",
    },
    photoPlaceholder: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 28,
    },
    photoInitials: {
      color: "#ffffff",
      fontSize: 22,
      fontFamily: "Helvetica-Bold",
    },
    headerText: {
      flex: 1,
      paddingBottom: 28,
      paddingLeft: 8,
      alignItems: "center",
    },
    name: {
      color: "#ffffff",
      fontFamily: "Helvetica-Bold",
      textAlign: "center",
      marginBottom: 6,
    },
    headline: {
      color: accent,
      fontSize: 11,
      textAlign: "center",
      marginBottom: 10,
    },
    contactBlock: {
      alignSelf: "flex-end",
      alignItems: "flex-end",
    },
    contact: {
      color: "#f3f4f6",
      fontSize: 8.5,
      marginBottom: 2,
      textAlign: "right",
    },
    body: {
      flexDirection: "row",
      flexGrow: 1,
    },
    sidebar: {
      width: SIDE,
      backgroundColor: sideBg,
      paddingTop: 18,
      paddingBottom: 24,
      paddingHorizontal: SIDE_PAD,
      minHeight: "100%",
    },
    sideSection: { marginBottom: 16 },
    sideTitle: {
      fontSize: 10,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 0.9,
      textTransform: "uppercase",
      color: "#111111",
      marginBottom: 8,
    },
    skillRow: { marginBottom: 8 },
    skillLabel: {
      fontSize: 8.5,
      color: "#1f2937",
      marginBottom: 3,
    },
    skillTrack: {
      width: SKILL_TRACK_W,
      height: 6,
      backgroundColor: barTrack,
      borderRadius: 1,
    },
    skillFill: {
      height: 6,
      backgroundColor: accent,
      borderRadius: 1,
    },
    sideItem: { marginBottom: 8 },
    sideBold: {
      fontSize: 9,
      fontFamily: "Helvetica-Bold",
      color: "#111827",
      marginBottom: 1,
    },
    sideMuted: {
      fontSize: 8,
      color: "#4b5563",
      marginBottom: 1,
    },
    main: {
      flex: 1,
      paddingTop: 18,
      paddingBottom: 28,
      paddingHorizontal: 22,
    },
    section: { marginBottom: 16 },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      letterSpacing: 1,
      textTransform: "uppercase",
      color: "#111111",
      marginBottom: 10,
    },
    item: { marginBottom: 12 },
    role: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10.5,
      color: accent,
      marginBottom: 2,
    },
    meta: {
      fontFamily: "Helvetica-Bold",
      fontSize: 9,
      color: "#111827",
      marginBottom: 3,
    },
    bodyText: {
      fontSize: 9.5,
      lineHeight: 1.45,
      color: "#374151",
    },
    summary: {
      fontSize: 9.5,
      lineHeight: 1.45,
      color: "#374151",
      marginBottom: 14,
    },
  });

  return (
    <Document>
      <Page size={PDF_PAGE_SIZE} style={s.page}>
        <View style={s.header}>
          <View style={s.photoCol}>
            {cv.photoData ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image
              <Image src={cv.photoData} style={s.photo} />
            ) : (
              <View style={s.photoPlaceholder}>
                <Text style={s.photoInitials}>{initials(cv.fullName)}</Text>
              </View>
            )}
          </View>

          <View style={s.headerText}>
            <CvName
              fullName={cv.fullName}
              style={s.name}
              baseSize={22}
            />
            {cv.headline ? (
              <Text style={s.headline} hyphenationCallback={noHyphen}>
                {cv.headline}
              </Text>
            ) : null}
            <View style={s.contactBlock}>
              {cv.phone ? (
                <Text style={s.contact} hyphenationCallback={noHyphen}>
                  Teléfono: {cv.phone}
                </Text>
              ) : null}
              {cv.email ? (
                <Text style={s.contact} hyphenationCallback={noHyphen}>
                  Email: {cv.email}
                </Text>
              ) : null}
              {cv.location ? (
                <Text style={s.contact} hyphenationCallback={noHyphen}>
                  {cv.location}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <View style={s.body}>
          <View style={s.sidebar}>
            {cv.skills.length > 0 ? (
              <View style={s.sideSection}>
                <Text style={s.sideTitle}>Habilidades</Text>
                {cv.skills.map((skill, index) => (
                  <View key={skill} style={s.skillRow}>
                    <Text style={s.skillLabel}>{skill}</Text>
                    <View style={s.skillTrack}>
                      <View
                        style={[
                          s.skillFill,
                          {
                            width: Math.round(
                              SKILL_TRACK_W * skillLevel(index),
                            ),
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {education.length > 0 ? (
              <View style={s.sideSection}>
                <Text style={s.sideTitle}>Formación</Text>
                {education.map((item, index) => (
                  <View key={index} style={s.sideItem}>
                    <Text style={s.sideBold}>
                      {item.degree || "Estudios"}
                      {item.field ? ` · ${item.field}` : ""}
                    </Text>
                    {item.school ? (
                      <Text style={s.sideMuted}>{item.school}</Text>
                    ) : null}
                    <Text style={s.sideMuted}>
                      {dateRange(item.startDate, item.endDate)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View style={s.main}>
            {cv.summary ? <Text style={s.summary}>{cv.summary}</Text> : null}

            {experience.length > 0 ? (
              <View style={s.section}>
                <Text style={s.sectionTitle}>Experiencias laborales</Text>
                {experience.map((item, index) => (
                  <View key={index} style={s.item} wrap={false}>
                    <Text style={s.role}>{item.role || "Rol"}</Text>
                    <Text style={s.meta}>
                      {[
                        item.company,
                        cv.location,
                        dateRange(item.startDate, item.endDate),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Text>
                    {item.description ? (
                      <Text style={s.bodyText}>{item.description}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : null}

            {education.length > 0 ? (
              <View style={s.section}>
                <Text style={s.sectionTitle}>Formación académica</Text>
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
        </View>
      </Page>
    </Document>
  );
}
