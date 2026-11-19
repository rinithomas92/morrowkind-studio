import { router } from "expo-router";
import { Text } from "react-native";
import { Screen } from "../ui/Screen";
import { Button } from "../ui/components";
import { layout } from "../ui/theme";
export default function NotFound() {
  return (
    <Screen>
      <Text style={layout.title}>This page has moved.</Text>
      <Button onPress={() => router.replace("/")}>Back to the studio</Button>
    </Screen>
  );
}
