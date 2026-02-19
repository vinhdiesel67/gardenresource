import type { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
  scrollable?: boolean;
}

export default function AppShell({ children, scrollable = true }: AppShellProps) {
  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="bg-garden-700 text-white px-4 py-3 z-40 shadow-md flex-shrink-0">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <div>
            <h1 className="text-lg font-bold leading-tight">Garden Companion</h1>
            <p className="text-garden-200 text-xs leading-tight">Your AI growing guide</p>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main
        className={`flex-1 min-h-0 max-w-2xl mx-auto w-full ${
          scrollable ? 'overflow-y-auto pb-20' : 'overflow-hidden pb-16'
        }`}
      >
        {children}
      </main>
    </div>
  );
}
