import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Megaphone } from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  visibility: string;
  created_at: string;
}

interface AnnouncementsListProps {
  visibility: "public" | "alumni";
  limit?: number;
}

const AnnouncementsList = ({ visibility, limit }: AnnouncementsListProps) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, [visibility]);

  const fetchAnnouncements = async () => {
    try {
      let query = supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      // Filter based on visibility
      if (visibility === 'public') {
        query = query.in('visibility', ['public', 'both']);
      } else {
        query = query.in('visibility', ['alumni', 'both']);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (announcements.length === 0) {
    return null;
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Megaphone className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Pengumuman</h2>
        </div>
        {announcements.map((announcement) => (
          <Card key={announcement.id} className="overflow-hidden">
            {announcement.image_url && (
              <img
                src={announcement.image_url}
                alt={announcement.title}
                className="w-full h-48 object-cover"
              />
            )}
            <CardHeader>
              <CardTitle className="text-lg">{announcement.title}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {new Date(announcement.created_at).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </CardHeader>
            <CardContent>
              <div 
                className="prose prose-sm max-w-none dark:prose-invert line-clamp-3"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(announcement.content) }}
              />
              <Button
                variant="link"
                className="mt-2 p-0 h-auto font-normal text-primary"
                onClick={() => setSelectedAnnouncement(announcement)}
              >
                Baca Selengkapnya →
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedAnnouncement} onOpenChange={(open) => !open && setSelectedAnnouncement(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedAnnouncement?.title}</DialogTitle>
            <p className="text-sm text-muted-foreground">
              {selectedAnnouncement && new Date(selectedAnnouncement.created_at).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </DialogHeader>
          {selectedAnnouncement?.image_url && (
            <img
              src={selectedAnnouncement.image_url}
              alt={selectedAnnouncement.title}
              className="w-full h-64 object-cover rounded-md"
            />
          )}
          <div 
            className="prose prose-sm max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedAnnouncement?.content || '') }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AnnouncementsList;
