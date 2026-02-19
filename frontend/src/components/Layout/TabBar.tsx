import type { Tab } from '../../types';

interface TabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; emoji: string; disabled?: boolean }[] = [
  { id: 'analyze', label: 'Analyze', emoji: '🌱' },
  { id: 'chat', label: 'Chat', emoji: '💬' },
  { id: 'journal', label: 'Journal', emoji: '📔', disabled: true },
];

export default function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom z-50">
      <div className="flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && onTabChange(tab.id)}
            disabled={tab.disabled}
            className={`
              flex-1 flex flex-col items-center justify-center py-2 pt-3 min-h-[60px]
              transition-colors duration-150
              ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer active:bg-garden-50'}
              ${activeTab === tab.id ? 'text-garden-600' : 'text-gray-500'}
            `}
          >
            <span className="text-2xl leading-none">{tab.emoji}</span>
            <span
              className={`text-xs mt-1 font-medium ${
                activeTab === tab.id ? 'text-garden-600' : 'text-gray-500'
              }`}
            >
              {tab.label}
            </span>
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-garden-600 rounded-t-full" />
            )}
            {tab.disabled && (
              <span className="text-[9px] text-gray-400 leading-none">Soon</span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
