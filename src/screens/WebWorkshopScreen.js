import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import WebWorkshopDOM from "../dom/WebWorkshopDOM";
import {
  DEFAULT_WEB_FILES,
  WEB_WORKSHOP_STORAGE_KEY,
} from "../data/webWorkshop";
import { TYPO, useTheme } from "../theme";

function normalizeFiles(value) {
  if (!value || typeof value !== "object") return DEFAULT_WEB_FILES;

  return {
    html: typeof value.html === "string" ? value.html : DEFAULT_WEB_FILES.html,
    css: typeof value.css === "string" ? value.css : DEFAULT_WEB_FILES.css,
    javascript:
      typeof value.javascript === "string"
        ? value.javascript
        : DEFAULT_WEB_FILES.javascript,
  };
}

export default function WebWorkshopScreen({ onBack }) {
  const { colors } = useTheme();
  const [files, setFiles] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(WEB_WORKSHOP_STORAGE_KEY)
      .then((saved) => {
        if (!active) return;
        if (!saved) {
          setFiles(DEFAULT_WEB_FILES);
          return;
        }

        const parsed = JSON.parse(saved);
        setFiles(normalizeFiles(parsed.files));
      })
      .catch((error) => {
        console.error("Could not load Web Workshop project:", error);
        if (active) {
          setLoadError("The saved project could not be opened. You can still start with the example project.");
          setFiles(DEFAULT_WEB_FILES);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const saveFiles = useCallback(async (nextFiles) => {
    const normalized = normalizeFiles(nextFiles);
    const totalSize =
      normalized.html.length + normalized.css.length + normalized.javascript.length;

    if (totalSize > 150000) {
      throw new Error("This project is over 150 KB. Reduce its size before saving.");
    }

    await AsyncStorage.setItem(
      WEB_WORKSHOP_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        files: normalized,
        savedAt: new Date().toISOString(),
      }),
    );
    setFiles(normalized);
    return { saved: true };
  }, []);

  return (
    <Screen>
      <TopBar
        left="← Workshop"
        onLeft={onBack}
        leftLabel="Return to Workshop"
        right="WEB / WORKSHOP"
        strong
      />
      {files ? (
        <View style={styles.domContainer}>
          {loadError ? (
            <View style={[styles.notice, { borderBottomColor: colors.rule }]}>
              <Text style={[TYPO.small, { color: colors.muted }]}>{loadError}</Text>
            </View>
          ) : null}
          <WebWorkshopDOM
            initialFiles={files}
            colors={colors}
            onSave={saveFiles}
            dom={{
              scrollEnabled: false,
              javaScriptEnabled: true,
            }}
          />
        </View>
      ) : (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[TYPO.small, { color: colors.muted }]}>
            Opening your local web project…
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  domContainer: { flex: 1, minHeight: 0 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notice: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
