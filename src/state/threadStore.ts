import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LumenMessage, ExplorationMode } from "./lumenStore";

// Thread represents a conversation
export interface Thread {
  id: string;
  title: string;
  messages: LumenMessage[];
  createdAt: number;
  updatedAt: number;
  folderId: string | null; // null = no folder (root level)
  initialCuriosity?: string;
  lastExplorationMode?: ExplorationMode;
}

// Folder for organizing threads
export interface Folder {
  id: string;
  name: string;
  color: string; // Tailwind color identifier like "amber", "blue", etc.
  createdAt: number;
  updatedAt: number;
}

// Available folder colors
export const FOLDER_COLORS = [
  { id: "amber", bg: "bg-amber-100", text: "text-amber-600", border: "border-amber-200" },
  { id: "blue", bg: "bg-blue-100", text: "text-blue-600", border: "border-blue-200" },
  { id: "green", bg: "bg-green-100", text: "text-green-600", border: "border-green-200" },
  { id: "purple", bg: "bg-purple-100", text: "text-purple-600", border: "border-purple-200" },
  { id: "rose", bg: "bg-rose-100", text: "text-rose-600", border: "border-rose-200" },
  { id: "cyan", bg: "bg-cyan-100", text: "text-cyan-600", border: "border-cyan-200" },
];

interface ThreadState {
  // Threads
  threads: Thread[];
  activeThreadId: string | null;

  // Folders
  folders: Folder[];

  // Thread actions
  createThread: (initialCuriosity?: string) => string;
  setActiveThread: (threadId: string | null) => void;
  deleteThread: (threadId: string) => void;
  renameThread: (threadId: string, title: string) => void;
  moveThreadToFolder: (threadId: string, folderId: string | null) => void;

  // Message actions (for active thread)
  addMessage: (message: Omit<LumenMessage, "id" | "timestamp">) => void;
  updateLastMessage: (content: string, explorationMode?: ExplorationMode) => void;

  // Folder actions
  createFolder: (name: string, color?: string) => string;
  deleteFolder: (folderId: string) => void;
  renameFolder: (folderId: string, name: string) => void;
  updateFolderColor: (folderId: string, color: string) => void;

  // Selectors
  getActiveThread: () => Thread | null;
  getThreadsInFolder: (folderId: string | null) => Thread[];
  getThreadById: (threadId: string) => Thread | null;

  // Reset
  resetThreads: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

// Generate a title from the first message or initial curiosity
const generateTitle = (content: string): string => {
  // Take first 40 characters, cut at last word boundary
  const maxLength = 40;
  if (content.length <= maxLength) return content;

  const truncated = content.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  if (lastSpace > 20) {
    return truncated.substring(0, lastSpace) + "...";
  }
  return truncated + "...";
};

const useThreadStore = create<ThreadState>()(
  persist(
    (set, get) => ({
      threads: [],
      activeThreadId: null,
      folders: [],

      // Thread actions
      createThread: (initialCuriosity) => {
        const id = generateId();
        const now = Date.now();
        const newThread: Thread = {
          id,
          title: initialCuriosity ? generateTitle(initialCuriosity) : "New conversation",
          messages: [],
          createdAt: now,
          updatedAt: now,
          folderId: null,
          initialCuriosity,
        };

        set((state) => ({
          threads: [newThread, ...state.threads],
          activeThreadId: id,
        }));

        return id;
      },

      setActiveThread: (threadId) => {
        set({ activeThreadId: threadId });
      },

      deleteThread: (threadId) => {
        set((state) => ({
          threads: state.threads.filter((t) => t.id !== threadId),
          activeThreadId: state.activeThreadId === threadId ? null : state.activeThreadId,
        }));
      },

      renameThread: (threadId, title) => {
        set((state) => ({
          threads: state.threads.map((t) =>
            t.id === threadId
              ? { ...t, title, updatedAt: Date.now() }
              : t
          ),
        }));
      },

      moveThreadToFolder: (threadId, folderId) => {
        set((state) => ({
          threads: state.threads.map((t) =>
            t.id === threadId
              ? { ...t, folderId, updatedAt: Date.now() }
              : t
          ),
        }));
      },

      // Message actions
      addMessage: (message) => {
        const { activeThreadId, threads } = get();
        if (!activeThreadId) return;

        const newMessage: LumenMessage = {
          ...message,
          id: generateId(),
          timestamp: Date.now(),
        };

        set((state) => ({
          threads: state.threads.map((t) => {
            if (t.id !== activeThreadId) return t;

            // Auto-generate title from first user message if title is default
            let title = t.title;
            if (
              t.title === "New conversation" &&
              message.role === "user" &&
              message.content
            ) {
              title = generateTitle(message.content);
            }

            return {
              ...t,
              title,
              messages: [...t.messages, newMessage],
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      updateLastMessage: (content, explorationMode) => {
        const { activeThreadId } = get();
        if (!activeThreadId) return;

        set((state) => ({
          threads: state.threads.map((t) => {
            if (t.id !== activeThreadId) return t;

            const messages = [...t.messages];
            if (messages.length > 0) {
              messages[messages.length - 1] = {
                ...messages[messages.length - 1],
                content,
                isThinking: false,
                explorationMode,
              };
            }

            return {
              ...t,
              messages,
              updatedAt: Date.now(),
              lastExplorationMode: explorationMode || t.lastExplorationMode,
            };
          }),
        }));
      },

      // Folder actions
      createFolder: (name, color = "amber") => {
        const id = generateId();
        const now = Date.now();
        const newFolder: Folder = {
          id,
          name,
          color,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          folders: [...state.folders, newFolder],
        }));

        return id;
      },

      deleteFolder: (folderId) => {
        // Move all threads in folder back to root
        set((state) => ({
          folders: state.folders.filter((f) => f.id !== folderId),
          threads: state.threads.map((t) =>
            t.folderId === folderId ? { ...t, folderId: null } : t
          ),
        }));
      },

      renameFolder: (folderId, name) => {
        set((state) => ({
          folders: state.folders.map((f) =>
            f.id === folderId
              ? { ...f, name, updatedAt: Date.now() }
              : f
          ),
        }));
      },

      updateFolderColor: (folderId, color) => {
        set((state) => ({
          folders: state.folders.map((f) =>
            f.id === folderId
              ? { ...f, color, updatedAt: Date.now() }
              : f
          ),
        }));
      },

      // Selectors
      getActiveThread: () => {
        const { activeThreadId, threads } = get();
        if (!activeThreadId) return null;
        return threads.find((t) => t.id === activeThreadId) || null;
      },

      getThreadsInFolder: (folderId) => {
        const { threads } = get();
        return threads
          .filter((t) => t.folderId === folderId)
          .sort((a, b) => b.updatedAt - a.updatedAt);
      },

      getThreadById: (threadId) => {
        const { threads } = get();
        return threads.find((t) => t.id === threadId) || null;
      },

      // Reset
      resetThreads: () => {
        set({
          threads: [],
          activeThreadId: null,
          folders: [],
        });
      },
    }),
    {
      name: "thread-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useThreadStore;
