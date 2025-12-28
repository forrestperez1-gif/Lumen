import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { formatDistanceToNow } from "date-fns";
import useThreadStore, { Thread, Folder, FOLDER_COLORS } from "../state/threadStore";
import type { RootStackParamList } from "../navigation/RootNavigator";

// Thread item component
interface ThreadItemProps {
  thread: Thread;
  onPress: () => void;
  onLongPress: () => void;
  isActive: boolean;
}

const ThreadItem: React.FC<ThreadItemProps> = ({
  thread,
  onPress,
  onLongPress,
  isActive,
}) => {
  const lastMessagePreview = thread.messages.length > 0
    ? thread.messages[thread.messages.length - 1].content.substring(0, 60)
    : "No messages yet";

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className={`mb-2 rounded-xl px-4 py-3 ${
        isActive ? "bg-amber-50 border border-amber-200" : "bg-white border border-neutral-100"
      }`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text
            className={`text-base font-medium ${
              isActive ? "text-amber-900" : "text-neutral-800"
            }`}
            numberOfLines={1}
          >
            {thread.title}
          </Text>
          <Text
            className={`text-sm mt-1 ${
              isActive ? "text-amber-700" : "text-neutral-500"
            }`}
            numberOfLines={1}
          >
            {lastMessagePreview}
          </Text>
        </View>
        <Text className="text-xs text-neutral-400">
          {formatDistanceToNow(thread.updatedAt, { addSuffix: false })}
        </Text>
      </View>
      <View className="flex-row items-center mt-2">
        <Text className="text-xs text-neutral-400">
          {thread.messages.length} messages
        </Text>
      </View>
    </Pressable>
  );
};

// Folder item component
interface FolderItemProps {
  folder: Folder;
  threadCount: number;
  isExpanded: boolean;
  onToggle: () => void;
  onLongPress: () => void;
  children: React.ReactNode;
}

const FolderItem: React.FC<FolderItemProps> = ({
  folder,
  threadCount,
  isExpanded,
  onToggle,
  onLongPress,
  children,
}) => {
  const colorConfig = FOLDER_COLORS.find((c) => c.id === folder.color) || FOLDER_COLORS[0];

  return (
    <View className="mb-3">
      <Pressable
        onPress={onToggle}
        onLongPress={onLongPress}
        className={`flex-row items-center px-4 py-3 rounded-xl ${colorConfig.bg} ${colorConfig.border} border`}
      >
        <Ionicons
          name={isExpanded ? "folder-open" : "folder"}
          size={20}
          color={colorConfig.text.includes("amber") ? "#D97706" : "#6B7280"}
        />
        <Text className={`flex-1 ml-3 font-medium ${colorConfig.text}`}>
          {folder.name}
        </Text>
        <Text className={`text-sm mr-2 ${colorConfig.text} opacity-70`}>
          {threadCount}
        </Text>
        <Ionicons
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={18}
          color="#9CA3AF"
        />
      </Pressable>
      {isExpanded && (
        <Animated.View
          entering={FadeIn.duration(200)}
          className="mt-2 ml-4"
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
};

// Modal for thread/folder actions
interface ActionModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const ActionModal: React.FC<ActionModalProps> = ({
  visible,
  onClose,
  title,
  children,
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onClose}
  >
    <Pressable
      onPress={onClose}
      className="flex-1 bg-black/50 justify-end"
    >
      <Pressable onPress={(e) => e.stopPropagation()}>
        <Animated.View
          entering={FadeInDown.duration(200)}
          className="bg-white rounded-t-3xl px-6 pt-6 pb-10"
        >
          <View className="w-12 h-1 bg-neutral-200 rounded-full self-center mb-4" />
          <Text className="text-lg font-semibold text-neutral-800 mb-4">
            {title}
          </Text>
          {children}
        </Animated.View>
      </Pressable>
    </Pressable>
  </Modal>
);

// Action button for modals
interface ActionButtonProps {
  icon: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  label,
  onPress,
  destructive,
}) => (
  <Pressable
    onPress={onPress}
    className="flex-row items-center py-3 border-b border-neutral-100"
  >
    <Ionicons
      name={icon as any}
      size={22}
      color={destructive ? "#EF4444" : "#525252"}
    />
    <Text
      className={`ml-3 text-base ${
        destructive ? "text-red-500" : "text-neutral-700"
      }`}
    >
      {label}
    </Text>
  </Pressable>
);

export default function ThreadsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // State
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState("amber");

  // Store
  const threads = useThreadStore((s) => s.threads);
  const folders = useThreadStore((s) => s.folders);
  const activeThreadId = useThreadStore((s) => s.activeThreadId);
  const createThread = useThreadStore((s) => s.createThread);
  const setActiveThread = useThreadStore((s) => s.setActiveThread);
  const deleteThread = useThreadStore((s) => s.deleteThread);
  const renameThread = useThreadStore((s) => s.renameThread);
  const moveThreadToFolder = useThreadStore((s) => s.moveThreadToFolder);
  const createFolder = useThreadStore((s) => s.createFolder);
  const deleteFolder = useThreadStore((s) => s.deleteFolder);
  const renameFolder = useThreadStore((s) => s.renameFolder);
  const getThreadsInFolder = useThreadStore((s) => s.getThreadsInFolder);

  // Get threads not in any folder
  const rootThreads = threads.filter((t) => t.folderId === null)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  // Toggle folder expansion
  const toggleFolder = (folderId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  // Handle thread press
  const handleThreadPress = (thread: Thread) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveThread(thread.id);
    navigation.navigate("Chat");
  };

  // Handle thread long press
  const handleThreadLongPress = (thread: Thread) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedThread(thread);
    setRenameValue(thread.title);
  };

  // Handle folder long press
  const handleFolderLongPress = (folder: Folder) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedFolder(folder);
    setRenameValue(folder.name);
  };

  // Create new thread
  const handleNewThread = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createThread();
    navigation.navigate("Chat");
  };

  // Create new folder
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createFolder(newFolderName.trim(), newFolderColor);
    setShowNewFolderModal(false);
    setNewFolderName("");
    setNewFolderColor("amber");
  };

  // Rename thread
  const handleRenameThread = () => {
    if (!selectedThread || !renameValue.trim()) return;
    renameThread(selectedThread.id, renameValue.trim());
    setSelectedThread(null);
    setShowRenameModal(false);
  };

  // Rename folder
  const handleRenameFolder = () => {
    if (!selectedFolder || !renameValue.trim()) return;
    renameFolder(selectedFolder.id, renameValue.trim());
    setSelectedFolder(null);
    setShowRenameModal(false);
  };

  // Delete thread
  const handleDeleteThread = () => {
    if (!selectedThread) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    deleteThread(selectedThread.id);
    setSelectedThread(null);
  };

  // Delete folder
  const handleDeleteFolder = () => {
    if (!selectedFolder) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    deleteFolder(selectedFolder.id);
    setSelectedFolder(null);
  };

  // Move thread to folder
  const handleMoveThread = (folderId: string | null) => {
    if (!selectedThread) return;
    moveThreadToFolder(selectedThread.id, folderId);
    setSelectedThread(null);
    setShowMoveModal(false);
  };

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
        className="px-5 pb-4"
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => navigation.goBack()}
            className="p-2 -ml-2"
          >
            <Ionicons name="close" size={28} color="#78716C" />
          </Pressable>
          <Text className="text-lg font-semibold text-neutral-800">
            Conversations
          </Text>
          <View className="flex-row">
            <Pressable
              onPress={() => setShowNewFolderModal(true)}
              className="p-2"
            >
              <Ionicons name="folder-outline" size={24} color="#78716C" />
            </Pressable>
            <Pressable
              onPress={handleNewThread}
              className="p-2"
            >
              <Ionicons name="add-circle-outline" size={24} color="#D97706" />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        {/* Folders */}
        {folders.map((folder) => {
          const folderThreads = getThreadsInFolder(folder.id);
          return (
            <FolderItem
              key={folder.id}
              folder={folder}
              threadCount={folderThreads.length}
              isExpanded={expandedFolders.has(folder.id)}
              onToggle={() => toggleFolder(folder.id)}
              onLongPress={() => handleFolderLongPress(folder)}
            >
              {folderThreads.length === 0 ? (
                <Text className="text-sm text-neutral-400 italic py-2">
                  No conversations in this folder
                </Text>
              ) : (
                folderThreads.map((thread) => (
                  <ThreadItem
                    key={thread.id}
                    thread={thread}
                    onPress={() => handleThreadPress(thread)}
                    onLongPress={() => handleThreadLongPress(thread)}
                    isActive={thread.id === activeThreadId}
                  />
                ))
              )}
            </FolderItem>
          );
        })}

        {/* Root threads (not in folders) */}
        {rootThreads.length > 0 && (
          <View className="mt-2">
            {folders.length > 0 && (
              <Text className="text-xs text-neutral-400 uppercase tracking-wide mb-2 px-1">
                Other conversations
              </Text>
            )}
            {rootThreads.map((thread) => (
              <ThreadItem
                key={thread.id}
                thread={thread}
                onPress={() => handleThreadPress(thread)}
                onLongPress={() => handleThreadLongPress(thread)}
                isActive={thread.id === activeThreadId}
              />
            ))}
          </View>
        )}

        {/* Empty state */}
        {threads.length === 0 && (
          <Animated.View
            entering={FadeIn.delay(200).duration(400)}
            className="items-center justify-center py-20"
          >
            <Text className="text-5xl mb-4">💬</Text>
            <Text className="text-lg font-medium text-neutral-800 text-center mb-2">
              No conversations yet
            </Text>
            <Text className="text-sm text-neutral-500 text-center mb-6">
              Start a new conversation to begin exploring
            </Text>
            <Pressable
              onPress={handleNewThread}
              className="bg-amber-500 rounded-full px-6 py-3"
            >
              <Text className="text-white font-semibold">
                Start conversation
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>

      {/* Thread action modal */}
      <ActionModal
        visible={selectedThread !== null && !showRenameModal && !showMoveModal}
        onClose={() => setSelectedThread(null)}
        title={selectedThread?.title || ""}
      >
        <ActionButton
          icon="pencil"
          label="Rename"
          onPress={() => setShowRenameModal(true)}
        />
        <ActionButton
          icon="folder-outline"
          label="Move to folder"
          onPress={() => setShowMoveModal(true)}
        />
        <ActionButton
          icon="trash-outline"
          label="Delete"
          onPress={handleDeleteThread}
          destructive
        />
      </ActionModal>

      {/* Folder action modal */}
      <ActionModal
        visible={selectedFolder !== null && !showRenameModal}
        onClose={() => setSelectedFolder(null)}
        title={selectedFolder?.name || ""}
      >
        <ActionButton
          icon="pencil"
          label="Rename"
          onPress={() => setShowRenameModal(true)}
        />
        <ActionButton
          icon="trash-outline"
          label="Delete folder"
          onPress={handleDeleteFolder}
          destructive
        />
      </ActionModal>

      {/* Rename modal */}
      <ActionModal
        visible={showRenameModal}
        onClose={() => {
          setShowRenameModal(false);
          setSelectedThread(null);
          setSelectedFolder(null);
        }}
        title={selectedThread ? "Rename conversation" : "Rename folder"}
      >
        <TextInput
          value={renameValue}
          onChangeText={setRenameValue}
          placeholder="Enter new name"
          placeholderTextColor="#9CA3AF"
          className="bg-neutral-100 rounded-xl px-4 py-3 text-base text-neutral-800 mb-4"
          autoFocus
        />
        <Pressable
          onPress={selectedThread ? handleRenameThread : handleRenameFolder}
          className="bg-amber-500 rounded-xl py-3 items-center"
        >
          <Text className="text-white font-semibold">Save</Text>
        </Pressable>
      </ActionModal>

      {/* Move to folder modal */}
      <ActionModal
        visible={showMoveModal}
        onClose={() => {
          setShowMoveModal(false);
          setSelectedThread(null);
        }}
        title="Move to folder"
      >
        <Pressable
          onPress={() => handleMoveThread(null)}
          className="flex-row items-center py-3 border-b border-neutral-100"
        >
          <Ionicons name="remove-circle-outline" size={22} color="#525252" />
          <Text className="ml-3 text-base text-neutral-700">No folder</Text>
        </Pressable>
        {folders.map((folder) => {
          const colorConfig = FOLDER_COLORS.find((c) => c.id === folder.color) || FOLDER_COLORS[0];
          return (
            <Pressable
              key={folder.id}
              onPress={() => handleMoveThread(folder.id)}
              className="flex-row items-center py-3 border-b border-neutral-100"
            >
              <View className={`w-6 h-6 rounded ${colorConfig.bg} items-center justify-center`}>
                <Ionicons name="folder" size={14} color="#D97706" />
              </View>
              <Text className="ml-3 text-base text-neutral-700">{folder.name}</Text>
            </Pressable>
          );
        })}
      </ActionModal>

      {/* New folder modal */}
      <ActionModal
        visible={showNewFolderModal}
        onClose={() => {
          setShowNewFolderModal(false);
          setNewFolderName("");
        }}
        title="Create folder"
      >
        <TextInput
          value={newFolderName}
          onChangeText={setNewFolderName}
          placeholder="Folder name"
          placeholderTextColor="#9CA3AF"
          className="bg-neutral-100 rounded-xl px-4 py-3 text-base text-neutral-800 mb-4"
          autoFocus
        />
        <Text className="text-sm text-neutral-500 mb-2">Color</Text>
        <View className="flex-row flex-wrap mb-4">
          {FOLDER_COLORS.map((color) => (
            <Pressable
              key={color.id}
              onPress={() => setNewFolderColor(color.id)}
              className={`w-10 h-10 rounded-full mr-2 mb-2 items-center justify-center ${color.bg} ${
                newFolderColor === color.id ? "border-2 border-neutral-400" : ""
              }`}
            >
              {newFolderColor === color.id && (
                <Ionicons name="checkmark" size={18} color="#525252" />
              )}
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={handleCreateFolder}
          disabled={!newFolderName.trim()}
          className={`rounded-xl py-3 items-center ${
            newFolderName.trim() ? "bg-amber-500" : "bg-neutral-300"
          }`}
        >
          <Text className={`font-semibold ${newFolderName.trim() ? "text-white" : "text-neutral-500"}`}>
            Create
          </Text>
        </Pressable>
      </ActionModal>
    </View>
  );
}
