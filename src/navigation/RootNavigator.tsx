import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import useCompanionStore from "../state/companionStore";
import useLumenStore from "../state/lumenStore";

import WelcomeScreen from "../screens/WelcomeScreen";
import AgeSelectionScreen from "../screens/AgeSelectionScreen";
import VoiceOnboardingScreen from "../screens/VoiceOnboardingScreen";
import TalkingToMeScreen from "../screens/TalkingToMeScreen";
import ChatScreen from "../screens/ChatScreen";
import IdentityScreen from "../screens/IdentityScreen";
import ThreadsScreen from "../screens/ThreadsScreen";

export type RootStackParamList = {
  Welcome: undefined;
  AgeSelection: undefined;
  VoiceOnboarding: undefined;
  TalkingToMe: undefined;
  Chat: undefined;
  Identity: undefined;
  Threads: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const hasSeenWelcome = useCompanionStore((s) => s.hasSeenWelcome);
  const hasCompletedAgeSetup = useCompanionStore((s) => s.hasCompletedAgeSetup);
  const hasCompletedOnboarding = useLumenStore((s) => s.hasCompletedOnboarding);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "fade",
      }}
    >
      {!hasSeenWelcome ? (
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
      ) : !hasCompletedAgeSetup ? (
        <Stack.Screen name="AgeSelection" component={AgeSelectionScreen} />
      ) : !hasCompletedOnboarding ? (
        <>
          <Stack.Screen name="VoiceOnboarding" component={VoiceOnboardingScreen} />
          <Stack.Screen name="TalkingToMe" component={TalkingToMeScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen
            name="Identity"
            component={IdentityScreen}
            options={{
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="Threads"
            component={ThreadsScreen}
            options={{
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
