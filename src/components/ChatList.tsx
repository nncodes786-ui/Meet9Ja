import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Heart } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  matched_at: string;
  other_user: {
    full_name: string;
    bio: string;
  };
}

const ChatList = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatches();
  }, [user]);

  const fetchMatches = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .eq('is_active', true)
        .order('matched_at', { ascending: false });

      if (error) throw error;

      // Transform data to include other user info
      const transformedMatches = data?.map(match => ({
        ...match,
        other_user: { full_name: 'Match', bio: 'Say hello!' }
      })) || [];

      setMatches(transformedMatches);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center p-6">
        <MessageCircle className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No matches yet</h3>
        <p className="text-muted-foreground mb-4">
          Start swiping to find your perfect match!
        </p>
        <Button className="bg-gradient-to-r from-primary to-primary/80">
          Start Matching
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Your Matches</h2>
      
      <div className="space-y-4">
        {matches.map((match) => (
          <Card key={match.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{match.other_user.full_name}</h3>
                  <p className="text-muted-foreground text-sm line-clamp-1">
                    {match.other_user.bio || 'Say hello! 👋'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Matched {new Date(match.matched_at).toLocaleDateString()}
                  </p>
                </div>
                
                <Button size="sm" className="bg-gradient-to-r from-primary to-primary/80">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chat
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ChatList;