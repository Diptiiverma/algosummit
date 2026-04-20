import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function Test() {
  useEffect(() => {
    const test = async () => {
      const { data, error } = await supabase.auth.getSession();
      console.log("Session:", data);
      console.log("Error:", error);
    };
    test();
  }, []);

  return <div>Supabase Connected</div>;
}