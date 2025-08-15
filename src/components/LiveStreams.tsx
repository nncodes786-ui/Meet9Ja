import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Video, Users, Play, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface LiveStream {
  id: string;
  title: string;
  streamer_id: string;
  is_public: boolean;
  viewer_count: number;
  started_at: string;
  profiles: {
    full_name: string;
  };
}

const LiveStreams = () => {
  const { user } = useAuth();
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveStreams();
  }, []);

  const fetchLiveStreams = async () => {
    try {
      const { data, error } = await supabase
        .from('live_streams')
        .select('*')
        .eq('is_active', true)
        .eq('is_public', true)
        .order('viewer_count', { ascending: false });

      if (error) throw error;
      setStreams((data || []).map(stream => ({ ...stream, profiles: { full_name: 'Streamer' } })));
    } catch (error) {
      console.error('Error fetching live streams:', error);
    } finally {
      setLoading(false);
    }
  };

  const startLiveStream = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('live_streams')
        .insert({
          streamer_id: user.id,
          title: 'Live Stream',
          is_public: true,
          is_active: true,
        });

      if (error) throw error;
      fetchLiveStreams();
    } catch (error) {
      console.error('Error starting live stream:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Live Streams</h2>
        <Button 
          onClick={startLiveStream}
          className="bg-gradient-to-r from-primary to-primary/80"
        >
          <Video className="w-4 h-4 mr-2" />
          Go Live
        </Button>
      </div>

      {/* Premium Notice */}
      <Card className="mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <Crown className="w-6 h-6 text-primary" />
            <div>
              <h3 className="font-semibold">Premium Feature</h3>
              <p className="text-sm text-muted-foreground">
                Upgrade to premium to start live streaming and unlimited swipes!
              </p>
            </div>
            <Button variant="outline" className="border-primary text-primary">
              Upgrade
            </Button>
          </div>
        </CardContent>
      </Card>

      {streams.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <Video className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No live streams</h3>
          <p className="text-muted-foreground">
            Be the first to go live and connect with others!
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {streams.map((stream) => (
            <Card key={stream.id} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="w-12 h-12 text-white" />
                </div>
                <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
                  LIVE
                </div>
                <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                  <Users className="w-3 h-3 inline mr-1" />
                  {stream.viewer_count}
                </div>
              </div>
              
              <CardContent className="p-4">
                <h3 className="font-semibold line-clamp-1">{stream.title}</h3>
                <p className="text-sm text-muted-foreground">
                  by {stream.profiles?.full_name || 'Unknown'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Started {new Date(stream.started_at).toLocaleTimeString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LiveStreams;