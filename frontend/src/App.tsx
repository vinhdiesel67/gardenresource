import { useState } from 'react';
import type { Tab } from './types';
import AppShell from './components/Layout/AppShell';
import TabBar from './components/Layout/TabBar';
import GardenAnalyzer from './components/GardenAnalyzer/GardenAnalyzer';
import GardenChat from './components/GardenChat/GardenChat';

function JournalPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="text-6xl mb-4">📔</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Garden Journal</h2>
      <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
        Track your planting dates, harvests, observations, and progress photos. Coming soon!
      </p>
      <div className="mt-6 bg-garden-50 rounded-2xl px-5 py-4 max-w-xs">
        <p className="text-garden-700 text-sm font-medium">
          🌱 Planned features:
        </p>
        <ul className="text-sm text-garden-600 mt-2 space-y-1 text-left">
          <li>• Planting &amp; harvest logs</li>
          <li>• Photo timeline</li>
          <li>• Weather notes</li>
          <li>• Crop success ratings</li>
        </ul>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('analyze');
  const isChatTab = activeTab === 'chat';

  return (
    <AppShell scrollable={!isChatTab}>
      {activeTab === 'analyze' && <GardenAnalyzer />}
      {activeTab === 'chat' && <GardenChat />}
      {activeTab === 'journal' && <JournalPlaceholder />}
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
    </AppShell>
  );
}
