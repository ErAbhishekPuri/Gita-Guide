import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface GitaMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  gitaData?: {
    chapter: number;
    verse: number;
    shloka: string;
    translation: string;
    insight: string;
    actions: string[];
    title: string;
  };
}

export interface Conversation {
  id: string;
  title: string;
  messages: GitaMessage[];
  createdAt: number;
  updatedAt: number;
}

interface ChatContextValue {
  conversations: Conversation[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  createConversation: () => string;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: GitaMessage) => void;
  updateLastMessage: (conversationId: string, message: GitaMessage) => void;
  getConversation: (id: string) => Conversation | undefined;
  isLoaded: boolean;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const STORAGE_KEY = "gita_sahayak_conversations";

let msgCounter = 0;
export function generateId(): string {
  msgCounter++;
  return `id-${Date.now()}-${msgCounter}-${Math.random().toString(36).substr(2, 9)}`;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Conversation[];
          setConversations(parsed);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, []);

  const persist = useCallback((convs: Conversation[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(convs)).catch(() => {});
  }, []);

  const createConversation = useCallback(() => {
    const id = generateId();
    const conv: Conversation = {
      id,
      title: "New Conversation",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations((prev) => {
      const updated = [conv, ...prev];
      persist(updated);
      return updated;
    });
    return id;
  }, [persist]);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const updated = prev.filter((c) => c.id !== id);
        persist(updated);
        return updated;
      });
      setActiveConversationId((curr) => (curr === id ? null : curr));
    },
    [persist]
  );

  const addMessage = useCallback(
    (conversationId: string, message: GitaMessage) => {
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const messages = [...c.messages, message];
          const title =
            c.messages.length === 0 && message.role === "user"
              ? message.content.slice(0, 40) + (message.content.length > 40 ? "…" : "")
              : c.title;
          return { ...c, messages, title, updatedAt: Date.now() };
        });
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const updateLastMessage = useCallback(
    (conversationId: string, message: GitaMessage) => {
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const messages = [...c.messages];
          messages[messages.length - 1] = message;
          return { ...c, messages, updatedAt: Date.now() };
        });
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const getConversation = useCallback(
    (id: string) => conversations.find((c) => c.id === id),
    [conversations]
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        setActiveConversationId,
        createConversation,
        deleteConversation,
        addMessage,
        updateLastMessage,
        getConversation,
        isLoaded,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext must be used within ChatProvider");
  return ctx;
}
