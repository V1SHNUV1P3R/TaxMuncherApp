import { usePreventRemove } from "expo-router/react-navigation";
import { Alert, Platform } from "react-native";

export function useBackHandler(
  isDirty: boolean,
  isSaving: boolean,
  onDiscard: () => void,
) {
  return usePreventRemove(isDirty || isSaving, ({ repeat }) => {
    if (isSaving) return;

    function discard() {
      onDiscard();
      repeat();
    }
    if (Platform.OS === "web") {
      if (window.confirm("Discard unsaved receipt changes?")) {
        discard();
      }
      return;
    }
    Alert.alert("Discard changes?", "Your unsaved changes will be lost.", [
      { text: "Keep editing", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: discard,
      },
    ]);
  });
}
