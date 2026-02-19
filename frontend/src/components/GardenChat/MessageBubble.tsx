import type { ChatMessage } from '../../types';

interface MessageBubbleProps {
  message: ChatMessage;
}

function StreamingDots() {
  return (
    <span className="inline-flex gap-1 ml-1 align-middle">
      <span className="streaming-dot w-1.5 h-1.5 bg-gray-400 rounded-full inline-block" />
      <span className="streaming-dot w-1.5 h-1.5 bg-gray-400 rounded-full inline-block" />
      <span className="streaming-dot w-1.5 h-1.5 bg-gray-400 rounded-full inline-block" />
    </span>
  );
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end mb-3">
        <div className="max-w-[85%]">
          {/* Image attachments */}
          {message.images && message.images.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-end mb-1">
              {message.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt="Attached"
                  className="w-20 h-20 object-cover rounded-xl shadow"
                />
              ))}
            </div>
          )}
          {message.content && (
            <div className="bg-garden-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed">
              {message.content}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="flex gap-2.5 mb-3">
      <div className="w-8 h-8 rounded-full bg-garden-100 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
        <span className="text-base">🌱</span>
      </div>
      <div className="flex-1 max-w-[85%]">
        <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
          {message.content ? (
            <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
              {message.content}
              {message.isStreaming && <StreamingDots />}
            </div>
          ) : message.isStreaming ? (
            <div className="text-sm text-gray-400">
              Thinking<StreamingDots />
            </div>
          ) : null}
        </div>
        <span className="text-xs text-gray-400 mt-1 ml-1">Sprout</span>
      </div>
    </div>
  );
}
