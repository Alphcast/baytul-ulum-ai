"use client";

import { useState, useCallback, useRef } from "react";
import Sidebar from "@/components/sidebar";
import TopBar from "@/components/topbar";
import CategoryBar from "@/components/category-bar";
import WelcomeScreen from "@/components/welcome-screen";
import ChatView from "@/components/chat-view";
import InputArea from "@/components/input-area";
import QuickPanel from "@/components/quick-panel";
import TopicModal from "@/components/topic-modal";
import SearchModal from "@/components/search-modal";
import SettingsModal from "@/components/settings-modal";
import NotesView from "@/components/notes-view";
import QuranMp3View from "@/components/quran-mp3-view";
import IslamicLibraryView from "@/components/islamic-library-view";
import RemindersModal from "@/components/reminders-modal";
import { useChatStore } from "@/hooks/use-chat";
import { useChatStream } from "@/hooks/use-chat-stream";
import {
  useChatsQuery,
  useCreateChatMutation,
  useSaveMessageMutation,
  useDeleteChatMutation,
  useUploadFileMutation,
} from "@/hooks/use-firestore-query";
import { useNotificationScheduler } from "@/hooks/use-reminders";
import usePrayerTimes from "@/hooks/use-prayer-times";
import { toast } from "sonner";

function TimingsBridge({ onTimings }: { onTimings: (t: Record<string, string>) => void }) {
  const { timings } = usePrayerTimes();
  const prev = useRef(timings);
  if (timings && timings !== prev.current) {
    prev.current = timings;
    onTimings(timings as unknown as Record<string, string>);
  }
  return null;
}

export default function Home() {
  const {
    isTyping,
    currentView,
    activeCategory,
    modalOpen,
    chatTitle,
    conversationHistory,
    activeChatId,
    addMessage,
    updateLastMessage,
    setIsTyping,
    setCurrentView,
    setActiveCategory,
    setModalOpen,
    setActiveChatId,
    setChatTitle,
    setConversationHistory,
    resetChat,
  } = useChatStore();

  const { send: sendStream } = useChatStream();
  const { data: chatsData } = useChatsQuery();
  const createChatMutation = useCreateChatMutation();
  const saveMessageMutation = useSaveMessageMutation();
  const deleteChatMutation = useDeleteChatMutation();
  const uploadFileMutation = useUploadFileMutation();

  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [prayerTimings, setPrayerTimings] = useState<Record<string, string> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);

  useNotificationScheduler(prayerTimings);

  const chatHistory =
    chatsData?.map((c) => ({
      title: c.title,
      time: (() => {
        try {
          return new Date(c.updatedAt).toLocaleDateString();
        } catch {
          return "recently";
        }
      })(),
      id: c.id,
      active: c.id === activeChatId,
    })) || [];

  const sendMessage = useCallback(
    async (text: string) => {
      if (sendingRef.current || isTyping || !text.trim()) {
        console.log("[sendMessage] BLOCKED — sending:", sendingRef.current, "isTyping:", isTyping, "text empty:", !text.trim());
        return;
      }
      sendingRef.current = true;

      console.log("[sendMessage] ═══════════════════════════════════════");
      console.log("[sendMessage] User message:", text.slice(0, 100));

      setCurrentView("chat");
      setIsTyping(true);

      const userMsg = {
        id: `user-${Date.now()}`,
        role: "user" as const,
        content: text,
      };
      addMessage(userMsg);

      const newHistory = [
        ...conversationHistory,
        { role: "user" as const, content: text },
      ];
      setConversationHistory(newHistory);
      console.log("[sendMessage] History length:", newHistory.length);

      let chatId = activeChatId;
      if (!chatId) {
        console.log("[sendMessage] Creating new Firestore chat...");
        try {
          chatId = await createChatMutation.mutateAsync({
            title: text.slice(0, 60) + (text.length > 60 ? "..." : ""),
            category: activeCategory !== "all" ? activeCategory : undefined,
          });
          setActiveChatId(chatId);
          setChatTitle(text.slice(0, 60) + (text.length > 60 ? "..." : ""));
          console.log("[sendMessage] Chat created:", chatId);
        } catch (err) {
          console.warn("[sendMessage] Firestore chat creation failed:", err);
        }
      }

      if (chatId) {
        saveMessageMutation.mutate({
          chatId,
          role: "user",
          content: text,
        });
      }

      const aiMsgId = `ai-${Date.now()}`;
      addMessage({ id: aiMsgId, role: "assistant", content: "" });
      console.log("[sendMessage] AI placeholder added:", aiMsgId);

      const errorText =
        "شَبَحَ خَطَأٌ فِي الشَّبَكَةِ. يُرْجَى التَّأَكُّدُ مِنَ الْاتِّصَالِ وَالْمُحَاوَلَةَ مَرَّةً أُخْرَى. بَارَكَ اللَّهُ فِيكَ.";
      let errorHandled = false;

      try {
        console.log("[sendMessage] Calling sendStream...");
        await sendStream({
          messages: newHistory,
          options: {
            onChunk: (partialText) => {
              updateLastMessage(aiMsgId, partialText);
            },
            onComplete: (fullText) => {
              const finalContent = fullText ||
                "جَزَاكَ اللَّهُ خَيْرًا لِسُؤَالِكَ. يُرْجَى أَنْ تُعِيدَ الْمَحَاوَلَةَ.";
              console.log("[sendMessage] Stream ONCOMPLETE. Length:", finalContent.length);
              updateLastMessage(aiMsgId, finalContent);
              const finalHistory = [
                ...newHistory,
                { role: "assistant" as const, content: finalContent },
              ];
              setConversationHistory(finalHistory);
              if (chatId) {
                saveMessageMutation.mutate({
                  chatId,
                  role: "assistant",
                  content: finalContent,
                });
              }
            },
            onError: (err) => {
              console.error("[sendMessage] ══ STREAM ERROR ══:", err.message);
              errorHandled = true;
              updateLastMessage(aiMsgId, errorText);
              toast.error(err?.message || "AI response failed. Please try again.");
            },
          },
        });
        console.log("[sendMessage] sendStream returned successfully");
      } catch (err) {
        console.error("[sendMessage] sendStream EXCEPTION:", err);
        if (!errorHandled) {
          updateLastMessage(aiMsgId, errorText);
          const msg = err instanceof Error ? err.message : "AI request failed";
          toast.error(msg);
        }
      } finally {
        console.log("[sendMessage] Setting isTyping=false");
        sendingRef.current = false;
        setIsTyping(false);
      }
    },
    [
      isTyping,
      conversationHistory,
      activeChatId,
      activeCategory,
      addMessage,
      updateLastMessage,
      setIsTyping,
      setCurrentView,
      setConversationHistory,
      setActiveChatId,
      setChatTitle,
      sendStream,
      createChatMutation,
      saveMessageMutation,
    ]
  );

  const showWelcome = useCallback(() => {
    resetChat();
  }, [resetChat]);

  const startTopicChat = useCallback(
    (topic: string) => {
      setModalOpen(false);
      sendMessage(`I want to learn about "${topic}". Please give me a structured introduction.`);
    },
    [setModalOpen, sendMessage]
  );

  const startLibraryChat = useCallback(
    (topic: string) => {
      const titles: Record<string, string> = {
        quran: "Qur'an & Tafsir",
        hadith: "Hadith Collection",
        fiqh: "Fiqh & Rulings",
        history: "Islamic History",
      };
      if (titles[topic]) {
        sendMessage(`I'd like to learn about ${titles[topic]}. Please give me an overview.`);
      }
    },
    [sendMessage]
  );

  const openQuranMp3 = useCallback(() => {
    setCurrentView("quran-mp3");
  }, [setCurrentView]);

  const openMyNotes = useCallback(() => {
    setCurrentView("notes");
  }, [setCurrentView]);

  const openLibrary = useCallback(() => {
    setCurrentView("library");
  }, [setCurrentView]);

  const openAskScholar = useCallback(() => {
    sendMessage("I would like to consult with a scholar. Please provide guidance on Islamic matters based on authentic sources.");
  }, [sendMessage]);

  const handleShareChat = useCallback(() => {
    if (activeChatId) {
      const url = `${window.location.origin}?chat=${activeChatId}`;
      navigator.clipboard.writeText(url).then(() => {
        toast.success("Chat link copied to clipboard!");
      });
    } else {
      toast.info("No active chat to share.");
    }
  }, [activeChatId]);

  const handleSearch = useCallback(
    (query: string) => {
      if (!query.trim()) return;
      sendMessage(`Search for: ${query}`);
      setSearchOpen(false);
    },
    [sendMessage]
  );

  const handleAttachFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelected = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      let chatId = activeChatId;
      if (!chatId) {
        try {
          chatId = await createChatMutation.mutateAsync({
            title: `File: ${file.name}`,
            category: activeCategory !== "all" ? activeCategory : undefined,
          });
          setActiveChatId(chatId);
          setChatTitle(`File: ${file.name}`);
        } catch {
          toast.error("Failed to create chat for file upload.");
          return;
        }
      }

      toast.info("Uploading file...");
      try {
        const url = await uploadFileMutation.mutateAsync({ chatId, file });
        toast.success("File uploaded successfully!");
        sendMessage(`I uploaded a file (${file.name}). Please analyze it: ${url}`);
      } catch {
        toast.error("File upload failed.");
      }

      e.target.value = "";
    },
    [activeChatId, activeCategory, uploadFileMutation, createChatMutation, setActiveChatId, setChatTitle, sendMessage]
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="*/*"
        onChange={handleFileSelected}
      />

      <Sidebar
        currentView={currentView}
        onShowWelcome={showWelcome}
        onStartChat={startLibraryChat}
        onOpenModal={() => setModalOpen(true)}
        chatHistory={chatHistory}
        onSelectChat={(id) => {
          const chat = chatsData?.find((c) => c.id === id);
          if (chat) {
            setChatTitle(chat.title);
            setActiveChatId(id);
            setCurrentView("chat");
          }
        }}
        onDeleteChat={(chatId) => {
          deleteChatMutation.mutate(chatId);
          if (chatId === activeChatId) resetChat();
        }}
        onMyNotes={openMyNotes}
        onAskScholar={openAskScholar}
        onQuranMp3={openQuranMp3}
        onLibrary={openLibrary}
        onOpenReminders={() => setRemindersOpen(true)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          title={chatTitle}
          onSearch={() => setSearchOpen(true)}
          onShare={handleShareChat}
          onSettings={() => setSettingsOpen(true)}
        />

        <div className="flex-1 overflow-hidden flex flex-col">
          {currentView !== "quran-mp3" && currentView !== "library" && (
            <CategoryBar active={activeCategory} onSelect={setActiveCategory} />
          )}

          {currentView === "welcome" && (
            <WelcomeScreen onSendSuggestion={sendMessage} />
          )}
          {currentView === "chat" && (
            <div className="flex-1 overflow-hidden flex flex-col relative">
              <ChatView />
            </div>
          )}
          {currentView === "notes" && (
            <NotesView onBack={() => setCurrentView("welcome")} />
          )}
          {currentView === "quran-mp3" && (
            <div className="flex-1 overflow-hidden flex flex-col relative">
              <QuranMp3View />
            </div>
          )}
          {currentView === "library" && (
            <div className="flex-1 overflow-hidden flex flex-col relative">
              <IslamicLibraryView />
            </div>
          )}
        </div>

        {currentView !== "quran-mp3" && currentView !== "library" && (
          <InputArea
            onSendMessage={sendMessage}
            disabled={isTyping}
            onAttachFile={handleAttachFile}
          />
        )}
      </div>

      <QuickPanel onSendSuggestion={sendMessage} />

      <TopicModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={startTopicChat}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSearch={handleSearch}
      />

      <TimingsBridge onTimings={setPrayerTimings} />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <RemindersModal
        open={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        timings={prayerTimings}
      />
    </div>
  );
}
