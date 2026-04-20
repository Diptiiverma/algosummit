import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import { 
  User, Mail, Camera, Loader2, Sparkles, 
  ShieldCheck, ArrowLeft, CheckCircle2,
  Github, Globe, Twitter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { useR2Upload } from "@/hooks/useR2Upload";

export default function Profile() {
  const { profile, user, isTrueAdmin, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || "",
    username: profile?.username || "",
    avatar_url: profile?.avatar_url || "",
  });

  const { upload } = useR2Upload();

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        username: profile.username || "",
        avatar_url: profile.avatar_url || "",
      });
    }
  }, [profile]);

  const handleUpdateProfile = async () => {
    if (!user) return;
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from("users")
        .update({
          full_name: formData.full_name,
          username: formData.username,
          avatar_url: formData.avatar_url,
        })
        .eq("id", user.id);

      if (error) throw error;
      await refreshProfile();
      toast.success("Profile updated successfully! ✨");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const toastId = toast.loading("Uploading image...");
    try {
      const result = await upload(file, "preview", `avatar-${user.id}`);
      if (result) {
        setFormData(prev => ({ ...prev, avatar_url: result.publicUrl }));
        toast.success("Avatar uploaded!", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed", { id: toastId });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container max-w-4xl py-12 px-4 sm:px-6">
        <div className="flex items-center justify-between mb-10">
          <button 
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <div className="p-2 rounded-xl bg-muted/50 group-hover:bg-primary/10 group-hover:text-primary transition-all">
              <ArrowLeft size={18} />
            </div>
            <span className="font-bold text-sm tracking-tight">Back</span>
          </button>
          
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <User size={20} />
            </div>
            <h1 className="text-2xl font-black font-heading tracking-tight">Profile Settings</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 items-stretch">
          <div className="flex">
            <Card className={`relative overflow-hidden p-8 flex flex-col items-center justify-center text-center w-full transition-all duration-500 ${isTrueAdmin ? 'border-primary/30 shadow-[0_0_40px_-10px_rgba(139,92,246,0.3)]' : ''}`}>


              <div className="relative group mb-6">
                <div className={`w-32 h-32 rounded-3xl overflow-hidden border-4 transition-all duration-500 border-muted`}>
                  {formData.avatar_url ? (
                    <img src={formData.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center text-4xl font-black text-muted-foreground">
                      {formData.full_name?.charAt(0) || "U"}
                    </div>
                  )}
                </div>
                <label className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-2xl shadow-xl cursor-pointer hover:scale-110 active:scale-90 transition-all border-4 border-background">
                  <Camera size={18} />
                  <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                </label>
              </div>

              <div>
                <h2 className="text-xl font-black font-heading tracking-tight mb-1">
                  {formData.full_name || "New User"}
                </h2>
                <p className="text-sm text-muted-foreground font-medium mb-4">
                  @{formData.username || "username"}
                </p>
                

              </div>
            </Card>
          </div>

          <div className="flex">
            <Card className="p-8 w-full flex flex-col justify-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">Full Name</label>
                  <div className="relative group/input">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within/input:text-primary transition-colors" size={18} />
                    <Input 
                      value={formData.full_name}
                      onChange={e => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                      className="pl-12 h-14 rounded-2xl border-2 border-transparent bg-muted/40 focus:bg-background transition-all"
                      placeholder="Enter your name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">Username</label>
                  <div className="relative group/input">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within/input:text-primary transition-colors font-bold">@</span>
                    <Input 
                      value={formData.username}
                      onChange={e => setFormData(prev => ({ ...prev, username: e.target.value }))}
                      className="pl-10 h-14 rounded-2xl border-2 border-transparent bg-muted/40 focus:bg-background transition-all"
                      placeholder="username"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-10">
                <label className="text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground ml-1">Email Address</label>
                <div className="relative opacity-60">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <Input 
                    value={user?.email || ""}
                    disabled
                    className="pl-12 h-14 rounded-2xl bg-muted/20 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={handleUpdateProfile}
                  disabled={isUpdating}
                  className="h-14 px-10 rounded-2xl font-black text-[13px] uppercase tracking-widest bg-gradient-to-r from-primary to-purple-600 border-0 shadow-xl shadow-primary/25 hover:scale-[1.03] transition-all"
                >
                  {isUpdating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : "Save Profile"}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
