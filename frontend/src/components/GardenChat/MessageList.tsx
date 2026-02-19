import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../../types';
import MessageBubble from './MessageBubble';

interface MessageListProps {
  messages: ChatMessage[];
}

function WelcomeScreen() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="text-6xl mb-4">🌿</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Hi, I'm Sprout!</h2>
      <p className="text-gray-500 text-sm mb-6 leading-relaxed max-w-xs">
        Your friendly gardening companion. Ask me anything about your plants, crops, soil, pests, or growing techniques!
      </p>
      <div className="space-y-2 w-full max-w-xs text-left">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Try asking...
        </p>
        {[
          '🍅 Why are my tomato leaves turning yellow?',
          '🐛 How do I get rid of aphids naturally?',
          '🌱 When should I plant peppers in Zone 6?',
          '💧 How often should I water my herb garden?',
        ].map((prompt) => (
          <div
            key={prompt}
            className="bg-white rounded-xl px-3 py-2.5 text-sm text-gray-600 border border-gray-100 shadow-sm"
          >
            {prompt}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MessageList({ messages }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return <WelcomeScreen />;
  }

  return (
    <div className="px-4 py-4 space-y-1">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
