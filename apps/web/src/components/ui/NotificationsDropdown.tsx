import { useMemo, useState } from "react";

export type Notification = {
	id: string;
	reportId: string;
	title: string;
	message: string;
	time: string;
	createdAt: number;
	read: boolean;
};

interface NotificationsDropdownProps {
	notifications: Notification[];
	onNotificationClick: (notification: Notification) => void;
	onMarkAllAsRead: () => void;
}

export const TempNotifications: Notification[] = [
	{
		id: "1",
		reportId: "1",
		title: "New Issue Reported",
		message: "A new issue has been reported in your area.",
		time: "2nd Mar, 10:30",
		createdAt: Date.now(),
		read: false,
	},
	{
		id: "2",
		reportId: "2",
		title: "Issue Resolved",
		message: "An issue you reported has been resolved.",
		time: "1st Mar, 14:20",
		createdAt: Date.now() - 1000,
		read: false,
	},
];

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
							<div className="flex items-start gap-3">
								<div className="mt-1 shrink-0">
									{!notification.read ? (
										<div className="w-3 h-3 bg-destructive rounded-full" />
									) : (
										<div className="w-3 h-3 bg-muted rounded-full" />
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
