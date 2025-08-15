import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, X, MapPin, Star, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  bio: string;
  age: number;
  location: string;
  profile_photos: string[];
  interests: string[];
}

const SwipeCard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, [user]);

  const fetchProfiles = async () => {
    if (!user) return;

    try {
      // Get profiles excluding current user and already swiped users
      const { data: swipedUserIds } = await supabase
        .from('swipes')
        .select('swiped_id')
        .eq('swiper_id', user.id);

      const excludeIds = [user.id, ...(swipedUserIds?.map(s => s.swiped_id) || [])];

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .not('user_id', 'in', `(${excludeIds.join(',')})`)
        .limit(10);

      if (error) throw error;
      setProfiles(data || []);
    } catch (error) {
      console.error('Error fetching profiles:', error);
      toast({
        title: "Error",
        description: "Failed to load profiles",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (isLike: boolean) => {
    if (!user || currentIndex >= profiles.length) return;

    const currentProfile = profiles[currentIndex];

    try {
      // Record the swipe
      await supabase
        .from('swipes')
        .insert({
          swiper_id: user.id,
          swiped_id: currentProfile.user_id,
          is_like: isLike
        });

      if (isLike) {
        // Check if it's a match
        const { data: matchSwipe } = await supabase
          .from('swipes')
          .select('*')
          .eq('swiper_id', currentProfile.user_id)
          .eq('swiped_id', user.id)
          .eq('is_like', true)
          .single();

        if (matchSwipe) {
          // Create match
          await supabase
            .from('matches')
            .insert({
              user1_id: user.id,
              user2_id: currentProfile.user_id
            });

          toast({
            title: "It's a Match! 💕",
            description: `You and ${currentProfile.full_name} liked each other!`,
          });
        }
      }

      setCurrentIndex(prev => prev + 1);
    } catch (error) {
      console.error('Error recording swipe:', error);
      toast({
        title: "Error",
        description: "Failed to record swipe",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (currentIndex >= profiles.length) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <Heart className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No more profiles</h3>
        <p className="text-muted-foreground mb-4">Check back later for new matches!</p>
        <Button onClick={() => { setCurrentIndex(0); fetchProfiles(); }}>
          Refresh
        </Button>
      </div>
    );
  }

  const currentProfile = profiles[currentIndex];

  return (
    <div className="p-6 max-w-md mx-auto">
      <Card className="overflow-hidden">
        <div className="relative">
          <div className="aspect-[3/4] bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <User className="w-24 h-24 text-muted-foreground" />
          </div>
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1">
            <span className="text-sm font-medium">{currentProfile.age}</span>
          </div>
        </div>
        
        <CardContent className="p-6">
          <h3 className="text-2xl font-bold mb-2">{currentProfile.full_name}</h3>
          
          {currentProfile.location && (
            <div className="flex items-center text-muted-foreground mb-3">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm">{currentProfile.location}</span>
            </div>
          )}
          
          {currentProfile.bio && (
            <p className="text-muted-foreground mb-4">{currentProfile.bio}</p>
          )}
          
          {currentProfile.interests && currentProfile.interests.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {currentProfile.interests.slice(0, 3).map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          )}
          
          <div className="flex justify-center space-x-6">
            <Button
              size="lg"
              variant="outline"
              className="rounded-full w-16 h-16 border-destructive text-destructive hover:bg-destructive hover:text-white"
              onClick={() => handleSwipe(false)}
            >
              <X className="w-8 h-8" />
            </Button>
            
            <Button
              size="lg"
              className="rounded-full w-16 h-16 bg-gradient-to-r from-primary to-primary/80"
              onClick={() => handleSwipe(true)}
            >
              <Heart className="w-8 h-8" fill="currentColor" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SwipeCard;