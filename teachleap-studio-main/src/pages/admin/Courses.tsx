import { useEffect, useState, useCallback } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Video, Check, X, AlertTriangle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isAdminSessionActive } from "@/lib/adminSession";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CourseRow = {
  id: string;
  title: string;
  category: string | null;
  price: number;
  thumbnail_url: string | null;
  status: string;
  demo_video_url: string | null;
  description: string | null;
  profiles?: { full_name?: string | null; email?: string | null };
};

export default function AdminCourses() {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<CourseRow | null>(null);
  const [feedback, setFeedback] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  if (!isAdminSessionActive()) {
    navigate("/admin/login");
  }

  const fetchCourses = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("courses")
        .select("*, profiles(full_name, email)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast({
        title: "Error",
        description: "Failed to load courses.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleReview = async (status: 'published' | 'rejected' | 'suspended') => {
    if (!selectedCourse) return;
    setActionLoading(true);

    try {
      const { error } = await supabase
        .from("courses")
        .update({ 
          status,
          admin_feedback: feedback,
          updated_at: new Date().toISOString()
        })
        .eq("id", selectedCourse.id);

      if (error) throw error;

      setCourses(courses.map(c => 
        c.id === selectedCourse.id ? { ...c, status, admin_feedback: feedback } : c
      ));

      toast({
        title: `Course ${status}`,
        description: `Course has been successfully ${status}.`,
      });
      setSelectedCourse(null);
      setFeedback("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update course status.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'text-green-500 bg-green-500/10';
      case 'rejected': return 'text-red-500 bg-red-500/10';
      case 'pending': return 'text-yellow-500 bg-yellow-500/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const FilteredTable = ({ status }: { status: string }) => {
    const filtered = status === 'all' 
      ? courses 
      : courses.filter(c => c.status === status);

    if (filtered.length === 0) {
      return <div className="p-8 text-center text-muted-foreground">No courses found.</div>;
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Course</TableHead>
            <TableHead>Instructor</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((course) => (
            <TableRow key={course.id}>
              <TableCell className="font-medium">
                <div className="flex items-center gap-3">
                  {course.thumbnail_url && (
                    <img 
                      src={course.thumbnail_url} 
                      alt="" 
                      className="w-12 h-8 object-cover rounded"
                    />
                  )}
                  <div>
                    <div className="font-bold">{course.title}</div>
                    <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                      {course.category}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div>{course.profiles?.full_name}</div>
                <div className="text-xs text-muted-foreground">{course.profiles?.email}</div>
              </TableCell>
              <TableCell>${course.price}</TableCell>
              <TableCell>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(course.status)}`}>
                  {course.status}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCourse(course)}
                >
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/dashboard")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Button>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold font-display">Course Reviews</h1>
          <span className="text-muted-foreground">{courses.filter(c => c.status === 'pending').length} Pending</span>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden min-h-[400px]">
          {loading ? (
            <div className="p-8 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <Tabs defaultValue="pending" className="p-6">
              <TabsList className="mb-6">
                <TabsTrigger value="pending">Pending Review</TabsTrigger>
                <TabsTrigger value="published">Published</TabsTrigger>
                <TabsTrigger value="rejected">Rejected/Suspended</TabsTrigger>
                <TabsTrigger value="all">All Courses</TabsTrigger>
              </TabsList>
              
              <TabsContent value="pending"><FilteredTable status="pending" /></TabsContent>
              <TabsContent value="published"><FilteredTable status="published" /></TabsContent>
              <TabsContent value="rejected"><FilteredTable status="rejected" /></TabsContent>
              <TabsContent value="all"><FilteredTable status="all" /></TabsContent>
            </Tabs>
          )}
        </div>

        {/* Review Modal */}
        <Dialog open={!!selectedCourse} onOpenChange={(open) => !open && setSelectedCourse(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Review Course: {selectedCourse?.title}</DialogTitle>
              <DialogDescription>
                Watch the demo video and verify course details before approving.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 my-4">
              {/* Demo Video */}
              <div className="aspect-video bg-black rounded-lg overflow-hidden flex items-center justify-center">
                {selectedCourse?.demo_video_url ? (
                  <video 
                    src={selectedCourse.demo_video_url} 
                    controls 
                    className="w-full h-full"
                  />
                ) : (
                  <div className="text-white flex flex-col items-center">
                    <AlertTriangle className="w-12 h-12 mb-2 text-yellow-500" />
                    <p>No Demo Video Available</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-bold mb-1">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedCourse?.description}</p>
                </div>
                <div>
                  <h4 className="font-bold mb-1">Details</h4>
                  <ul className="text-sm space-y-1">
                    <li>Category: {selectedCourse?.category}</li>
                    <li>Price: ${selectedCourse?.price}</li>
                    <li>Instructor: {selectedCourse?.profiles?.full_name}</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Admin Feedback (Optional)</label>
                <Textarea 
                  placeholder="Reason for rejection or notes..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <div className="flex gap-2 w-full justify-end">
                <Button 
                  variant="destructive" 
                  onClick={() => handleReview('rejected')}
                  disabled={actionLoading}
                >
                  <X className="w-4 h-4 mr-2" /> Reject
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleReview('suspended')}
                  disabled={actionLoading}
                  className="text-yellow-500 hover:text-yellow-600"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" /> Suspend
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700" 
                  onClick={() => handleReview('published')}
                  disabled={actionLoading}
                >
                  <Check className="w-4 h-4 mr-2" /> Approve
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}
