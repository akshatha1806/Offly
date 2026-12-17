import { View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { AppText } from "@/components/typography";
import { useTheme, spacing, radius } from "@/theme";
import { Visit } from "../types/visit.types";

export default function VisitCard({ visit }: { visit: Visit }) {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation("visits");
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={styles.row}>
        <AppText variant="caption">
          {new Date(visit.createdAt).toLocaleTimeString(i18n.language, {
            hour: "numeric",
            minute: "2-digit",
          })}
        </AppText>
        <AppText variant="caption" color={visit.synced ? "success" : "warning"}>
          {t(visit.synced ? "synced" : "pending")}
        </AppText>
      </View>
      <AppText variant="headline">{visit.shop}</AppText>
      <AppText>{visit.outcome}</AppText>
      {visit.note ? (
        <AppText color="textSecondary">{visit.note}</AppText>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.xs, borderRadius: radius.lg },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    marginBottom: spacing.sm,
  },
});
