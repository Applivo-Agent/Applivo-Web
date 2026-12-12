"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chatApi, ConversationSummary } from "@/lib/api";
import { toast } from "sonner";

export interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
  isError?: boolean;
  actionsTaken?: string[];
}

export interface ChatCredits {
  allowed: boolean;
  is_unlimited: boolean;
  remaining: number;
  limit: number;
  reason?: string;
}

export interface ContextJob {
  id: string;
  title: string;
  company: string;
}

interface LumiContextType {
  // Panel state (floating window on dashboard, jobs, etc.)
  isOpen: boolean;
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
  isMinimized: boolean;
  setIsMinimized: React.Dispatch<React.SetStateAction<boolean>>;
  minimizePanel: () => void;
  restorePanel: () => void;

  // History popover / modal state
  historyOpen: boolean;
  setHistoryOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleHistory: () => void;

  // Conversations & History
  conversations: ConversationSummary[];
  conversationsLoading: boolean;
  currentConversationId: string | null;
  selectConversation: (id: string | null) => Promise<void>;
  renameConversation: (id: string, newTitle: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  newChat: () => Promise<void>;

  // Search & Filter
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Active Chat
  messages: Message[];
  messagesLoading: boolean;
  input: string;
  setInput: (text: string) => void;
  isTyping: boolean;
  sendMessage: (text?: string) => Promise<void>;
  regenerateLastMessage: () => Promise<void>;

  // Context & Persona
  persona: string;
  setPersona: (p: string) => void;
  contextJob: ContextJob | null;
  setContextJob: (job: ContextJob | null) => void;

  // Quotas & Credits
  credits: ChatCredits | null;
  creditsLoading: boolean;
  error: string | null;

  // Backward compatibility
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
}

const LumiContext = createContext<LumiContextType | null>(null);

export function useLumi() {
  const ctx = useContext(LumiContext);
  if (!ctx) {
    throw new Error("useLumi must be used within a LumiProvider");
  }
  return ctx;
}

export function LumiProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [persona, setPersona] = useState("general");
  const [contextJob, setContextJob] = useState<ContextJob | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const openPanel = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
  }, []);
  const closePanel = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
  }, []);
  const togglePanel = useCallback(() => {
    setIsOpen((prev) => !prev);
    setIsMinimized(false);
  }, []);
  const minimizePanel = useCallback(() => setIsMinimized(true), []);
  const restorePanel = useCallback(() => setIsMinimized(false), []);
  const toggleHistory = useCallback(() => setHistoryOpen((prev) => !prev), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), []);

  // Credits query
  const { data: credits, isLoading: creditsLoading } = useQuery<ChatCredits>({
    queryKey: ["chat-credits"],
    queryFn: () => chatApi.credits().then((r) => r.data),
    staleTime: 1000 * 30,
  });

  // Conversations list query
  const {
    data: conversationsData,
    isLoading: conversationsLoading,
  } = useQuery<ConversationSummary[]>({
    queryKey: ["chat-conversations"],
    queryFn: () => chatApi.conversations(50).then((r) => r.data),
    staleTime: 1000 * 20,
  });

  const conversations = Array.isArray(conversationsData) ? conversationsData : [];

  // Load messages whenever currentConversationId changes
  useEffect(() => {
    let active = true;

    if (!currentConversationId) {
      setMessages([]);
      return;
    }

    setMessagesLoading(true);
    chatApi
      .history(50, currentConversationId)
      .then((res) => {
        if (!active) return;
        const history = res.data;
        if (Array.isArray(history)) {
          const loaded: Message[] = history
            .slice()
            .reverse()
            .map((m: { id?: string; role: string; content: string; created_at?: string }) => ({
              id: m.id,
              role: m.role as "user" | "assistant",
              content: m.content,
              timestamp: m.created_at ? new Date(m.created_at) : new Date(),
            }));
          setMessages(loaded);
        } else {
          setMessages([]);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load chat history:", err);
        setMessages([]);
      })
      .finally(() => {
        if (active) setMessagesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentConversationId]);

  // Send message mutation
  const chatMut = useMutation({
    mutationFn: async (payload: {
      message: string;
      persona: string;
      conversationId: string | null;
      jobId?: string;
    }) => {
      const res = await chatApi.send({
        message: payload.message,
        persona: payload.persona,
        conversation_id: payload.conversationId || undefined,
        // No id means "New chat": never let the server fold this into the latest conversation.
        new_conversation: !payload.conversationId,
        job_id: payload.jobId,
      });
      return res.data;
    },
    onMutate: (payload) => {
      setError(null);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: payload.message, timestamp: new Date() },
        { role: "assistant", content: "...", timestamp: new Date() },
      ]);
      setIsTyping(true);
      setInput("");
    },
    onSuccess: (data) => {
      setIsTyping(false);
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
          actionsTaken: data.actions_taken,
        };
        return next;
      });

      // Update current conversation ID if returned and not set
      if (data.conversation_id && data.conversation_id !== currentConversationId) {
        setCurrentConversationId(data.conversation_id);
      }

      queryClient.invalidateQueries({ queryKey: ["chat-credits"] });
      queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
    },
    onError: (err: unknown) => {
      setIsTyping(false);
      const errMsg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Sorry, I encountered an issue processing that request. Please try again.";
      setError(errMsg);
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: errMsg,
          timestamp: new Date(),
          isError: true,
        };
        return next;
      });
    },
  });

  const sendMessage = useCallback(
    async (text?: string) => {
      const messageToSend = (text ?? input).trim();
      if (!messageToSend || chatMut.isPending) return;

      chatMut.mutate({
        message: messageToSend,
        persona,
        conversationId: currentConversationId,
        jobId: contextJob?.id,
      });
    },
    [input, chatMut, persona, currentConversationId, contextJob]
  );

  const regenerateLastMessage = useCallback(async () => {
    if (chatMut.isPending || messages.length < 2) return;

    let lastUserMessage: string | null = null;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserMessage = messages[i].content;
        break;
      }
    }

    if (!lastUserMessage) return;

    if (messages[messages.length - 1].role === "assistant") {
      setMessages((prev) => prev.slice(0, -1));
    }

    chatMut.mutate({
      message: lastUserMessage,
      persona,
      conversationId: currentConversationId,
      jobId: contextJob?.id,
    });
  }, [chatMut, messages, persona, currentConversationId, contextJob]);

  const selectConversation = useCallback(
    async (id: string | null) => {
      if (id === currentConversationId) return;
      setCurrentConversationId(id);
      setInput("");
      setError(null);
    },
    [currentConversationId]
  );

  const newChat = useCallback(async () => {
    setCurrentConversationId(null);
    setMessages([]);
    setInput("");
    setError(null);
  }, []);

  const renameConversation = useCallback(
    async (id: string, newTitle: string) => {
      try {
        await chatApi.renameConversation(id, newTitle);
        queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
        toast.success("Conversation renamed");
      } catch (err: unknown) {
        const errMsg =
          (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
          "Failed to rename conversation";
        toast.error(errMsg);
      }
    },
    [queryClient]
  );

  const deleteConversation = useCallback(
    async (id: string) => {
      try {
        await chatApi.deleteConversation(id);
        queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
        toast.success("Conversation deleted");

        if (currentConversationId === id) {
          setCurrentConversationId(null);
          setMessages([]);
        }
      } catch (err: unknown) {
        const errMsg =
          (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
          "Failed to delete conversation";
        toast.error(errMsg);
      }
    },
    [currentConversationId, queryClient]
  );

  return (
    <LumiContext.Provider
      value={{
        isOpen,
        openPanel,
        closePanel,
        togglePanel,
        isMinimized,
        setIsMinimized,
        minimizePanel,
        restorePanel,
        historyOpen,
        setHistoryOpen,
        toggleHistory,
        conversations,
        conversationsLoading,
        currentConversationId,
        selectConversation,
        renameConversation,
        deleteConversation,
        newChat,
        searchQuery,
        setSearchQuery,
        messages,
        messagesLoading,
        input,
        setInput,
        isTyping,
        sendMessage,
        regenerateLastMessage,
        persona,
        setPersona,
        contextJob,
        setContextJob,
        credits: credits ?? null,
        creditsLoading,
        error,
        sidebarOpen,
        setSidebarOpen,
        toggleSidebar,
      }}
    >
      {children}
    </LumiContext.Provider>
  );
}
