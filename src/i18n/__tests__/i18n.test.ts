import AsyncStorage from "@react-native-async-storage/async-storage";
import { changeLanguage as setActiveLanguage } from "i18next";
import i18n, {
  changeLanguage,
  resources,
  restoreSavedLanguage,
  translateKey,
} from "..";

const keysOf = (value: object, prefix = ""): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null
      ? keysOf(child, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );

describe("i18n", () => {
  afterEach(async () => {
    await setActiveLanguage("en");
    await AsyncStorage.clear();
  });

  it("translates global and feature keys", () => {
    expect(translateKey("common:validation.emailRequired")).toBe(
      "Email is required",
    );
    expect(i18n.t("common:errors.requestFailed", { status: 500 })).toBe(
      "Request failed with status 500",
    );
    const addTitle: string = i18n.t("visits:add");
    const retryTitle: string = i18n.t("visits:retry");
    expect(addTitle).toBe("Log a visit");
    expect(retryTitle).toBe("Retry");
  });

  it("saves the chosen language and restores it on the next start", async () => {
    await changeLanguage("hi");
    expect(await AsyncStorage.getItem("app.language")).toBe("hi");

    await setActiveLanguage("en");
    await restoreSavedLanguage();

    expect(i18n.language).toBe("hi");
  });

  it("has every English global key in every language", () => {
    const englishKeys = keysOf(resources.en.common).sort();
    for (const language of Object.values(resources)) {
      expect(keysOf(language.common).sort()).toEqual(englishKeys);
    }
  });
});
