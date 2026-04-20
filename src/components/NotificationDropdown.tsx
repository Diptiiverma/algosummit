import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useNotifications, markAsRead, markAllAsRead } from "@/hooks/userdashboard";
import { useNavigate } from "react-router-dom";

export type TabId = "dashboard" | "progress" | "streak" | "notes" | "company" | "history" | "settings" | "notifications";

interface NotificationDropdownProps {
  userId: string;
  onClose: () => void;
  setActiveTab?: (t: TabId) => void;
}

export default function NotificationDropdown({
  userId,
  onClose,
  setActiveTab
}: NotificationDropdownProps) {
  const { data: notifications, refetch } = useNotifications(userId);
  const navigate = useNavigate();

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handleMarkAsRead = async (id: string, type: string) => {
    await markAsRead(id);
    refetch();

    let targetTab: TabId = "dashboard";
    if (type === "problem") targetTab = "progress";
    else if (type === "note") targetTab = "notes";
    else if (type === "resource") targetTab = "dashboard";
    else if (type === "system") targetTab = "settings";
    else if (type === "streak" || type === "success") targetTab = "streak";

    if (setActiveTab) {
      setActiveTab(targetTab);
    } else {
      // If no setActiveTab (like on landing page), navigate to dashboard
      // We can pass the tab in state and have Dashboard.tsx read it
      navigate("/dashboard", { state: { activeTab: targetTab } });
    }

    onClose();
  };

  const handleMarkAll = async () => {
    await markAllAsRead(userId);
    refetch();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "problem": return "📊";
      case "note": return "📚";
      case "resource": return "📖";
      case "system": return "⚙️";
      case "success": return "🏆";
      case "streak": return "🔥";
      default: return "🔔";
    }
  };

  const formatTime = (date: string) => {
    const dist = formatDistanceToNow(new Date(date));
    if (dist.includes("less than a minute")) return "Just now";
    return dist + " ago";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 top-full mt-3 w-[350px] bg-card border border-border shadow-2xl z-[110] overflow-hidden rounded-2xl animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="p-4 border-b border-border flex items-center justify-between bg-card">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔔</span>
          <h4 className="font-heading font-semibold text-[16px]">Notifications</h4>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="text-[14px] font-medium text-primary hover:opacity-80 transition-opacity cursor-pointer"
            onClick={handleMarkAll}
          >
            Mark all as read
          </button>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="max-h-[380px] overflow-y-auto custom-scrollbar flex flex-col">
        {notifications?.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-2">
            <div className="text-4xl mb-2">🎉</div>
            <div className="text-sm font-semibold text-foreground">You're all caught up</div>
            <div className="text-xs text-muted-foreground">No new notifications</div>
          </div>
        ) : (
          notifications?.map((n: any) => (
            <div
              key={n.id}
              className={`p-4 flex gap-3 hover:bg-muted/50 transition-all cursor-pointer relative group border-b border-border/50 last:border-0 ${!n.is_read ? "bg-primary/[0.04]" : ""}`}
              onClick={() => handleMarkAsRead(n.id, n.type)}
            >
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-lg shrink-0 group-hover:bg-background transition-colors">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[13px] font-bold truncate ${!n.is_read ? "text-foreground" : "text-muted-foreground"}`}>
                    {n.title}
                  </span>
                  {!n.is_read && (
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                  {n.message}
                </p>
                <span className="text-[10px] text-muted-foreground/60 font-medium mt-2 block">
                  {formatTime(n.created_at)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {notifications && notifications.length > 0 && (
        <div className="p-3 border-t border-border bg-muted/20 text-center">
          <button 
            onClick={() => {
              if (setActiveTab) setActiveTab("notifications");
              else navigate("/dashboard", { state: { activeTab: "notifications" } });
              onClose();
            }}
            className="text-[12px] font-bold text-primary hover:underline"
          >
            View all notifications →
          </button>
        </div>
      )}
    </motion.div>
  );
}
