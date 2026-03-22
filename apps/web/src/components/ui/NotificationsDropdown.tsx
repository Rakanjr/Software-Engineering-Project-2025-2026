import { Activity, Info, MessageCircle, Reply, ThumbsUp } from "lucide-react";
import { useMemo, useState } from "react";

export type Notification = {
	id: string;
	reportId: string;
	title: string;
	message: string;
	time: string;
	createdAt: number;
	read: boolean;
	type?: string;
};

interface NotificationsDropdownProps {
	notifications: Notification[];
	onNotificationClick: (notification: Notification) => void;
	onMarkAllAsRead: () => void;
}

const getNotificationIcon = (type?: string, isRead?: boolean) => {
	const colorClass = isRead ? "text-muted-foreground/60" : "text-foreground";
	switch (type) {
		case "NEW_UPVOTE":
			return <ThumbsUp size={16} className={colorClass} />;
		case "NEW_COMMENT":
			return <MessageCircle size={16} className={colorClass} />;
		case "NEW_REPLY":
			return <Reply size={16} className={colorClass} />;
		case "STATUS_UPDATE":
			return <Activity size={16} className={colorClass} />;
		default:
			return <Info size={16} className={colorClass} />;
	}
};

export function NotificationsDropdown({
	notifications,
	onNotificationClick,
	onMarkAllAsRead,
}: NotificationsDropdownProps) {
	const [filter, setFilter] = useState<"all" | "unread">("all");

	const filteredNotifications = useMemo(() => {
		if (filter === "unread") {
			return notifications.filter((notification) => !notification.read);
		}
		return notifications;
	}, [notifications, filter]);

	return (
		<div className="w-80 rounded-lg border-2 border-border bg-background shadow-retro overflow-hidden">
			<div className="border-b-2 border-border px-4 py-3 flex items-center justify-between gap-3">
				<h2 className="text-lg font-semibold text-foreground">Notifications</h2>

				<div className="flex items-center rounded-md border-2 border-border overflow-hidden bg-background">
					<button
						onClick={() => setFilter("all")}
						className={`px-3 py-1 text-sm font-medium transition-colors ${
							filter === "all"
								? "bg-primary text-primary-foreground"
								: "text-foreground hover:bg-muted"
						}`}
					>
						All
					</button>
					<div className="w-px self-stretch bg-border" />
					<button
						onClick={() => setFilter("unread")}
						className={`px-3 py-1 text-sm font-medium transition-colors ${
							filter === "unread"
								? "bg-primary text-primary-foreground"
								: "text-foreground hover:bg-muted"
						}`}
					>
						Unread
					</button>
				</div>
			</div>

			<div className="max-h-[252px] overflow-y-auto">
				{filteredNotifications.length === 0 ? (
					<div className="px-4 py-6 text-sm text-muted-foreground text-center">
						{filter === "unread"
							? "No unread notifications"
							: "No notifications"}
					</div>
				) : (
					filteredNotifications.map((notification) => (
						<button
							key={notification.id}
							onClick={() => onNotificationClick(notification)}
							className={`w-full border-b border-border px-4 py-4 text-left hover:bg-muted/60 transition-colors ${
								!notification.read ? "bg-muted/40" : "bg-background"
							}`}
						>
							<div className="flex items-start gap-4">
								<div className="mt-0.5 shrink-0 relative flex items-center justify-center w-8 h-8 rounded-full bg-muted/40 shadow-sm border border-border/50">
									{getNotificationIcon(notification.type, notification.read)}
									{!notification.read && (
										<div className="absolute top-0 right-0 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-background" />
									)}
								</div>

								<div className="min-w-0 flex-1">
									<p className="font-medium text-foreground">
										{notification.title}
									</p>
									<p className="text-sm text-muted-foreground break-words">
										{notification.message}
									</p>
									<p className="text-xs text-muted-foreground mt-1">
										{notification.time}
									</p>
								</div>
							</div>
						</button>
					))
				)}
			</div>

			{notifications.length > 0 && (
				<button
					onClick={onMarkAllAsRead}
					className="w-full text-center py-3 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
				>
					Mark all as read
				</button>
			)}
		</div>
	);
}
