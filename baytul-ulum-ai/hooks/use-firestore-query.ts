"use client";

import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, isFirebaseConfigured } from "@/lib/firebase";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export interface ChatDoc {
  id: string;
  title: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
}

export interface MessageDoc {
  id: string;
  role: "user" | "assistant";
  content: string;
  translations?: Record<string, string>;
  createdAt: Date;
}

const CHATS_COLLECTION = "chats";
const MESSAGES_SUBCOLLECTION = "messages";

export function timeAgo(date: Date): string {
  try {
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return "just now";
  }
}

async function fetchChats(): Promise<ChatDoc[]> {
  if (!isFirebaseConfigured) return [];
  const q = query(
    collection(db, CHATS_COLLECTION),
    orderBy("updatedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const dData = d.data();
    return {
      id: d.id,
      title: dData.title || "Untitled",
      category: dData.category,
      createdAt: dData.createdAt?.toDate() || new Date(),
      updatedAt: dData.updatedAt?.toDate() || new Date(),
      messageCount: dData.messageCount || 0,
    };
  });
}

async function fetchMessages(chatId: string): Promise<MessageDoc[]> {
  if (!isFirebaseConfigured) return [];
  const q = query(
    collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION),
    orderBy("createdAt", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const dData = d.data();
    return {
      id: d.id,
      role: dData.role,
      content: dData.content,
      translations: dData.translations || {},
      createdAt: dData.createdAt?.toDate() || new Date(),
    };
  });
}

export function useChatsQuery() {
  const queryClient = useQueryClient();

  const result = useQuery<ChatDoc[]>({
    queryKey: [CHATS_COLLECTION],
    queryFn: fetchChats,
    enabled: isFirebaseConfigured,
    placeholderData: (prev) => prev,
  });

  return {
    data: result.data,
    isLoading: result.isLoading,
    refetch: useCallback(() => {
      queryClient.invalidateQueries({ queryKey: [CHATS_COLLECTION] });
    }, [queryClient]),
  };
}

export function useChatMessagesQuery(chatId: string | null) {
  const result = useQuery<MessageDoc[]>({
    queryKey: [CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION],
    queryFn: () => fetchMessages(chatId!),
    enabled: !!chatId && isFirebaseConfigured,
  });

  return {
    data: result.data,
    isLoading: result.isLoading,
    refetch: result.refetch,
  };
}

export function useCreateChatMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      title,
      category,
    }: {
      title: string;
      category?: string;
    }) => {
      if (!isFirebaseConfigured) return `local-${Date.now()}`;
      const docRef = await addDoc(collection(db, CHATS_COLLECTION), {
        title,
        category: category || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        messageCount: 0,
      });
      return docRef.id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CHATS_COLLECTION] });
    },
  });

  return {
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}

export function useSaveMessageMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      chatId,
      role,
      content,
      translations,
    }: {
      chatId: string;
      role: "user" | "assistant";
      content: string;
      translations?: Record<string, string>;
    }) => {
      if (!isFirebaseConfigured) return;
      await addDoc(
        collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION),
        {
          role,
          content,
          translations: translations || {},
          createdAt: serverTimestamp(),
        }
      );
      await updateDoc(doc(db, CHATS_COLLECTION, chatId), {
        updatedAt: serverTimestamp(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CHATS_COLLECTION] });
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}

export function useDeleteChatMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (chatId: string) => {
      if (!isFirebaseConfigured) return;
      await deleteDoc(doc(db, CHATS_COLLECTION, chatId));
    },
    onSuccess: () => {
      toast.success("Chat deleted");
      queryClient.invalidateQueries({ queryKey: [CHATS_COLLECTION] });
    },
    onError: () => {
      toast.error("Failed to delete chat");
    },
  });

  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
  };
}

export function useUploadFileMutation() {
  const mutation = useMutation({
    mutationFn: async ({ chatId, file }: { chatId: string; file: File }) => {
      if (!isFirebaseConfigured) {
        throw new Error("Firebase not configured");
      }
      const storageRef = ref(
        storage,
        `chats/${chatId}/${Date.now()}-${file.name}`
      );
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      return url;
    },
    onError: () => {
      toast.error("File upload failed");
    },
  });

  return {
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
  };
}
