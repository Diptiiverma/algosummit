import { supabase } from "./supabase";

// ─────────────────────────────────────────────
// TYPES  (matching actual Supabase schema: UUID ids, 'title' column)
// ─────────────────────────────────────────────
export interface Problem {
    id: string;              // UUID
    title: string;
    problem_url: string | null;   // was external_url
    difficulty: "easy" | "medium" | "hard";
    topic_id: string | null;      // UUID FK
    company_id: string | null;    // UUID FK
    is_premium: boolean;
}

export interface Company {
    id: string;              // UUID
    name: string;            // actual DB column is 'name'
    description: string;
    order_index: number;
    badge?: string | null;
}

export interface Topic {
    id: string;              // UUID
    title: string;           // was name
    description: string | null;
    order_index: number;
}

export interface Pattern {
    id: string;              // UUID
    title: string;           // was name
    description: string;
    order_index: number;
}

// ─────────────────────────────────────────────
// 1. Fetch all companies
// ─────────────────────────────────────────────
export async function fetchAllCompanies(): Promise<Company[]> {
    const { data, error } = await supabase
        .from("companies")
        .select("*")
        .order("order_index", { ascending: true });

    if (error) {
        console.error("Error fetching companies:", error.message);
        return [];
    }
    return data ?? [];
}

// ─────────────────────────────────────────────
// 2. Fetch problems by company_id (UUID)
// ─────────────────────────────────────────────
export async function fetchProblemsByCompany(
    companyId: string,
    filters?: {
        difficulty?: "easy" | "medium" | "hard";
    }
): Promise<Problem[]> {
    let query = supabase
        .from("problems")
        .select("*")
        .eq("company_id", companyId);

    if (filters?.difficulty) {
        query = query.eq("difficulty", filters.difficulty);
    }

    const { data, error } = await query.order("title", { ascending: true });

    if (error) {
        console.error("Error fetching company problems:", error.message);
        return [];
    }
    return data ?? [];
}

// ─────────────────────────────────────────────
// 3. Fetch all topics
// ─────────────────────────────────────────────
export async function fetchAllTopics(): Promise<Topic[]> {
    const { data, error } = await supabase
        .from("topics")
        .select("id, title, description, order_index")
        .order("order_index", { ascending: true });

    if (error) {
        console.error("Error fetching topics:", error.message);
        return [];
    }
    return data ?? [];
}

// ─────────────────────────────────────────────
// 4. Fetch problems by topic_id (UUID)
// ─────────────────────────────────────────────
export async function fetchProblemsByTopic(
    topicId: string,
    filters?: {
        difficulty?: "easy" | "medium" | "hard";
    }
): Promise<Problem[]> {
    let query = supabase
        .from("problems")
        .select("*")
        .eq("topic_id", topicId);

    if (filters?.difficulty) {
        query = query.eq("difficulty", filters.difficulty);
    }

    const { data, error } = await query.order("title", { ascending: true });

    if (error) {
        console.error("Error fetching topic problems:", error.message);
        return [];
    }
    return data ?? [];
}

// ─────────────────────────────────────────────
// 5. Fetch all patterns
// ─────────────────────────────────────────────
export async function fetchAllPatterns(): Promise<Pattern[]> {
    const { data, error } = await supabase
        .from("patterns")
        .select("id, title, description, order_index")
        .order("order_index", { ascending: true });

    if (error) {
        console.error("Error fetching patterns:", error.message);
        return [];
    }
    return data ?? [];
}

// ─────────────────────────────────────────────
// 6. Fetch problems by pattern_id (UUID)
// ─────────────────────────────────────────────
export async function fetchProblemsByPattern(
    patternId: string,
    filters?: {
        difficulty?: "easy" | "medium" | "hard";
    }
): Promise<Problem[]> {
    let query = supabase
        .from("problems")
        .select("*")
        .eq("pattern_id", patternId);

    if (filters?.difficulty) {
        query = query.eq("difficulty", filters.difficulty);
    }

    const { data, error } = await query.order("title", { ascending: true });

    if (error) {
        console.error("Error fetching pattern problems:", error.message);
        return [];
    }
    return data ?? [];
}

// ─────────────────────────────────────────────
// 7. Fetch pattern with its problems
// ─────────────────────────────────────────────
export async function fetchPatternWithProblems(patternId: string): Promise<{
    pattern: Pattern | null;
    problems: Problem[];
}> {
    const [patternRes, problemsRes] = await Promise.all([
        supabase.from("patterns").select("*").eq("id", patternId).single(),
        supabase.from("problems").select("*").eq("pattern_id", patternId).order("title"),
    ]);

    return {
        pattern: patternRes.data ?? null,
        problems: problemsRes.data ?? [],
    };
}

// ─────────────────────────────────────────────
// 8. Fetch company with problems (UUID)
// ─────────────────────────────────────────────
export async function fetchCompanyWithProblems(companyId: string): Promise<{
    company: Company | null;
    problems: Problem[];
}> {
    const [companyRes, problemsRes] = await Promise.all([
        supabase.from("companies").select("*").eq("id", companyId).single(),
        supabase.from("problems").select("*").eq("company_id", companyId).order("title"),
    ]);

    return {
        company: companyRes.data ?? null,
        problems: problemsRes.data ?? [],
    };
}