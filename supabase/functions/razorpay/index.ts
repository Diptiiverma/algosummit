// supabase/functions/razorpay/index.ts

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Razorpay from "https://esm.sh/razorpay@2.9.2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const razorpay = new Razorpay({
    key_id: Deno.env.get("RAZORPAY_KEY_ID")!,
    key_secret: Deno.env.get("RAZORPAY_KEY_SECRET")!,
});

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { action, noteId, amount, paymentId, orderId, signature } = await req.json();
        const supabaseClient = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        // ─── ACTION: CREATE ORDER ───────────────────────────────────────────────
        if (action === "create-order") {
            if (!noteId || !amount) {
                throw new Error("noteId and amount are required");
            }

            const orderOptions = {
                amount: Math.round(amount * 100),
                currency: "INR",
                receipt: `receipt_${noteId}_${Date.now()}`,
            };

            const order = await razorpay.orders.create(orderOptions);

            return new Response(JSON.stringify(order), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // ─── ACTION: VERIFY PAYMENT ─────────────────────────────────────────────
        if (action === "verify-payment") {
            if (!paymentId || !orderId || !signature || !noteId) {
                throw new Error("paymentId, orderId, signature, and noteId are required");
            }

            // 1. Verify Signature
            const crypto = await import("https://deno.land/std@0.177.0/node/crypto.ts");
            const generated_signature = crypto
                .createHmac("sha256", Deno.env.get("RAZORPAY_KEY_SECRET")!)
                .update(orderId + "|" + paymentId)
                .digest("hex");

            if (generated_signature !== signature) {
                throw new Error("Invalid payment signature");
            }

            // 2. Get User ID from Authorization header
            const authHeader = req.headers.get("Authorization");
            if (!authHeader) throw new Error("Missing Authorization header");

            const { data: { user }, error: userError } = await supabaseClient.auth.getUser(
                authHeader.replace("Bearer ", "")
            );
            if (userError || !user) throw new Error("Invalid user session");

            // 3. Company Pack — grant access to all companies
            if (noteId === "company-interview-pack") {

                // ✅ FIX: pack_id column use karo, note_id UUID nahi hai
                console.log(`Granting company pack access to user: ${user.id}`);
                const { error: purchaseError } = await supabaseClient
                    .from("purchases")
                    .insert({
                        user_id: user.id,
                        pack_id: "company-interview-pack",
                        note_id: null,
                        payment_id: paymentId,
                        amount: amount,
                        status: "success",
                    });

                if (purchaseError) {
                    console.error("Purchase insert error details:", JSON.stringify(purchaseError));
                    throw new Error(`Purchase save failed: ${purchaseError.message}`);
                }
                console.log("Purchase record inserted successfully for company pack.");

                // ✅ FIX: Sabhi companies ka access grant karo
                const { data: companies, error: companiesError } = await supabaseClient
                    .from("companies")
                    .select("id");

                if (companiesError) {
                    console.error("Companies fetch error:", JSON.stringify(companiesError));
                    throw new Error(`Companies fetch failed: ${companiesError.message}`);
                }

                    console.log(`Granting access to ${companies.length} companies for user: ${user.id}`);
                    const accessRecords = companies.map((c: any) => ({
                        user_id: user.id,
                        company_id: c.id,
                        unlocked_at: new Date().toISOString()
                    }));

                    const { error: accessError } = await supabaseClient
                        .from("user_company_access")
                        .upsert(accessRecords, {
                            onConflict: "user_id,company_id",
                            ignoreDuplicates: true
                        });

                    if (accessError) {
                        console.error("Access grant error details:", JSON.stringify(accessError));
                    } else {
                        console.log("Access records upserted successfully.");
                    }
                }

                return new Response(JSON.stringify({ success: true }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
            }

            // 4. Notes Purchase — store in purchases table (note_id real UUID hai yahan)
            const { data: purchase, error: purchaseError } = await supabaseClient
                .from("purchases")
                .insert({
                    user_id: user.id,
                    note_id: noteId,   // ✅ Real UUID hai notes ke liye
                    payment_id: paymentId,
                    amount: amount,
                    status: "success",
                })
                .select()
                .single();

            if (purchaseError) throw purchaseError;

            return new Response(JSON.stringify({ success: true, purchase }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        throw new Error("Invalid action");
    } catch (err: any) {
        console.error("Edge function error:", err.message);
        return new Response(JSON.stringify({ error: err.message }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});