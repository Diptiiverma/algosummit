// src/hooks/useR2Upload.ts

import { useState } from "react";
import { supabase } from "@/contexts/AuthContext";
import { toast } from "sonner";

type R2Folder = "notes" | "preview";

interface UploadResult {
  publicUrl: string;
  key: string;
}

export function useR2Upload() {
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  const upload = async (
    file: File,
    folder: R2Folder,
    uploadId: string = folder   // unique key to track multiple uploads
  ): Promise<UploadResult | null> => {
    setUploading(prev => ({ ...prev, [uploadId]: true }));

    try {
      // ── Step 1: Get presigned URL from Edge Function ──────────────────────
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      };

      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/r2-upload`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type || "application/pdf",
            folder,
          }),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to get upload URL");
      }

      const { presignedUrl, publicUrl, key } = await res.json();

      // ── Step 2: Upload file directly to R2 using presigned URL ────────────
      const uploadRes = await fetch(presignedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/pdf" },
        body: file,
      });

      if (!uploadRes.ok) throw new Error("R2 upload failed");

      toast.success("Uploaded successfully!");
      return { publicUrl, key };

    } catch (err: any) {
      toast.error(err.message ?? "Upload failed");
      return null;
    } finally {
      setUploading(prev => ({ ...prev, [uploadId]: false }));
    }
  };

  return { upload, uploading };
}