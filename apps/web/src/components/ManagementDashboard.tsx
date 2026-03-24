import { useState, useEffect, useRef } from "react";
import { List, Map as MapIcon, Filter, Triangle, Square, Star, Diamond, Bell } from "lucide-react";
import { ListView } from "@/components/ListView";
import { MapView } from "@/components/MapView";
import { useMapState } from "@/hooks/map/useMapState";
import { useQuery, useMutation } from "convex/react";
import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";

import AccountButton from "./ui/AccountButton";
import ViewSelectorButton from "./ui/ViewSelectorButton";
import { type Notification, NotificationsDropdown } from "./ui/NotificationsDropdown";

export function ManagementDashboard() {
    const [activeView, setActiveView] = useState<"map" | "list">("list");
    const mapState = useMapState();
    const stats = useQuery(api.reports.getManagerStats);

    const notificationsQuery = useQuery(api.notifications.getMyNotifications);
    const markAsRead = useMutation(api.notifications.markAsRead);
    const markAllAsRead = useMutation(api.notifications.markAllAsRead);

    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const notificationsRef = useRef<HTMLDivElement | null>(null);

    const unreadCount = notificationsQuery?.totalCount ?? 0;

    const handleNotificationClick = async (notification: Notification) => {
        try {
            await markAsRead({
                notificationId: notification.id as Id<"notifications">,
            });
            setShowNotifications(false);
            console.log("Notification clicked:", notification.reportId);
        } catch (error) {
            console.error("Failed to mark notification as read", error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead({});
        } catch (error) {
            console.error("Failed to mark all notifications as read", error);
        }
    };

    useEffect(() => {
        if (notificationsQuery) {
            const mappedNotifications = notificationsQuery.notifications
                .map((notification) => ({
                    id: notification._id,
                    reportId: notification.report_id,
                    title: notification.title,
                    message: notification.message,
                    time: new Date(notification._creationTime).toLocaleString(),
                    createdAt: notification._creationTime,
                    read: Boolean(notification.opened_at),
                    type: notification.type,
                }))
                .sort((a, b) => b.createdAt - a.createdAt);

            setNotifications(mappedNotifications);
        }
    }, [notificationsQuery]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                notificationsRef.current &&
                !notificationsRef.current.contains(event.target as Node)
            ) {
                setShowNotifications(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="min-h-screen bg-background p-4 md:p-8 flex flex-col font-sans text-foreground">
            
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Management Dashboard</h1>
                    <p className="text-muted-foreground font-medium mt-1">
                        Monitor and manage all reported issues
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex rounded-md border-2 border-border overflow-hidden shadow-retro bg-background">
                        <button
                            onClick={() => setActiveView("map")}
                            className={`flex items-center gap-2 px-5 py-2 font-bold transition-colors ${
                                activeView === "map"
                                    ? "bg-primary text-primary-foreground"
                                    : "text-foreground hover:bg-muted"
                            }`}
                        >
                            <MapIcon size={18} />
                            Map
                        </button>
                        <div className="w-0.5 bg-border" />
                        <button
                            onClick={() => setActiveView("list")}
                            className={`flex items-center gap-2 px-5 py-2 font-bold transition-colors ${
                                activeView === "list"
                                    ? "bg-primary text-primary-foreground"
                                    : "text-foreground hover:bg-muted"
                            }`}
                        >
                            <List size={18} />
                            List
                        </button>
                    </div>

                    {/* NEW: Notifications, View Selector, and Account Button */}
                    <div ref={notificationsRef} className="relative">
                        <button
                            onClick={() => setShowNotifications((prev) => !prev)}
                            className="relative cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center p-2"
                        >
                            <Bell size={24} className="text-foreground" />
                            {unreadCount > 0 && (
                                <div className="absolute top-1 right-1 w-4 h-4 bg-destructive rounded-full flex items-center justify-center text-xs font-bold text-destructive-foreground border-2 border-background">
                                    {unreadCount}
                                </div>
                            )}
                        </button>

                        {showNotifications && (
                            <div className="absolute right-0 mt-2 z-50">
                                <NotificationsDropdown
                                    notifications={notifications}
                                    onNotificationClick={handleNotificationClick}
                                    onMarkAllAsRead={handleMarkAllAsRead}
                                />
                            </div>
                        )}
                    </div>

                    <ViewSelectorButton />
                    <AccountButton />
                </div>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <StatCard title="Total Issues" count={stats?.total || 0} bgClass="bg-background" />
                <StatCard title="Reported" count={stats?.reported || 0} bgClass="bg-yellow-100 border-yellow-300" />
                <StatCard title="In Progress" count={stats?.inProgress || 0} bgClass="bg-blue-100 border-blue-300" />
                <StatCard title="Resolved" count={stats?.resolved || 0} bgClass="bg-green-100 border-green-300" />
                <StatCard title="Infrastructure" count={stats?.accessibility || 0} bgClass="bg-purple-100 border-purple-300" />
            </div>

            <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0">
                <aside className="w-full md:w-64 flex-shrink-0 flex flex-col gap-6 p-5 border-2 border-border rounded-lg bg-background shadow-retro h-fit">
                    <div className="flex items-center gap-2 font-black text-lg border-b-2 border-border pb-3">
                        <Filter size={20} />
                        Filters
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="w-5 h-5 border-2 border-border rounded-sm group-hover:bg-muted flex items-center justify-center bg-slate-800"></div>
                        <span className="font-bold text-sm">Accessibility Issues Only</span>
                    </label>

                    <div className="flex flex-col gap-3">
                        <h3 className="font-bold text-muted-foreground text-sm uppercase tracking-wider">Issue Type</h3>
                        <FilterCheckbox label="Road/Path Hazard" icon={<Triangle size={14} className="text-red-500 fill-red-500" />} />
                        <FilterCheckbox label="Sidewalk Obstruction" icon={<Square size={14} className="text-orange-500 fill-orange-500" />} />
                        <FilterCheckbox label="Lighting Issue" icon={<Star size={14} className="text-yellow-500 fill-yellow-500" />} />
                        <FilterCheckbox label="Signage Issue" icon={<Diamond size={14} className="text-blue-500 fill-blue-500" />} />
                    </div>
                </aside>

                <main className="flex-1 rounded-lg border-2 border-border bg-background shadow-retro flex flex-col overflow-hidden relative min-h-[500px]">
                    {activeView === "list" ? (
                        <div className="h-full overflow-y-auto">
                            <ListView 
                                currentCoords={mapState.currentCoords}
                                pinnedCoords={mapState.pinnedCoords}
                                isManagerView={true} 
                            />
                        </div>
                    ) : (
                        <div className="h-full w-full relative">
                            <MapView 
                                mapState={mapState} 
                                onOpenReportModal={() => {}} 
                                isManagerView={true} 
                            /> 
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export function StatCard({ title, count, bgClass }: { title: string; count: number; bgClass: string }) {
    return (
        <div className={`p-4 border-2 border-border rounded-lg shadow-retro flex flex-col justify-between ${bgClass}`}>
            <h3 className="text-sm font-bold text-slate-600 mb-2">{title}</h3>
            <p className="text-3xl font-black text-slate-900">{count}</p>
        </div>
    );
}

export function FilterCheckbox({ label, icon }: { label: string; icon: React.ReactNode }) {
    return (
        <label className="flex items-center gap-3 cursor-pointer group">
            <div className="w-5 h-5 border-2 border-border rounded-sm group-hover:bg-muted transition-colors" />
            <div className="flex items-center gap-2 font-semibold text-sm">
                {icon}
                {label}
            </div>
        </label>
    );
}