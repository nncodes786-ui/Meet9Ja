import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heart, MessageCircle, Video, Users, User, Settings, LogOut } from 'lucide-react';
import SwipeCard from '@/components/SwipeCard';
import ChatList from '@/components/ChatList';
import LiveStreams from '@/components/LiveStreams';
import Feed from '@/components/Feed';
import Profile from '@/components/Profile';

type TabType = 'match' | 'chat' | 'live' | 'feed' | 'profile';

const App = () => {
  const { user, signOut, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('match');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-accent">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const tabs = [
    { id: 'match', icon: Heart, label: 'Match' },
    { id: 'chat', icon: MessageCircle, label: 'Chat' },
    { id: 'live', icon: Video, label: 'Live' },
    { id: 'feed', icon: Users, label: 'Feed' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'match':
        return <SwipeCard />;
      case 'chat':
        return <ChatList />;
      case 'live':
        return <LiveStreams />;
      case 'feed':
        return <Feed />;
      case 'profile':
        return <Profile />;
      default:
        return <SwipeCard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-accent/30">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Heart className="w-8 h-8 mr-2" fill="currentColor" />
            <span className="text-2xl font-bold">Meet9ja</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              onClick={signOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Card className="min-h-[600px] overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b bg-card">
            <div className="flex justify-around">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex flex-col items-center py-4 px-2 text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'text-primary border-b-2 border-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="w-6 h-6 mb-1" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default App;