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

  const [formData, setFormData] = useState({
    full_name: "",
    bio: "",
    class_goal: "",
    hobbies: "",
    skills: "",
  });

  const resetForm = (data: ProfileType) => {
    setFormData({
      full_name: data.full_name || "",
      bio: data.bio || "",
      class_goal: data.class_goal || "",
      hobbies: data.hobbies?.join(", ") || "",
      skills: data.skills?.join(", ") || "",
    });
  };

  const handleCancel = () => {
    if (profile) resetForm(profile);
    setIsEditing(false);
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "banner",
  ) => {
    if (!event.target.files || event.target.files.length === 0 || !user) return;

    const file = event.target.files[0];

    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Max size is 2MB",
        variant: "destructive",
      });
      return;
    }

    const fileExt = file.name.split(".").pop();
    const filePath = `${user.id}/${type}_${Date.now()}.${fileExt}`;

    setSaving(true);

    try {
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(filePath);

      const updates: Partial<ProfileType> = {};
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
        description:
          type === "avatar"
            ? "Profile picture updated."
            : "Banner updated.",
      });
    } catch (error: unknown) {
      toast({
        title: "Upload failed",
        description:
          error instanceof Error ? error.message : "Something went wrong.",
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
          resetForm(data);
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

      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
      setIsEditing(false);

      toast({
        title: "Profile updated",
        description: "Changes saved successfully.",
      });
    } catch (error: unknown) {
      toast({
        title: "Update failed",
        description:
          error instanceof Error ? error.message : "Something went wrong.",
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
            alt="Profile banner"
            className="w-full h-full object-cover"
          />
        ) : null}

        {isEditing && (
          <>
            <input
              id="banner-upload"
              type="file"
              className="sr-only"
              accept="image/*"
              aria-label="Upload banner image"
              onChange={(e) => handleFileUpload(e, "banner")}
            />
            <label
              htmlFor="banner-upload"
              className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Camera className="w-12 h-12 text-white" />
            </label>
          </>
        )}
      </div>

      <main className="container mx-auto px-4 pb-20 -mt-20 relative z-10">
        <div className="max-w-4xl mx-auto">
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
                    {profile?.full_name?.[0] ||
                      user?.email?.[0]?.toUpperCase()}
                  </span>
                )}

                {isEditing && (
                  <>
                    <input
                      id="avatar-upload"
                      type="file"
                      className="sr-only"
                      accept="image/*"
                      aria-label="Upload profile picture"
                      onChange={(e) => handleFileUpload(e, "avatar")}
                    />
                    <label
                      htmlFor="avatar-upload"
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Camera className="w-8 h-8 text-white" />
                    </label>
                  </>
                )}
              </div>

              {/* Info + Actions */}
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-4 max-w-md">
                    <div>
                      <Label htmlFor="full_name">Full Name</Label>
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            full_name: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            bio: e.target.value,
                          })
                        }
                        rows={4}
                      />
                    </div>
                    <div>
                      <Label htmlFor="class_goal">Education</Label>
                      <Input
                        id="class_goal"
                        value={formData.class_goal}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            class_goal: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="hobbies">Hobbies (comma separated)</Label>
                      <Input
                        id="hobbies"
                        value={formData.hobbies}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            hobbies: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="skills">Skills (comma separated)</Label>
                      <Input
                        id="skills"
                        value={formData.skills}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            skills: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 className="text-3xl font-bold font-display">
                      {profile?.full_name || "User"}
                    </h1>
                    <p className="text-muted-foreground">
                      {user?.email}
                    </p>
                  </>
                )}
              </div>

              <div>
                {isEditing ? (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handleCancel}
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
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Edit profile"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-lg space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">About</h2>
            <p className="text-muted-foreground">
              {profile?.bio || "No bio added yet."}
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Education</h3>
              <p className="text-muted-foreground">
                {profile?.class_goal || "Not specified"}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Hobbies</h3>
              <div className="flex flex-wrap gap-2">
                {(profile?.hobbies || []).length > 0
                  ? (profile?.hobbies || []).map((h) => (
                      <span
                        key={h}
                        className="px-2 py-1 rounded-full bg-muted text-sm"
                      >
                        {h}
                      </span>
                    ))
                  : <p className="text-muted-foreground">Not specified</p>}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {(profile?.skills || []).length > 0
                  ? (profile?.skills || []).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-1 rounded-full bg-muted text-sm"
                      >
                        {s}
                      </span>
                    ))
                  : <p className="text-muted-foreground">Not specified</p>}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Account</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>Email: {profile?.email}</div>
                {profile?.created_at && <div>Created: {new Date(profile.created_at).toLocaleString()}</div>}
                {"updated_at" in (profile || {}) && (profile as any).updated_at ? (
                  <div>Updated: {new Date((profile as any).updated_at).toLocaleString()}</div>
                ) : null}
                {profile?.is_banned ? <div className="text-red-600">Banned</div> : null}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
