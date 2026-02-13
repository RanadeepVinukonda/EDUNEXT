import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { Profile as ProfileType } from "@/lib/db";
import { Loader2, Camera, Save, X, Edit2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    full_name: "",
    bio: "",
    class_goal: "",
    hobbies: "", // Comma separated for input
    skills: "", // Comma separated for input
  });

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "banner",
  ) => {
    if (!event.target.files || event.target.files.length === 0 || !user) {
      return;
    }
    const file = event.target.files[0];
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}/${type}_${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    setSaving(true);
    try {
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(filePath);

      const updates: any = {};
      if (type === "avatar") updates.avatar_url = publicUrl;
      if (type === "banner") updates.banner_url = publicUrl;

      const { error: updateError } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", user.id);

      if (updateError) throw updateError;

      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
      toast({
        title: "Success",
        description: `${
          type === "avatar" ? "Profile picture" : "Banner"
        } updated successfully.`,
      });
    } catch (error: any) {
      toast({
        title: "Error uploading image",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (error) throw error;

        if (data) {
          setProfile(data);
          setFormData({
            full_name: data.full_name || "",
            bio: data.bio || "",
            class_goal: data.class_goal || "",
            hobbies: data.hobbies?.join(", ") || "",
            skills: data.skills?.join(", ") || "",
          });
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user, navigate]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    try {
      const updates = {
        full_name: formData.full_name,
        bio: formData.bio,
        class_goal: formData.class_goal,
        hobbies: formData.hobbies
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        skills: formData.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", user.id);

      if (error) throw error;

      // Update local state
      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Banner */}
      <div className="h-48 md:h-64 bg-gradient-to-r from-primary/20 to-accent/20 relative group">
        {profile?.banner_url ? (
          <img
            src={profile.banner_url}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30">
            <Camera className="w-12 h-12" />
          </div>
        )}
        {isEditing && (
          <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <Camera className="w-12 h-12 text-white" />
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, "banner")}
            />
          </label>
        )}
      </div>

      <main className="container mx-auto px-4 pb-20 -mt-20 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header Card */}
          <div className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-lg mb-8">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
              {/* Avatar */}
              <div className="w-32 h-32 rounded-full border-4 border-background bg-muted flex items-center justify-center overflow-hidden shrink-0 relative group">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name || "User"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-bold text-muted-foreground">
                    {profile?.full_name?.[0] || user?.email?.[0]?.toUpperCase()}
                  </span>
                )}
                {isEditing && (
                  <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-8 h-8 text-white" />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, "avatar")}
                    />
                  </label>
                )}
              </div>

              {/* Main Info */}
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <div className="space-y-4 max-w-md">
                    <div>
                      <Label>Full Name</Label>
                      <Input
                        value={formData.full_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            full_name: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <h1 className="text-3xl font-bold font-display">
                      {profile?.full_name || "User"}
                    </h1>
                    <p className="text-muted-foreground">{profile?.email}</p>
                    {profile?.role === "admin" && (
                      <span className="inline-block mt-2 px-3 py-1 bg-red-500/10 text-red-500 text-xs rounded-full font-medium">
                        Admin
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div>
                {isEditing ? (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      disabled={saving}
                    >
                      <X className="w-4 h-4 mr-2" /> Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      Save Changes
                    </Button>
                  </div>
                ) : (
                  <Button onClick={() => setIsEditing(true)}>
                    <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column - About */}
            <div className="md:col-span-2 space-y-8">
              {/* Bio */}
              <section className="glass-card p-6">
                <h2 className="text-xl font-bold font-display mb-4">
                  About Me
                </h2>
                {isEditing ? (
                  <Textarea
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                    placeholder="Tell us about yourself..."
                    className="min-h-[150px]"
                  />
                ) : (
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {profile?.bio || "No bio added yet."}
                  </p>
                )}
              </section>

              {/* Class Goal */}
              <section className="glass-card p-6">
                <h2 className="text-xl font-bold font-display mb-4">
                  My Class Goal
                </h2>
                {isEditing ? (
                  <Input
                    value={formData.class_goal}
                    onChange={(e) =>
                      setFormData({ ...formData, class_goal: e.target.value })
                    }
                    placeholder="e.g. Master React in 3 months"
                  />
                ) : (
                  <p className="text-muted-foreground">
                    {profile?.class_goal || "No goal set yet."}
                  </p>
                )}
              </section>
            </div>

            {/* Right Column - Tags */}
            <div className="space-y-8">
              {/* Hobbies */}
              <section className="glass-card p-6">
                <h2 className="text-xl font-bold font-display mb-4">Hobbies</h2>
                {isEditing ? (
                  <div className="space-y-2">
                    <Input
                      value={formData.hobbies}
                      onChange={(e) =>
                        setFormData({ ...formData, hobbies: e.target.value })
                      }
                      placeholder="Reading, Coding, Gaming..."
                    />
                    <p className="text-xs text-muted-foreground">
                      Comma separated
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile?.hobbies && profile.hobbies.length > 0 ? (
                      profile.hobbies.map((hobby, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-secondary rounded-full text-sm"
                        >
                          {hobby}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        No hobbies listed
                      </span>
                    )}
                  </div>
                )}
              </section>

              {/* Skills */}
              <section className="glass-card p-6">
                <h2 className="text-xl font-bold font-display mb-4">Skills</h2>
                {isEditing ? (
                  <div className="space-y-2">
                    <Input
                      value={formData.skills}
                      onChange={(e) =>
                        setFormData({ ...formData, skills: e.target.value })
                      }
                      placeholder="JavaScript, Python, Design..."
                    />
                    <p className="text-xs text-muted-foreground">
                      Comma separated
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile?.skills && profile.skills.length > 0 ? (
                      profile.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        No skills listed
                      </span>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
