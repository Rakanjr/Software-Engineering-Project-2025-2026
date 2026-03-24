import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { Bell, List, Map as MapIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import AccountButton from "./ui/AccountButton";
import {
	type Notification,
	NotificationsDropdown,
} from "./ui/NotificationsDropdown";
import { BodyText, PageTitle } from "./ui/Typography";
import ViewSelectorButton from "./ui/ViewSelectorButton";

interface HeaderProps {
	activeView: "map" | "list";
	onViewChange: (view: "map" | "list") => void;
	accessibility: "standard" | "colourblind";
	setAccessibility: (layer: "standard" | "colourblind") => void;
	onOpenNotificationReport: (reportId: Id<"reports">) => void;
}

export function Header({
	activeView,
	onViewChange,
	onOpenNotificationReport,
	accessibility,
	setAccessibility,
}: HeaderProps) {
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
			onOpenNotificationReport(notification.reportId as Id<"reports">);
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

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	return (
		<header className="flex flex-col sm:flex-row items-center justify-between p-4 border-b-3 border-border bg-background gap-4">
			<div className="flex flex-col w-full sm:w-auto">
				<PageTitle className="tracking-tight text-foreground">
					UrbanFix
				</PageTitle>
				<BodyText className="text-muted-foreground">
					Report and track infrastructure issues
				</BodyText>
			</div>

			<div className="flex items-center gap-4 ml-auto">
				<div className="flex rounded-md border-2 border-border overflow-hidden shadow-retro bg-background">
					<button
						onClick={() => onViewChange("map")}
						className={`flex items-center gap-2 px-5 py-2 font-medium transition-colors ${
							activeView === "map"
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "text-foreground hover:bg-muted"
						}`}
					>
						<MapIcon size={18} />
						Map
					</button>
					<div className="w-0.5 bg-foreground" />
					<button
						onClick={() => onViewChange("list")}
						className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${
							activeView === "list"
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "text-foreground hover:bg-muted"
						}`}
					>
						<List size={18} />
						List
					</button>
				</div>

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
				<AccountButton
					accessibility={accessibility}
					setAccessibility={setAccessibility}
				/>
			</div>
		</header>
	);
}
