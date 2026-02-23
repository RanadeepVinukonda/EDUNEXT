import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { Loader2, Upload, Video, Image as ImageIcon, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function UploadCourse() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    price: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'thumbnail' | 'video') => {
    if (e.target.files && e.target.files[0]) {
      if (type === 'thumbnail') setThumbnailFile(e.target.files[0]);
      if (type === 'video') setVideoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!videoFile) {
      toast({
        title: "Missing Requirement",
        description: "A demo video is mandatory for all courses.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // 1. Upload Thumbnail (if exists)
      let thumbnailUrl = null;
      if (thumbnailFile) {
        const fileExt = thumbnailFile.name.split('.').pop();
        const filePath = `${user.id}/courses/${Date.now()}_thumb.${fileExt}`;
        
        const { error: thumbError } = await supabase.storage
          .from('course-thumbnails')
          .upload(filePath, thumbnailFile);
          
        if (thumbError) throw thumbError;
        
        const { data } = supabase.storage
          .from('course-thumbnails')
          .getPublicUrl(filePath);
        thumbnailUrl = data.publicUrl;
      }

      // 2. Upload Demo Video
      const videoExt = videoFile.name.split('.').pop();
      const videoPath = `${user.id}/courses/${Date.now()}_demo.${videoExt}`;
      
      const { error: videoError } = await supabase.storage
        .from('course-content')
        .upload(videoPath, videoFile);
        
      if (videoError) throw videoError;
      
      const { data: videoData } = supabase.storage
        .from('course-content')
        .getPublicUrl(videoPath);

      // 3. Create Course Record
      const { error: dbError } = await supabase
        .from('courses')
        .insert({
          instructor_id: user.id,
          title: formData.title,
          description: formData.description,
          category: formData.category,
          price: parseFloat(formData.price) || 0,
          thumbnail_url: thumbnailUrl,
          demo_video_url: videoData.publicUrl,
          status: 'pending'
        });

      if (dbError) throw dbError;

      toast({
        title: "Course Submitted",
        description: "Your course has been submitted for review.",
      });
      
      navigate("/dashboard");

    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create course",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/dashboard")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>

        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-display">Upload New Course</CardTitle>
              <CardDescription>
                Share your knowledge with the world. All courses require a demo video and admin approval.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Basic Info */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Course Title</Label>
                    <Input 
                      id="title" 
                      required 
                      value={formData.title}
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      placeholder="e.g. Complete React Bootcamp"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      required 
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      placeholder="What will students learn?"
                      className="min-h-[120px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select 
                        onValueChange={v => setFormData({...formData, category: v})}
                        value={formData.category}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="development">Development</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                          <SelectItem value="design">Design</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="lifestyle">Lifestyle</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price">Price ($)</Label>
                      <Input 
                        id="price" 
                        type="number" 
                        min="0" 
                        step="0.01"
                        value={formData.price}
                        onChange={e => setFormData({...formData, price: e.target.value})}
                        placeholder="0.00 for free"
                      />
                    </div>
                  </div>
                </div>

                {/* Media Uploads */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  
                  {/* Thumbnail */}
                  <div className="space-y-4">
                    <Label>Course Thumbnail</Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors">
                      {thumbnailFile ? (
                        <div className="relative w-full aspect-video bg-black/5 rounded overflow-hidden">
                          <img 
                            src={URL.createObjectURL(thumbnailFile)} 
                            alt="Preview" 
                            className="w-full h-full object-cover"
                          />
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            className="absolute top-2 right-2"
                            onClick={() => setThumbnailFile(null)}
                          >
                            Remove
                          </Button>
                        </div>
                      ) : (
                        <label className="cursor-pointer flex flex-col items-center w-full">
                          <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
                          <span className="text-sm font-medium">Click to upload thumbnail</span>
                          <span className="text-xs text-muted-foreground mt-1">16:9 recommended</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={e => handleFileChange(e, 'thumbnail')}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Demo Video */}
                  <div className="space-y-4">
                    <Label className="flex items-center gap-2">
                      Demo Video <span className="text-red-500">*</span>
                    </Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors">
                      {videoFile ? (
                        <div className="relative w-full aspect-video bg-black/90 rounded overflow-hidden flex items-center justify-center">
                          <Video className="w-12 h-12 text-white" />
                          <div className="absolute bottom-2 left-2 right-2 text-white text-xs truncate px-2">
                            {videoFile.name}
                          </div>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            className="absolute top-2 right-2"
                            onClick={() => setVideoFile(null)}
                          >
                            Remove
                          </Button>
                        </div>
                      ) : (
                        <label className="cursor-pointer flex flex-col items-center w-full">
                          <Video className="w-8 h-8 text-muted-foreground mb-2" />
                          <span className="text-sm font-medium">Click to upload demo video</span>
                          <span className="text-xs text-muted-foreground mt-1">Mandatory for approval</span>
                          <input 
                            type="file" 
                            accept="video/*" 
                            className="hidden" 
                            onChange={e => handleFileChange(e, 'video')}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading Course...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Submit for Review
                      </>
                    )}
                  </Button>
                </div>

              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
