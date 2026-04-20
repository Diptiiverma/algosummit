// test_payment.mjs
// Run with: node test_payment.mjs
// This will show us the EXACT error from the edge function

import fs from 'fs';

// Parse .env
const env = fs.readFileSync('.env', 'utf8')
    .split('\n')
    .reduce((acc, line) => {
        const eqIdx = line.indexOf('=');
        if (eqIdx > 0) {
            const key = line.slice(0, eqIdx).trim();
            const value = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
            if (key) acc[key] = value;
        }
        return acc;
    }, {});

const SUPABASE_URL = env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_KEY = env.VITE_SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

console.log("=== ENV CHECK ===");
console.log("Supabase URL:", SUPABASE_URL);
console.log("Anon key set:", !!SUPABASE_ANON_KEY);
console.log("Service key set:", !!SUPABASE_SERVICE_KEY);

// Check purchases table schema
console.log("\n=== CHECKING PURCHASES TABLE ===");
const schemaRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?limit=1`, {
    headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
    }
});
console.log("Purchases table status:", schemaRes.status);
const schemaData = await schemaRes.json();
console.log("Purchases table response:", JSON.stringify(schemaData));

// Check user_company_access table
console.log("\n=== CHECKING USER_COMPANY_ACCESS TABLE ===");
const accessRes = await fetch(`${SUPABASE_URL}/rest/v1/user_company_access?limit=1`, {
    headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    }
});
console.log("user_company_access status:", accessRes.status);
const accessData = await accessRes.json();
console.log("user_company_access response:", JSON.stringify(accessData));

// Test create-order endpoint (non-destructive)
console.log("\n=== TESTING CREATE-ORDER ===");
const orderRes = await fetch(`${SUPABASE_URL}/functions/v1/razorpay`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({
        action: "create-order",
        noteId: "7b9e1c5a-d1b4-4e3a-9c7f-8d2b7a1e0fcd",
        amount: 199

    })
});
console.log("Create-order status:", orderRes.status);
const orderData = await orderRes.json();
console.log("Create-order response:", JSON.stringify(orderData));
