import {
  Document,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";

import type { ProfileValues, WorkExperience } from "@/types/profile";

export type PolishedResumeContent = {
  summary: string;
  roles: {
    roleId: string;
    bullets: string[];
  }[];
};

type ResumePdfProps = {
  profile: ProfileValues;
  content: PolishedResumeContent;
  compact: boolean;
};

const palette = {
  accent: "rgb(124, 92, 252)",
  accentLight: "rgb(243, 232, 255)",
  surface: "rgb(255, 255, 255)",
  sidebar: "rgb(249, 250, 251)",
  border: "rgb(231, 234, 243)",
  text: "rgb(16, 24, 40)",
  secondary: "rgb(106, 114, 130)",
};

const a4Width = 595.28;

function createStyles(compact: boolean) {
  const bodySize = compact ? 8.2 : 8.8;
  const sectionGap = compact ? 9 : 12;
  const sidebarWidth = compact ? 162 : 172;

  return StyleSheet.create({
    page: {
      backgroundColor: palette.surface,
      color: palette.text,
      fontFamily: "Helvetica",
      fontSize: bodySize,
      lineHeight: compact ? 1.25 : 1.32,
      flexDirection: "row",
    },
    sidebar: {
      width: sidebarWidth,
      height: "100%",
      flexGrow: 0,
      flexShrink: 0,
      backgroundColor: palette.sidebar,
      borderRightWidth: 1,
      borderRightColor: palette.border,
      paddingTop: compact ? 28 : 34,
      paddingRight: compact ? 16 : 18,
      paddingBottom: compact ? 24 : 30,
      paddingLeft: compact ? 16 : 18,
    },
    main: {
      width: a4Width - sidebarWidth,
      minWidth: 0,
      flexGrow: 0,
      flexShrink: 0,
      paddingTop: compact ? 28 : 34,
      paddingRight: compact ? 25 : 30,
      paddingBottom: compact ? 24 : 30,
      paddingLeft: compact ? 25 : 30,
    },
    name: {
      fontSize: compact ? 22 : 25,
      fontWeight: 700,
      lineHeight: 1.05,
    },
    title: {
      marginTop: 5,
      color: palette.accent,
      fontSize: compact ? 10.5 : 11.5,
      fontWeight: 700,
    },
    headerRule: {
      width: compact ? 38 : 44,
      height: 3,
      marginTop: compact ? 10 : 12,
      marginBottom: compact ? 13 : 16,
      borderRadius: 2,
      backgroundColor: palette.accent,
    },
    section: {
      width: "100%",
      minWidth: 0,
      marginBottom: sectionGap,
    },
    sidebarSection: {
      marginBottom: compact ? 13 : 16,
    },
    sectionHeading: {
      marginBottom: compact ? 5 : 7,
      color: palette.accent,
      fontSize: compact ? 8.2 : 8.8,
      fontWeight: 700,
      letterSpacing: 1.2,
      textTransform: "uppercase",
    },
    sidebarHeading: {
      marginBottom: compact ? 6 : 8,
      color: palette.text,
      fontSize: compact ? 8.2 : 8.8,
      fontWeight: 700,
      letterSpacing: 1,
      textTransform: "uppercase",
    },
    body: {
      width: "100%",
      color: palette.text,
    },
    contactItem: {
      marginBottom: compact ? 4 : 5,
      color: palette.secondary,
      fontSize: compact ? 7.6 : 8.1,
    },
    contactLink: {
      color: palette.accent,
      textDecoration: "none",
    },
    skillWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    skill: {
      marginRight: 4,
      marginBottom: 4,
      paddingTop: 3,
      paddingRight: 5,
      paddingBottom: 3,
      paddingLeft: 5,
      borderRadius: 3,
      backgroundColor: palette.accentLight,
      color: palette.text,
      fontSize: compact ? 7.1 : 7.6,
    },
    educationDegree: {
      fontWeight: 700,
    },
    educationDetail: {
      marginTop: 2,
      color: palette.secondary,
      fontSize: compact ? 7.5 : 8,
    },
    role: {
      width: "100%",
      minWidth: 0,
      marginBottom: compact ? 9 : 12,
    },
    roleHeader: {
      width: "100%",
      minWidth: 0,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    roleTitleBlock: {
      width: "67%",
      minWidth: 0,
      flexGrow: 0,
      flexShrink: 1,
    },
    roleTitle: {
      fontSize: compact ? 9.2 : 10,
      fontWeight: 700,
    },
    company: {
      marginTop: 2,
      color: palette.accent,
      fontWeight: 700,
    },
    dates: {
      width: "31%",
      minWidth: 0,
      flexGrow: 0,
      flexShrink: 1,
      color: palette.secondary,
      fontSize: compact ? 7.2 : 7.8,
      textAlign: "right",
    },
    bulletRow: {
      width: "100%",
      minWidth: 0,
      marginTop: compact ? 3 : 4,
      flexDirection: "row",
    },
    bulletMark: {
      width: 9,
      flexGrow: 0,
      flexShrink: 0,
      color: palette.accent,
      fontWeight: 700,
    },
    bulletText: {
      minWidth: 0,
      flexBasis: 0,
      flexGrow: 1,
      flexShrink: 1,
      color: palette.text,
    },
  });
}

function displayDate(value: string): string {
  if (!value) {
    return "";
  }

  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) {
    return value;
  }

  const month = new Intl.DateTimeFormat("en", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1)));

  return `${month} ${match[1]}`;
}

function roleDates(role: WorkExperience): string {
  const start = displayDate(role.startDate);
  const end = role.isCurrent ? "Present" : displayDate(role.endDate);
  return [start, end].filter(Boolean).join(" - ");
}

function normalizedUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function ResumePdf({
  profile,
  content,
  compact,
}: ResumePdfProps): React.ReactElement {
  const styles = createStyles(compact);
  const polishedRoles = new Map(
    content.roles.map((role) => [role.roleId, role.bullets]),
  );

  return (
    <Document
      title={`${profile.fullName} Resume`}
      author={profile.fullName}
      subject="Professional resume"
    >
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.sidebar}>
          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarHeading}>Contact</Text>
            <Text style={styles.contactItem}>{profile.email}</Text>
            <Text style={styles.contactItem}>{profile.phone}</Text>
            <Text style={styles.contactItem}>{profile.location}</Text>
            {profile.linkedinUrl ? (
              <Link
                src={normalizedUrl(profile.linkedinUrl)}
                style={[styles.contactItem, styles.contactLink]}
              >
                LinkedIn
              </Link>
            ) : null}
            {profile.portfolioUrl ? (
              <Link
                src={normalizedUrl(profile.portfolioUrl)}
                style={[styles.contactItem, styles.contactLink]}
              >
                Portfolio
              </Link>
            ) : null}
          </View>

          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarHeading}>Skills</Text>
            <View style={styles.skillWrap}>
              {profile.skills.slice(0, compact ? 12 : 14).map((skill) => (
                <Text key={skill} style={styles.skill}>
                  {skill}
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarHeading}>Education</Text>
            <Text style={styles.educationDegree}>
              {profile.education.degree}
              {profile.education.fieldOfStudy
                ? `, ${profile.education.fieldOfStudy}`
                : ""}
            </Text>
            <Text style={styles.educationDetail}>
              {profile.education.institution}
            </Text>
            <Text style={styles.educationDetail}>
              {profile.education.graduationYear}
            </Text>
          </View>

          {profile.industries.length > 0 ? (
            <View style={styles.sidebarSection}>
              <Text style={styles.sidebarHeading}>Industries</Text>
              <Text style={styles.educationDetail}>
                {profile.industries.slice(0, 4).join(" / ")}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.main}>
          <Text style={styles.name}>{profile.fullName}</Text>
          <Text style={styles.title}>{profile.currentTitle}</Text>
          <View style={styles.headerRule} />

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Professional Profile</Text>
            <Text style={styles.body}>{content.summary}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Experience</Text>
            {profile.workExperience.map((role) => (
              <View key={role.id} style={styles.role} wrap={false}>
                <View style={styles.roleHeader}>
                  <View style={styles.roleTitleBlock}>
                    <Text style={styles.roleTitle}>{role.title}</Text>
                    <Text style={styles.company}>{role.company}</Text>
                  </View>
                  <Text style={styles.dates}>{roleDates(role)}</Text>
                </View>
                {(polishedRoles.get(role.id) ?? []).map((bullet) => (
                  <View key={bullet} style={styles.bulletRow}>
                    <Text style={styles.bulletMark}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function renderResumePdf(
  profile: ProfileValues,
  content: PolishedResumeContent,
  compact: boolean,
): Promise<Buffer> {
  return renderToBuffer(
    <ResumePdf profile={profile} content={content} compact={compact} />,
  );
}
