
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Manually parse .env
const env = fs.readFileSync('.env', 'utf8')
    .split('\n')
    .reduce((acc, line) => {
        const [key, value] = line.split('=');
        if (key && value) acc[key.trim()] = value.trim();
        return acc;
    }, {});

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function listAllNotes() {
    console.log("Listing all notes...");
    const { data: notes, error } = await supabase.from('notes').select('id, title');
    if (error) console.error("Error listing notes:", error);
    else {
        notes.forEach(n => console.log(`Note: ${n.id} | ${n.title}`));
    }
}

async function run() {
    await listAllNotes();
}

run();








