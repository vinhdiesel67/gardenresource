import { useState, useCallback } from 'react';
import type { ChatMessage, PendingImage } from '../types';

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);

  const addPendingImage = useCallback((image: PendingImage) => {
    setPendingImages((prev) => [...prev, image]);
  }, []);

  const removePendingImage = useCallback((index: number) => {
    setPendingImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearPendingImages = useCallback(() => {
    setPendingImages([]);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() && pendingImages.length === 0) return;
      if (isStreaming) return;

      const userMessage: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: text,
        images: pendingImages.map((img) => img.dataUrl),
      };

      const assistantMessageId = generateId();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      const currentImages = [...pendingImages];
      clearPendingImages();
      setIsStreaming(true);

      try {
        // Build history (exclude the empty assistant message we just added)
        const history = [...messages, userMessage].map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: history,
            images: currentImages.map((img) => ({
              base64: img.base64,
              mimeType: img.mimeType,
            })),
          }),
        });

        if (!response.ok || !response.body) {
          throw new Error('Chat request failed');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6);
            if (data === '[DONE]') break;

            try {
              const parsed = JSON.parse(data) as { text?: string; error?: string };
              if (parsed.error) throw new Error(parsed.error);
              if (parsed.text) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessageId
                      ? { ...msg, content: msg.content + parsed.text }
                      : msg
                  )
                );
              }
            } catch {
              // Skip malformed SSE lines
            }
          }
        }
      } catch (err) {
        const errorText =
          err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: `Sorry, I encountered an error: ${errorText}`, isStreaming: false }
              : msg
          )
        );
      } finally {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg
          )
        );
        setIsStreaming(false);
      }
    },
    [messages, pendingImages, isStreaming, clearPendingImages]
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    setPendingImages([]);
  }, []);

  return {
    messages,
    isStreaming,
    pendingImages,
    sendMessage,
    addPendingImage,
    removePendingImage,
    clearPendingImages,
    clearChat,
  };
}
