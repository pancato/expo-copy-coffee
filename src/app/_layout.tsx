import { Stack } from "expo-router/stack";
import "./global.css";

export default function RootLayout() {
  return <Stack screenOptions={{ contentStyle: { backgroundColor: "#f5f1e8" } }} />;
}
