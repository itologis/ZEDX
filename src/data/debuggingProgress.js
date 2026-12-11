import AsyncStorage from "@react-native-async-storage/async-storage";

// Kept separate from lesson, practice, and quiz completion records.
const STORAGE_KEY = "debugging_lab_progress_v2";

const readProgress = async () => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return {};

  const value = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Stored Debugging Lab progress is not an object.");
  }
  return value;
};

export const getDebuggingLabProgress = async (languageKey) => {
  try {
    const progress = await readProgress();
    const solved = progress[languageKey];
    return Array.isArray(solved) ? [...new Set(solved.filter((id) => typeof id === "string"))] : [];
  } catch (error) {
    console.error("Could not load Debugging Lab progress:", error);
    return [];
  }
};

export const saveDebuggingLabSolved = async (languageKey, challengeId) => {
  if (typeof languageKey !== "string" || !languageKey || typeof challengeId !== "string" || !challengeId) {
    return false;
  }

  try {
    const progress = await readProgress();
    const solved = Array.isArray(progress[languageKey]) ? progress[languageKey] : [];
    if (!solved.includes(challengeId)) {
      progress[languageKey] = [...solved, challengeId];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    }
    return true;
  } catch (error) {
    console.error("Could not save Debugging Lab progress:", error);
    return false;
  }
};

export const DEBUGGING_LAB_STORAGE_KEY = STORAGE_KEY;
