import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  AppState,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import { RootStackNavigationProp } from "@/navigation/types";
import { Button } from "@/components/button";
import { SafeAreaScreen } from "@/components/common";
import { AppText } from "@/components/typography";
import { spacing } from "@/theme";
import VisitCard from "../components/VisitCard";
import { useVisits } from "../queries/useVisits";
import { useVisitSync } from "../queries/useVisitSync";

export default function TodayScreen() {
  const { t, i18n } = useTranslation("visits");
  const navigation = useNavigation<RootStackNavigationProp>();
  const { data = [], isPending, isError, refetch } = useVisits();
  // Sync needs all dates because older visits may still be waiting to send.
  const sync = useVisitSync(data);
  const [today, setToday] = useState(() => new Date());
  // Refresh the date filter across midnight and on resume without rereading storage.
  useEffect(() => {
    const update = () => setToday(new Date());
    const subscription = AppState.addEventListener("change", update);
    const timer = setInterval(update, 30000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, []);
  // Filter only the FlatList rows so the shared cache keeps the full visit history.
  const visits = data.filter(
    (v) => new Date(v.createdAt).toDateString() === today.toDateString(),
  );
  return (
    <SafeAreaScreen style={styles.page}>
      <View style={styles.header}>
        <AppText variant="caption" color="primary">
          {today.toLocaleDateString(i18n.language, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </AppText>
        <AppText variant="title">{t("title")}</AppText>
        {!sync.online && <AppText color="warning">{t("offline")}</AppText>}
        {sync.pending > 0 && (
          <AppText variant="caption">
            {sync.isPending
              ? t("syncing")
              : t("waiting", { count: sync.pending })}
          </AppText>
        )}
        {sync.online && sync.isError && sync.pending > 0 && (
          <>
            <AppText color="error">{t("failed")}</AppText>
            <Button
              variant="secondary"
              title={t("retry")}
              onPress={sync.retry}
            />
          </>
        )}
        {isError && (
          <>
            <AppText color="error">{t("loadError")}</AppText>
            <Button
              variant="secondary"
              title={t("retry")}
              onPress={() => refetch()}
            />
          </>
        )}
      </View>
      <FlatList
        data={visits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <VisitCard visit={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          isPending ? (
            <ActivityIndicator />
          ) : isError ? undefined : (
            <View style={styles.empty}>
              <AppText variant="headline">{t("empty")}</AppText>
              <AppText color="textSecondary" style={styles.center}>
                {t("hint")}
              </AppText>
            </View>
          )
        }
      />
      <Button
        title={t("add")}
        onPress={() => navigation.navigate("LogVisit")}
      />
    </SafeAreaScreen>
  );
}
const styles = StyleSheet.create({
  page: { paddingHorizontal: spacing.xl },
  header: { gap: spacing.sm, paddingTop: spacing.xl },
  list: { flexGrow: 1, gap: spacing.md, paddingVertical: spacing.xl },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  center: { textAlign: "center" },
});
