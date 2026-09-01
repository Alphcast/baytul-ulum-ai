import { create } from "zustand";

export type ViewType = "welcome" | "chat" | "quran" | "library" | "notes" | "adhkar";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: number;
}

interface ChatState {
  currentView: ViewType;
  activeCategory: string;
  chatTitle: string;
  activeChatId: string | null;
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>;
  messages: ChatMessage[];
  isTyping: boolean;
  modalOpen: boolean;
  selectedTopic: string | null;
  reciterId: string;
  activeSurahId: number;

  setCurrentView: (view: ViewType) => void;
  setActiveCategory: (category: string) => void;
  setChatTitle: (title: string) => void;
  setActiveChatId: (id: string | null) => void;
  setConversationHistory: (history: Array<{ role: "user" | "assistant"; content: string }>) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  updateLastMessage: (id: string, content: string) => void;
  setIsTyping: (isTyping: boolean) => void;
  setModalOpen: (open: boolean) => void;
  setSelectedTopic: (topic: string | null) => void;
  setReciterId: (id: string) => void;
  setActiveSurahId: (id: number) => void;
  resetChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  currentView: "welcome",
  activeCategory: "all",
  chatTitle: "New Conversation",
  activeChatId: null,
  conversationHistory: [],
  messages: [],
  isTyping: false,
  modalOpen: false,
  selectedTopic: null,
  reciterId: "mishary",
  activeSurahId: 1,

  setCurrentView: (view) => set({ currentView: view }),
  setActiveCategory: (category) => set({ activeCategory: category }),
  setChatTitle: (title) => set({ chatTitle: title }),
  setActiveChatId: (id) => set({ activeChatId: id }),
  setConversationHistory: (history) => set({ conversationHistory: history }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  updateLastMessage: (id, content) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, content } : m
      ),
    })),
  setIsTyping: (isTyping) => set({ isTyping }),
  setModalOpen: (open) => set({ modalOpen: open }),
  setSelectedTopic: (topic) => set({ selectedTopic: topic }),
  setReciterId: (reciterId) => set({ reciterId }),
  setActiveSurahId: (activeSurahId) => set({ activeSurahId }),
  resetChat: () =>
    set({
      currentView: "welcome",
      chatTitle: "New Conversation",
      activeChatId: null,
      conversationHistory: [],
      messages: [],
      isTyping: false,
    }),
}));
