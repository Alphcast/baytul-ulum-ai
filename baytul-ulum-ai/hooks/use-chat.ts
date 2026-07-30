import { create } from "zustand";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  translations?: Record<string, string>;
}

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  currentView: "welcome" | "chat" | "notes" | "quran-mp3" | "library";
  activeCategory: string;
  modalOpen: boolean;
  activeChatId: string | null;
  chatTitle: string;
  conversationHistory: { role: "user" | "assistant"; content: string }[];

  addMessage: (msg: Message) => void;
  updateLastMessage: (id: string, content: string) => void;
  setMessages: (msgs: Message[]) => void;
  setIsTyping: (v: boolean) => void;
  setCurrentView: (v: "welcome" | "chat" | "notes" | "quran-mp3" | "library") => void;
  setActiveCategory: (c: string) => void;
  setModalOpen: (v: boolean) => void;
  setActiveChatId: (id: string | null) => void;
  setChatTitle: (t: string) => void;
  setConversationHistory: (
    h: { role: "user" | "assistant"; content: string }[]
  ) => void;
  updateMessageTranslations: (
    id: string,
    lang: string,
    content: string
  ) => void;
  clearMessages: () => void;
  resetChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isTyping: false,
  currentView: "welcome",
  activeCategory: "all",
  modalOpen: false,
  activeChatId: null,
  chatTitle: "Baytul' Ulum AI",
  conversationHistory: [],

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

  updateLastMessage: (id, content) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, content } : m
      ),
    })),

  setMessages: (msgs) => set({ messages: msgs }),

  setIsTyping: (v) => set({ isTyping: v }),
  setCurrentView: (v) => set({ currentView: v }),
  setActiveCategory: (c) => set({ activeCategory: c }),
  setModalOpen: (v) => set({ modalOpen: v }),
  setActiveChatId: (id) => set({ activeChatId: id }),
  setChatTitle: (t) => set({ chatTitle: t }),
  setConversationHistory: (h) => set({ conversationHistory: h }),

  updateMessageTranslations: (id, lang, content) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id
          ? { ...m, translations: { ...m.translations, [lang]: content } }
          : m
      ),
    })),

  clearMessages: () => set({ messages: [], conversationHistory: [] }),

  resetChat: () =>
    set({
      messages: [],
      conversationHistory: [],
      currentView: "welcome",
      chatTitle: "Baytul' Ulum AI",
      activeChatId: null,
    }),
}));
