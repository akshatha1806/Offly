import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import { RootStackNavigationProp } from "@/navigation/types";
import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { SafeAreaScreen } from "@/components/common";
import { AppText } from "@/components/typography";
import { spacing } from "@/theme";
import { useSaveVisit } from "../queries/useSaveVisit";
import { useVisitForm } from "../hooks/useVisitForm";

export default function LogVisitScreen() {
  const { t } = useTranslation("visits");
  const navigation = useNavigation<RootStackNavigationProp>();
  const { field, submit } = useVisitForm();
  const save = useSaveVisit();
  function onSave() {
    // The form can close after a successful local save, even while sync is offline.
    const input = submit();
    if (input && !save.isPending)
      save.mutate(input, { onSuccess: () => navigation.goBack() });
  }
  return (
    <SafeAreaScreen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <AppText variant="title">{t("add")}</AppText>
          {(["shop", "outcome", "note"] as const).map((name) => (
            <React.Fragment key={name}>
              <AppText variant="headline">{t(name)}</AppText>
              <Input
                accessibilityLabel={t(name)}
                {...field(name)}
                editable={!save.isPending}
                maxLength={name === "note" ? 2000 : 120}
                multiline={name === "note"}
                placeholder={name === "outcome" ? t("example") : undefined}
              />
            </React.Fragment>
          ))}
          {save.isError && <AppText color="error">{t("saveError")}</AppText>}
          <Button title={t("save")} loading={save.isPending} onPress={onSave} />
          <Button
            title={t("cancel")}
            variant="secondary"
            disabled={save.isPending}
            onPress={() => navigation.goBack()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaScreen>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
});
