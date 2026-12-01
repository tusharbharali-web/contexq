import { useState, useCallback, useRef } from 'react';
import { Message, ChatService } from '../types/chat';
import { defaultChatService } from '../services/chatService';
import { submitLead } from '../lib/leads/client';
import { FOLLOW_UP_MARK } from '../lib/rag/followUpMark';

function generateConversationId(): string {
  return `cq-session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function getCurrentTimestamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function useChat(chatService: ChatService = defaultChatService) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [showLeadForm, setShowLeadForm] = useState<boolean>(false);
  const [showHandover, setShowHandover] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(1); // 1 initial prompt to attract attention
  const conversationIdRef = useRef<string>(generateConversationId());
  const missesRef = useRef(0);
  // "Book a meeting": after the button is clicked the next message is read as the visitor's email
  const [awaitingMeetingEmail, setAwaitingMeetingEmail] = useState<boolean>(false);

  const openWidget = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
    setUnreadCount(0);
  }, []);

  const closeWidget = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
  }, []);

  const toggleWidget = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnreadCount(0);
        setIsMinimized(false);
      }
      return next;
    });
  }, []);

  const toggleMinimize = useCallback(() => {
    setIsMinimized((prev) => !prev);
  }, []);

  const toggleLeadForm = useCallback((show?: boolean) => {
    setShowLeadForm((prev) => (show !== undefined ? show : !prev));
  }, []);

  const toggleHandover = useCallback((show?: boolean) => {
    setShowHandover((prev) => (show !== undefined ? show : !prev));
  }, []);

  const resetConversation = useCallback(() => {
    setMessages([]);
    setIsLoading(false);
    setShowLeadForm(false);
    setShowHandover(false);
    setAwaitingMeetingEmail(false);
    conversationIdRef.current = generateConversationId();
    missesRef.current = 0;
  }, []);

  const addAssistantMessage = useCallback((content: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sender: 'assistant', content, timestamp: getCurrentTimestamp() }
    ]);
  }, []);

  const startMeetingBooking = useCallback(() => {
    setAwaitingMeetingEmail(true);
    addAssistantMessage(
      "I'd be glad to set up a meeting with our team. What email address should we send the meeting invitation to?"
    );
  }, [addAssistantMessage]);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isLoading) return;

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        sender: 'user',
        content: trimmed,
        timestamp: getCurrentTimestamp()
      };

      setMessages((prev) => [...prev, userMessage]);

      // Meeting booking: this message should be the visitor's email address
      if (awaitingMeetingEmail) {
        if (/^cancel$/i.test(trimmed)) {
          setAwaitingMeetingEmail(false);
          addAssistantMessage('No problem, the meeting request has been cancelled. How else can I help?');
          return;
        }
        const email = trimmed.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0];
        if (!email) {
          addAssistantMessage('That does not look like an email address. Please enter a valid work email, for example name@company.com, or type "cancel" to stop.');
          return;
        }
        setAwaitingMeetingEmail(false);
        setIsLoading(true);
        const result = await submitLead({
          type: 'meeting',
          email,
          conversation: [...messages, userMessage].slice(-12).map((m) => ({ role: m.sender, content: m.content }))
        });
        setIsLoading(false);
        addAssistantMessage(
          result.ok
            ? `Thank you. Our team will email **${email}** shortly with available times for your meeting.${result.reference ? ` Your reference is ${result.reference}.` : ''}`
            : `Sorry, I could not send your meeting request just now. Please try again, or email **inquiry@contexq.com** and our team will arrange a time.`
        );
        return;
      }

      setIsLoading(true);

      try {
        // Recent turns (before this message) so follow-up questions keep their context.
        // the follow-up offered in the last answer is included so a typed "yes" can ask it
        const history = messages.slice(-4).map((m) => ({
          role: m.sender,
          content: m.followUp ? `${m.content}\n\n${FOLLOW_UP_MARK}${m.followUp}` : m.content
        }));
        const shownFollowUps = messages.map((m) => m.followUp).filter((f): f is string => !!f);
        const response = await chatService.sendMessage(trimmed, conversationIdRef.current, history, missesRef.current, shownFollowUps);
        // Count questions in a row the assistant could not really answer; after it offers the team, start again.
        missesRef.current = response.unanswered && !response.offeredTeam ? missesRef.current + 1 : 0;

        const assistantMessage: Message = {
          id: `bot-${Date.now() + 1}`,
          sender: 'assistant',
          content: response.message,
          timestamp: getCurrentTimestamp(),
          sources: response.sources,
          needsHumanHandover: response.needsHumanHandover,
          followUp: response.followUp
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // If closed, increment unread badge
        if (!isOpen) {
          setUnreadCount((prev) => prev + 1);
        }
      } catch (err) {
        console.error('Chat error:', err);
        const errorMessage: Message = {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          content: "We're experiencing difficulty connecting to our assistant. Please try again shortly or contact our team directly.",
          timestamp: getCurrentTimestamp()
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [chatService, isLoading, isOpen, awaitingMeetingEmail, addAssistantMessage, messages]
  );

  return {
    messages,
    isLoading,
    isOpen,
    isMinimized,
    showLeadForm,
    showHandover,
    unreadCount,
    conversationId: conversationIdRef.current,
    openWidget,
    closeWidget,
    toggleWidget,
    toggleMinimize,
    toggleLeadForm,
    toggleHandover,
    resetConversation,
    sendMessage,
    awaitingMeetingEmail,
    startMeetingBooking
  };
}

