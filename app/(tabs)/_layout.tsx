import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { display: "none" }, // hides the bottom bar
        headerShown: false,
      }}
    />
  );
}
