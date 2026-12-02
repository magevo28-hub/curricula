import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { CvRecord } from "@/lib/types";

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 48,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#1a1f24",
    backgroundColor: "#ffffff",
  },
  name: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  headline: {
    fontSize: 11,
    color: "#3d6b5e",
    marginBottom: 10,
  },
  meta: {
    fontSize: 9,
    color: "#4a5560",
    marginBottom: 18,
    lineHeight: 1.5,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: "#2c4a42",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#d5e0db",
  },
  body: {
    lineHeight: 1.5,
    color: "#2a3138",
  },
  item: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  itemTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10.5,
  },
  itemSub: {
    color: "#4a5560",
    marginBottom: 3,
  },
  dates: {
    color: "#6b7280",
    fontSize: 9,
  },
  skills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  skill: {
    backgroundColor: "#e8f1ed",
    color: "#2c4a42",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
    fontSize: 9,
  },
});

function CvDocument({ cv }: { cv: CvRecord }) {
  const contact = [cv.email, cv.phone, cv.location].filter(Boolean).join(" · ");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{cv.fullName}</Text>
        {cv.headline ? <Text style={styles.headline}>{cv.headline}</Text> : null}
        {contact ? <Text style={styles.meta}>{contact}</Text> : null}

        {cv.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Perfil</Text>
            <Text style={styles.body}>{cv.summary}</Text>
          </View>
        ) : null}

        {cv.experience.some((e) => e.company || e.role) ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experiencia</Text>
            {cv.experience
              .filter((e) => e.company || e.role)
              .map((item, index) => (
                <View key={index} style={styles.item}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>
                      {item.role || "Rol"}
                      {item.company ? ` · ${item.company}` : ""}
                    </Text>
                    <Text style={styles.dates}>
                      {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                    </Text>
                  </View>
                  {item.description ? (
                    <Text style={styles.body}>{item.description}</Text>
                  ) : null}
                </View>
              ))}
          </View>
        ) : null}

        {cv.education.some((e) => e.school || e.degree) ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Educación</Text>
            {cv.education
              .filter((e) => e.school || e.degree)
              .map((item, index) => (
                <View key={index} style={styles.item}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>
                      {item.degree || "Estudios"}
                      {item.field ? ` en ${item.field}` : ""}
                    </Text>
                    <Text style={styles.dates}>
                      {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                    </Text>
                  </View>
                  {item.school ? (
                    <Text style={styles.itemSub}>{item.school}</Text>
                  ) : null}
                </View>
              ))}
          </View>
        ) : null}

        {cv.skills.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Habilidades</Text>
            <View style={styles.skills}>
              {cv.skills.map((skill) => (
                <Text key={skill} style={styles.skill}>
                  {skill}
                </Text>
              ))}
            </View>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

export async function renderCvPdf(cv: CvRecord): Promise<Buffer> {
  const buffer = await renderToBuffer(<CvDocument cv={cv} />);
  return Buffer.from(buffer);
}

export function pdfFilename(cv: CvRecord): string {
  const slug = cv.fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `cv-${slug || cv.id}.pdf`;
}
