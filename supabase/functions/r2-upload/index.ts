// supabase/functions/r2-upload/index.ts
// Deploy: npx supabase functions deploy r2-upload

import { S3Client, PutObjectCommand } from "npm:@aws-sdk/client-s3";
import { getSignedUrl } from "npm:@aws-sdk/s3-request-presigner";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        /*
        // ── Auth check — only admin can upload ──────────────────────────────────
        const authHeader = req.headers.get("Authorization");
        if (!authHeader) {
            return new Response(JSON.stringify({ error: "Unauthorized" }), {
                status: 401,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        */

        // ── Parse request body ──────────────────────────────────────────────────
        const { fileName, fileType, folder } = await req.json();
        // folder: "notes" (full PDF) | "preview" (preview PDF)

        if (!fileName || !fileType || !folder) {
            return new Response(JSON.stringify({ error: "fileName, fileType, folder required" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        if (!["notes", "preview"].includes(folder)) {
            return new Response(JSON.stringify({ error: "folder must be 'notes' or 'preview'" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // ── R2 Client ───────────────────────────────────────────────────────────
        const r2 = new S3Client({
            region: "auto",
            endpoint: Deno.env.get("R2_ENDPOINT")!, // https://<accountid>.r2.cloudflarestorage.com
            credentials: {
                accessKeyId: Deno.env.get("R2_ACCESS_KEY_ID")!,
                secretAccessKey: Deno.env.get("R2_SECRET_ACCESS_KEY")!,
            },
        });

        // ── Generate unique key ─────────────────────────────────────────────────
        const ext = fileName.split(".").pop() ?? "pdf";
        const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const key = `${folder}/${uniqueName}`;

        // ── Presigned URL (expires in 5 min) ────────────────────────────────────
        const command = new PutObjectCommand({
            Bucket: Deno.env.get("R2_BUCKET_NAME")!,
            Key: key,
            ContentType: fileType,
        });

        const presignedUrl = await getSignedUrl(r2, command, { expiresIn: 300 });

        // ── Public URL (served via R2 custom domain or public URL) ──────────────
        const publicBaseUrl = Deno.env.get("R2_PUBLIC_URL")!; // e.g. https://pub-xxx.r2.dev  OR your custom domain
        const publicUrl = `${publicBaseUrl}/${key}`;

        return new Response(
            JSON.stringify({ presignedUrl, publicUrl, key }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (err) {
        console.error("r2-upload error:", err);
        return new Response(JSON.stringify({ error: String(err) }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});