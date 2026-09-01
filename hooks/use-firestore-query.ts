import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isFirebaseConfigured, db } from "@/lib/firebase";
import {
  collection,
  query,
  orderBy,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

export interface ChatSession {
  id: string;
  title: string;
  category?: string;
  createdAt: number;
  updatedAt: number;
}

export interface StoredMessage {
  id: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

const LOCAL_STORAGE_KEY_CHATS = "baytul_ulum_chats";
const LOCAL_STORAGE_KEY_MESSAGES = "baytul_ulum_messages";
const LOCAL_STORAGE_KEY_NOTES = "baytul_ulum_notes";

function getLocalChats(): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_CHATS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalChats(chats: ChatSession[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_CHATS, JSON.stringify(chats));
  } catch {
    // ignore
  }
}

function getLocalMessages(chatId: string): StoredMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY_MESSAGES}_${chatId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalMessage(msg: StoredMessage) {
  if (typeof window === "undefined") return;
  try {
    const current = getLocalMessages(msg.chatId);
    localStorage.setItem(
      `${LOCAL_STORAGE_KEY_MESSAGES}_${msg.chatId}`,
      JSON.stringify([...current, msg])
    );
  } catch {
    // ignore
  }
}

export function useChatsQuery() {
  return useQuery<ChatSession[]>({
    queryKey: ["chats"],
    queryFn: async () => {
      if (isFirebaseConfigured && db) {
        try {
          const chatsRef = collection(db, "chats");
          const q = query(chatsRef, orderBy("updatedAt", "desc"));
          const snapshot = await getDocs(q);
          return snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            title: docSnap.data().title || "Untitled Conversation",
            category: docSnap.data().category,
            createdAt: docSnap.data().createdAt?.toMillis?.() || Date.now(),
            updatedAt: docSnap.data().updatedAt?.toMillis?.() || Date.now(),
          }));
        } catch (err) {
          console.warn("Firestore query failed, using local storage:", err);
          return getLocalChats();
        }
      }
      return getLocalChats();
    },
  });
}

export function useCreateChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, category }: { title: string; category?: string }) => {
      const newId = `chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const now = Date.now();
      const newChat: ChatSession = {
        id: newId,
        title,
        category,
        createdAt: now,
        updatedAt: now,
      };

      if (isFirebaseConfigured && db) {
        try {
          const docRef = await addDoc(collection(db, "chats"), {
            title,
            category,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          return docRef.id;
        } catch (err) {
          console.warn("Firestore addDoc failed, using local:", err);
        }
      }

      const currentChats = getLocalChats();
      saveLocalChats([newChat, ...currentChats]);
      return newId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}

export function useSaveMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      chatId,
      role,
      content,
    }: {
      chatId: string;
      role: "user" | "assistant";
      content: string;
    }) => {
      const msg: StoredMessage = {
        id: `msg_${Date.now()}`,
        chatId,
        role,
        content,
        createdAt: Date.now(),
      };

      if (isFirebaseConfigured && db) {
        try {
          await addDoc(collection(db, "chats", chatId, "messages"), {
            role,
            content,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn("Firestore saveMessage failed:", err);
        }
      }

      saveLocalMessage(msg);
      return msg;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["messages", variables.chatId] });
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}

export function useDeleteChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (chatId: string) => {
      if (isFirebaseConfigured && db) {
        try {
          await deleteDoc(doc(db, "chats", chatId));
        } catch (err) {
          console.warn("Firestore delete failed:", err);
        }
      }
      const updated = getLocalChats().filter((c) => c.id !== chatId);
      saveLocalChats(updated);
      try {
        localStorage.removeItem(`${LOCAL_STORAGE_KEY_MESSAGES}_${chatId}`);
      } catch {
        // ignore
      }
      return chatId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}

export function useUploadFileMutation() {
  return useMutation({
    mutationFn: async (file: File) => {
      return {
        name: file.name,
        size: file.size,
        type: file.type,
      };
    },
  });
}

// Notes query & mutation hooks
export interface IslamicNote {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export function getLocalNotes(): IslamicNote[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_NOTES);
    return raw ? JSON.parse(raw) : [
      {
        id: "note-sample-1",
        title: "Key Hadith on Seeking Knowledge",
        content: "«طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ»\n(Sunan Ibn Majah 224)\n\nSeeking sacred and beneficial knowledge is an obligation upon every Muslim. Intention (Niyyah) must be purely for the pleasure of Allah.",
        category: "Hadith",
        tags: ["Knowledge", "Niyyah", "Ibn Majah"],
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now() - 86400000,
      }
    ];
  } catch {
    return [];
  }
}

export function saveLocalNotes(notes: IslamicNote[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_NOTES, JSON.stringify(notes));
  } catch {
    // ignore
  }
}
