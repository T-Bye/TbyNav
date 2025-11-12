import { useState } from 'react';
import { LayoutGrid, Globe, Settings, Menu, X, LogOut, Home } from 'lucide-react';
import { CategoryManager } from './components/CategoryManager';
import { BlogSettings } from './components/BlogSettings';
import { SystemSettings } from './components/SystemSettings';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import { logout } from '../shared/api/auth';

type Tab = 'categories' | 'blog' | 'system';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('categories');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  const tabs = [
    { id: 'categories' as Tab, label: '分类管理', icon: LayoutGrid },
    { id: 'blog' as Tab, label: 'Blog 信息', icon: Globe },
    { id: 'system' as Tab, label: '系统设置', icon: Settings },
  ];

  return (
    <div 
      className="min-h-screen"
      style={{ 
        background: 'linear-gradient(135deg, #FEFEFE 0%, #F0F9FF 40%, #FDF2F8 100%)',
      }}
    >
      <Toaster />
      
      {/* Header - Material Design 3 Top App Bar */}
      <header 
        className="sticky top-0 z-10 backdrop-blur-sm"
        style={{ 
          background: 'var(--md-sys-color-surface)',
          boxShadow: 'var(--elevation-2)',
          borderBottom: '1px solid var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="flex items-center gap-4 px-4 lg:px-6 h-16">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden rounded-full w-10 h-10 p-0"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
          
          <div className="flex items-center gap-3 flex-1">
            <div 
              className="w-10 h-10 flex items-center justify-center relative overflow-hidden"
              style={{ 
                background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                borderRadius: 'var(--radius-medium)',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.4)',
              }}
            >
              <LayoutGrid 
                className="w-5 h-5 relative z-10" 
                style={{ color: '#FFFFFF' }}
              />
              <div 
                className="absolute inset-0 opacity-50"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.3) 0%, transparent 60%)',
                }}
              />
            </div>
            <h1 
              className="hidden sm:block"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              后台管理系统
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                window.location.href = '/';
              }}
              className="rounded-full gap-2 hover:bg-black/5 dark:hover:bg-white/5"
              style={{ color: 'var(--md-sys-color-on-surface)' }}
            >
              <Home className="w-5 h-5" />
              <span className="hidden sm:inline">返回首页</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="rounded-full gap-2 hover:bg-black/5 dark:hover:bg-white/5"
              style={{ 
                color: 'var(--md-sys-color-error)',
              }}
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">退出</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Material Design 3 Navigation Rail/Drawer */}
        <aside
          className={`
            fixed lg:sticky top-[64px] left-0 h-[calc(100vh-64px)] w-72
            transition-all duration-300 ease-out z-20
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
          style={{ 
            background: 'var(--md-sys-color-surface-container-low)',
            borderRight: '1px solid var(--md-sys-color-outline-variant)',
          }}
        >
          <nav className="p-3 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (window.innerWidth < 1024) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  className="w-full flex items-center gap-4 px-4 py-3.5 transition-all relative overflow-hidden group"
                  style={{
                    background: isActive 
                      ? 'linear-gradient(90deg, #EDE9FE 0%, #CFFAFE 100%)' 
                      : 'transparent',
                    color: isActive 
                      ? '#5B21B6' 
                      : 'var(--md-sys-color-on-surface)',
                    borderRadius: 'var(--radius-extra-large)',
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: isActive 
                        ? 'rgba(0, 0, 0, 0.05)' 
                        : 'var(--md-sys-color-surface-container-highest)',
                    }}
                  />
                  <Icon className="w-6 h-6 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                  {isActive && (
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                      style={{
                        background: 'linear-gradient(180deg, #7C3AED 0%, #EC4899 100%)',
                        boxShadow: '0 0 8px rgba(124, 58, 237, 0.5)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-10 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main 
          className="flex-1 p-6 lg:p-8 max-w-6xl"
        >
          {activeTab === 'categories' && <CategoryManager />}
          {activeTab === 'blog' && <BlogSettings />}
          {activeTab === 'system' && <SystemSettings />}
        </main>
      </div>
    </div>
  );
}
