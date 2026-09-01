"use client";

import { useState, useCallback } from "react";
import Sidebar from "@/components/sidebar";
import Topbar from "@/components/topbar";
import CategoryBar from "@/components/category-bar";
import TranslationBar from "@/components/translation-bar";
import WelcomeScreen from "@/components/welcome-screen";
import ChatView from "@/components/chat-view";
import InputArea from "@/components/input-area";
import QuranMp3View from "@/components/quran-mp3-view";
import IslamicLibraryView from "@/components/islamic-library-view";
import QuickPanel from "@/components/quick-panel";
import NotesView from "@/components/notes-view";
import RemindersModal from "@/components/reminders-modal";
import SearchModal from "@/components/search-modal";
import SettingsModal from "@/components/settings-modal";

import { useChatStore, ChatMessage } from "@/hooks/use-chat";
import { useChatStream } from "@/hooks/use-chat-stream";
import usePrayerTimes from "@/hooks/use-prayer-times";
import { useNotificationScheduler } from "@/hooks/use-reminders";
import {
  useCreateChatMutation,
  useSaveMessageMutation,
} from "@/hooks/use-firestore-query";
import { toast } from "sonner";

export default function Home() {
  const {
    currentView,
    setCurrentView,
    activeCategory,
    activeChatId,
    setActiveChatId,
    setChatTitle,
    messages,
    addMessage,
    updateLastMessage,
    isTyping,
    setIsTyping,
  } = useChatStore();

  const [showTranslationBar, setShowTranslationBar] = useState(false);
  const [showRemindersModal, setShowRemindersModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const { timings } = usePrayerTimes();
  useNotificationScheduler(timings);

  const { send } = useChatStream();
  const createChatMutation = useCreateChatMutation();
  const saveMessageMutation = useSaveMessageMutation();

  const handleSendMessage = useCallback(
    async (text: string, title?: string) => {
      if (!text.trim() || isTyping) return;

      const userMsgId = `user_${Date.now()}`;
      const assistantMsgId = `assistant_${Date.now() + 1}`;

      const userMessage: ChatMessage = {
        id: userMsgId,
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      let chatId = activeChatId;

      // If starting fresh or on welcome view, create a chat session
      if (!chatId || currentView !== "chat") {
        const sessionTitle = title || text.slice(0, 36) + (text.length > 36 ? "..." : "");
        try {
          chatId = await createChatMutation.mutateAsync({
            title: sessionTitle,
            category: activeCategory,
          });
          setActiveChatId(chatId);
          setChatTitle(sessionTitle);
        } catch {
          chatId = `local_${Date.now()}`;
          setActiveChatId(chatId);
          setChatTitle(sessionTitle);
        }
      }

      setCurrentView("chat");
      addMessage(userMessage);

      // Save user message to storage
      if (chatId) {
        saveMessageMutation.mutate({
          chatId,
          role: "user",
          content: text,
        });
      }

      // Add empty assistant placeholder
      addMessage({
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      });

      setIsTyping(true);

      const conversationPayload = [
        ...messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
        { role: "user" as const, content: text },
      ];

      await send({
        messages: conversationPayload,
        options: {
          onChunk: (chunk) => {
            updateLastMessage(assistantMsgId, chunk);
          },
          onComplete: (fullText) => {
            setIsTyping(false);
            updateLastMessage(assistantMsgId, fullText);
            if (chatId) {
              saveMessageMutation.mutate({
                chatId,
                role: "assistant",
                content: fullText,
              });
            }
          },
          onError: (error) => {
            setIsTyping(false);
            const errFallback = `*Could not complete response: ${error.message}*\n\nPlease verify your AI connection in Settings or try again.`;
            updateLastMessage(assistantMsgId, errFallback);
            toast.error(error.message || "Failed to generate response");
          },
        },
      });
    },
    [
      activeCategory,
      activeChatId,
      addMessage,
      createChatMutation,
      currentView,
      isTyping,
      messages,
      saveMessageMutation,
      send,
      setActiveChatId,
      setChatTitle,
      setCurrentView,
      setIsTyping,
      updateLastMessage,
    ]
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#fdfaf4]">
      {/* Left Sidebar */}
      <Sidebar
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenReminders={() => setShowRemindersModal(true)}
      />

      {/* Main App Container */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Navbar */}
        <Topbar
          onOpenSearch={() => setShowSearchModal(true)}
          showTranslationBar={showTranslationBar}
          setShowTranslationBar={setShowTranslationBar}
        />

        {/* Translation Banner (Expandable) */}
        {showTranslationBar && (
          <TranslationBar onClose={() => setShowTranslationBar(false)} />
        )}

        {/* Category Filter Bar (Visible in Chat and Welcome Views) */}
        {(currentView === "welcome" || currentView === "chat") && <CategoryBar />}

        {/* Primary View Router */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {currentView === "welcome" && (
            <WelcomeScreen
              onSelectPrompt={handleSendMessage}
              onOpenTopicModal={() => setShowSearchModal(true)}
            />
          )}

          {currentView === "chat" && (
            <ChatView messages={messages} isTyping={isTyping} />
          )}

          {currentView === "quran" && <QuranMp3View />}

          {currentView === "library" && <IslamicLibraryView />}

          {currentView === "adhkar" && <QuickPanel />}

          {currentView === "notes" && <NotesView />}
        </div>

        {/* Input Bar (Rendered on Welcome and Chat Views) */}
        {(currentView === "welcome" || currentView === "chat") && (
          <InputArea onSendMessage={handleSendMessage} disabled={isTyping} />
        )}
      </main>

      {/* Global Modals */}
      <RemindersModal
        isOpen={showRemindersModal}
        onClose={() => setShowRemindersModal(false)}
        prayerTimings={timings}
      />

      <SearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onSelectPrompt={handleSendMessage}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </div>
  );
}
