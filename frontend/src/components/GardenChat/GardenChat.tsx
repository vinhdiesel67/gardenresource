import { useChat } from '../../hooks/useChat';
import MessageList from './MessageList';
import ChatInput from './ChatInput';

export default function GardenChat() {
  const {
    messages,
    isStreaming,
    pendingImages,
    sendMessage,
    addPendingImage,
    removePendingImage,
    clearChat,
  } = useChat();

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 bg-white flex-shrink-0">
        <div>
          <h2 className="font-bold text-gray-800 text-base">Chat with Sprout</h2>
          <p className="text-xs text-gray-400">Your AI gardening companion</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Clear chat
          </button>
        )}
      </div>

      {/* Messages — scrollable */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <MessageList messages={messages} />
      </div>

      {/* Input — fixed at bottom */}
      <div className="flex-shrink-0">
        <ChatInput
          onSend={sendMessage}
          onAddImage={addPendingImage}
          onRemoveImage={removePendingImage}
          pendingImages={pendingImages}
          isStreaming={isStreaming}
        />
      </div>
    </div>
  );
}
