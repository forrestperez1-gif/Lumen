import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import useLumenStore, { LumenMessage, ExplorationMode } from "../state/lumenStore";
import useCompanionStore from "../state/companionStore";
import useThreadStore from "../state/threadStore";
import { getLumenResponse } from "../api/lumen-service";
import type { RootStackParamList } from "../navigation/RootNavigator";
import { StreamingAssistantMessage } from "../components/StreamingAssistantMessage";

const ThinkingIndicator = () => {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 600 }),
        withTiming(0.4, { duration: 600 })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className="flex-row items-center px-4 py-3 bg-amber-50 rounded-2xl rounded-bl-sm max-w-[80%] self-start"
    >
      <View className="flex-row space-x-1">
        <View className="w-2 h-2 rounded-full bg-amber-400" />
        <View className="w-2 h-2 rounded-full bg-amber-300 ml-1" />
        <View className="w-2 h-2 rounded-full bg-amber-200 ml-1" />
      </View>
      <Text className="text-amber-600 text-sm ml-2">thinking...</Text>
    </Animated.View>
  );
};

interface MessageBubbleProps {
  message: LumenMessage;
  isLast: boolean;
  isStreaming?: boolean;
  onStreamComplete?: () => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isLast,
  isStreaming,
  onStreamComplete,
}) => {
  const isUser = message.role === "user";

  if (message.isThinking) {
    return (
      <Animated.View entering={FadeIn.duration(300)} className="mb-3">
        <ThinkingIndicator />
      </Animated.View>
    );
  }

  // For assistant messages that are streaming, use the StreamingAssistantMessage component
  if (!isUser && isStreaming && message.content) {
    return (
      <View className="mb-3 items-start">
        <StreamingAssistantMessage
          text={message.content}
          onStreamComplete={onStreamComplete}
        />
      </View>
    );
  }

  return (
    <Animated.View
      entering={isUser ? FadeInDown.duration(400).springify() : FadeIn.duration(200)}
      className={`mb-3 ${isUser ? "items-end" : "items-start"}`}
    >
      <View
        className={`px-4 py-3 rounded-2xl max-w-[85%] ${
          isUser
            ? "bg-neutral-800 rounded-br-sm"
            : "bg-amber-50 rounded-bl-sm border border-amber-100"
        }`}
      >
        <Text
          className={`text-base leading-6 ${
            isUser ? "text-white" : "text-neutral-800"
          }`}
        >
          {message.content}
        </Text>
      </View>
      {!isUser && message.explorationMode && (
        <Text className="text-xs text-neutral-400 mt-1 ml-2">
          {getExplorationModeLabel(message.explorationMode)}
        </Text>
      )}
    </Animated.View>
  );
};

const getExplorationModeLabel = (mode: ExplorationMode): string => {
  const labels: Record<ExplorationMode, string> = {
    thread_pull: "going deeper",
    mirror_shift: "reflecting",
    discovery_lens: "bigger picture",
    bridge_relate: "connecting",
    bounce_expand: "exploring",
    contrast_mode: "challenging",
  };
  return labels[mode];
};

const EmptyState = () => {
  const relationalStance = useLumenStore((s) => s.profile.relationalStance);
  const stance = relationalStance || "co_explorer";

  const greetings: Record<string, string> = {
    guide: "I am here when you are ready. What would you like to explore?",
    co_explorer: "Ready to think through something together?",
    favorite_student: "Got something you want to figure out? Throw it at me.",
    just_real: "What is on your mind?",
  };

  return (
    <Animated.View
      entering={FadeIn.delay(200).duration(600)}
      className="flex-1 items-center justify-center px-8"
    >
      <Text className="text-5xl mb-4">✨</Text>
      <Text className="text-xl font-medium text-neutral-800 text-center mb-2">
        {greetings[stance]}
      </Text>
      <Text className="text-sm text-neutral-500 text-center">
        {"You can ask about anything — serious, silly, half-formed.\nThat is how the best questions show up."}
      </Text>
    </Animated.View>
  );
};

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);

  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

  // Thread store
  const activeThreadId = useThreadStore((s) => s.activeThreadId);
  const getActiveThread = useThreadStore((s) => s.getActiveThread);
  const createThread = useThreadStore((s) => s.createThread);
  const setActiveThread = useThreadStore((s) => s.setActiveThread);
  const addMessageToThread = useThreadStore((s) => s.addMessage);
  const updateLastMessageInThread = useThreadStore((s) => s.updateLastMessage);

  // Companion store
  const companionProfile = useCompanionStore((s) => s.profile);
  const ageConfig = useCompanionStore((s) => s.ageConfig);

  // Get active thread
  const activeThread = getActiveThread();
  const messages = activeThread?.messages || [];

  // Create thread if none exists
  useEffect(() => {
    if (!activeThreadId) {
      createThread();
    }
  }, [activeThreadId, createThread]);

  // Handle stream completion
  const handleStreamComplete = useCallback(() => {
    setStreamingMessageId(null);
  }, []);

  // Core send message function
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Add user message to thread
    addMessageToThread({ role: "user", content: text.trim() });

    // Add thinking indicator
    addMessageToThread({ role: "lumen", content: "", isThinking: true });
    setIsLoading(true);

    // Scroll to bottom to show user message and thinking indicator
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      // Get the full response (no streaming from API - we handle streaming in UI)
      const response = await getLumenResponse(text.trim(), messages, companionProfile, ageConfig);

      // Update the message with full content - the UI will stream it
      // NOTE: Do NOT scroll here - let the user read from where they are
      updateLastMessageInThread(response.content, response.explorationMode);

      // Get the ID of the last message to mark it as streaming
      const updatedThread = useThreadStore.getState().getActiveThread();
      const lastMessage = updatedThread?.messages[updatedThread.messages.length - 1];
      if (lastMessage) {
        setStreamingMessageId(lastMessage.id);
      }
    } catch (error) {
      console.error("Error getting Lumen response:", error);
      updateLastMessageInThread(
        "I seem to be having trouble thinking right now. Could you try asking that again?"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    const trimmedInput = inputText.trim();
    if (!trimmedInput || isLoading) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Keyboard.dismiss();
    setInputText("");

    await sendMessage(trimmedInput);
  };

  const handleNewConversation = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStreamingMessageId(null);
    createThread();
  };

  const handleOpenThreads = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Threads");
  };

  // Filter out empty non-thinking messages
  const displayMessages = messages.filter((m) => {
    if (!m.content && !m.isThinking) return false;
    return true;
  });

  const isCurrentlyStreaming = streamingMessageId !== null;

  return (
    <View className="flex-1 bg-stone-50">
      <LinearGradient
        colors={["#FFFBEB", "#FAFAF9"]}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 200,
        }}
      />

      {/* Header */}
      <View
        style={{ paddingTop: insets.top }}
        className="px-4 pb-3 border-b border-neutral-100 bg-white/80"
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={handleOpenThreads}
            className="flex-row items-center"
          >
            <Text className="text-2xl font-light text-amber-600">Lumen</Text>
            <View
              className={`w-2 h-2 rounded-full ml-2 ${
                isCurrentlyStreaming ? "bg-amber-400" : "bg-green-400"
              }`}
            />
            <Ionicons name="chevron-down" size={18} color="#D97706" className="ml-1" />
          </Pressable>
          <View className="flex-row items-center space-x-2">
            <Pressable
              onPress={() => navigation.navigate("Identity")}
              className="p-2"
            >
              <Ionicons name="person-outline" size={22} color="#78716C" />
            </Pressable>
            <Pressable onPress={handleNewConversation} className="p-2 ml-2">
              <Ionicons name="add-circle-outline" size={24} color="#78716C" />
            </Pressable>
          </View>
        </View>
        {/* Thread title */}
        {activeThread && (
          <Pressable onPress={handleOpenThreads} className="mt-1">
            <Text className="text-sm text-neutral-500" numberOfLines={1}>
              {activeThread.title}
            </Text>
          </Pressable>
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        {displayMessages.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            ref={flatListRef}
            data={displayMessages}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <MessageBubble
                message={item}
                isLast={index === displayMessages.length - 1}
                isStreaming={item.id === streamingMessageId}
                onStreamComplete={handleStreamComplete}
              />
            )}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 20,
              paddingBottom: 10,
            }}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Input area */}
        <View
          style={{ paddingBottom: insets.bottom + 8 }}
          className="px-4 pt-3 bg-white border-t border-neutral-100"
        >
          <View className="flex-row items-end bg-neutral-100 rounded-2xl px-4 py-2">
            <TextInput
              ref={inputRef}
              className="flex-1 text-base text-neutral-800 max-h-[120px] py-2"
              placeholder="What's on your mind?"
              placeholderTextColor="#9CA3AF"
              multiline
              value={inputText}
              onChangeText={setInputText}
              editable={!isLoading}
            />
            <Pressable
              onPress={handleSend}
              disabled={!inputText.trim() || isLoading}
              className={`ml-2 p-2 rounded-full ${
                inputText.trim() && !isLoading ? "bg-amber-500" : "bg-neutral-300"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Ionicons name="arrow-up" size={20} color="#FFF" />
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
