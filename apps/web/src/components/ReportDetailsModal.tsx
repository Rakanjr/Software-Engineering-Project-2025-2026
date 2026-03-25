import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import { type ReportDetailsType, STATUS_TYPES } from "@urban-fix/config";
import { ArrowUp, Calendar, MapPin, Trash2, User } from "lucide-react";
import { useEffect } from "react";
import { useErrorCatchingMutation } from "@/hooks/useErrorCatchingMutation";
import { useStatusState } from "@/hooks/useStatusState";
import { ModalCloseButton } from "./ModalCloseButton";
import CommentsTest from "./ui/CommentsTest";

interface ReportDetailsModalProps {
	activeReport: ReportDetailsType | null;
	onClose: () => void;
	isManagement?: boolean;
	onStatusChange?: (status: string) => void;
}

export function ReportDetailsModal({
	activeReport,
	onClose,
	isManagement = false,
	onStatusChange,
}: ReportDetailsModalProps) {
	const toggleUpvote = useErrorCatchingMutation(api.reports.toggleUpvote);
	const deleteReport = useErrorCatchingMutation(api.reports.deleteReport);

	const {
		selectedStatus,
		setSelectedStatus,
		isSaving,
		saveMessage,
		saveStatus,
		hasChanges,
	} = useStatusState({
		reportId: activeReport?._id as Id<"reports">,
		onStatusChange,
	});

	useEffect(() => {
		if (activeReport) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "unset";
		}
		return () => {
			document.body.style.overflow = "unset";
		};
	}, [activeReport]);

	if (!activeReport) return null;

	const hasUpvoted = activeReport.hasUpvoted;
	const isOwnedByCurrentUser = activeReport.isOwnedByCurrentUser;

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 p-4 backdrop-blur-sm"
			onClick={onClose}
		>
			<div
				className="w-full max-w-3xl rounded-xl border-2 border-border bg-background shadow-retro-big flex flex-col max-h-[90vh] overflow-hidden relative"
				onClick={(e) => e.stopPropagation()}
			>
				{/* Header */}
				<div className="flex items-center justify-between border-b-2 border-border px-6 py-5 shrink-0">
					<h2 className="text-2xl font-black text-foreground">
						{isManagement ? "Manage Issue" : "Report Details"}
					</h2>
					<ModalCloseButton
						onClose={onClose}
						ariaLabel="Close report details"
					/>
				</div>

				{/* Content Area */}
				<div className="p-6 space-y-6 overflow-y-auto">
					{activeReport.photo_url && (
						<div className="flex justify-center w-full overflow-hidden rounded-lg border-2 border-border shadow-retro bg-muted/30 p-2">
							<img
								src={activeReport.photo_url}
								className="max-h-72 h-auto object-contain rounded-sm"
								alt="Report"
							/>
						</div>
					)}

					<div className="space-y-4">
						<div className="space-y-1">
							<h3 className="text-2xl font-black text-foreground">
								{activeReport.title}
							</h3>
							<div className="flex flex-wrap gap-2 pt-1">
								<span className="rounded-full border-2 border-border bg-secondary px-3 py-1 text-xs font-bold uppercase">
									{activeReport.status}
								</span>
								<span className="rounded-full border-2 border-border bg-background px-3 py-1 text-xs font-bold uppercase">
									{activeReport.category}
								</span>
							</div>
						</div>

						{/* Action Buttons: Upvote and Delete */}
						<div className="flex items-center gap-3">
							<button
								type="button"
								disabled={isManagement}
								onClick={(e) => {
									e.stopPropagation();
									if (!isManagement) {
										toggleUpvote({
											reportId: activeReport._id as Id<"reports">,
										});
									}
								}}
								className={`flex items-center justify-center gap-2 border-2 border-border rounded-md px-4 py-2 transition-all group ${
									isManagement
										? "opacity-60 cursor-default bg-background"
										: "hover:-translate-y-1 hover:shadow-retro-big cursor-pointer"
								} ${
									hasUpvoted && !isManagement
										? "bg-primary text-primary-foreground shadow-retro"
										: "bg-background text-foreground hover:bg-accent"
								}`}
							>
								<ArrowUp
									className={`w-5 h-5 ${!isManagement ? "transition-transform group-hover:-translate-y-0.5" : ""}`}
								/>
								<span className="font-bold">
									{activeReport.upvote_count || 0}
								</span>
							</button>

							{isOwnedByCurrentUser && (
								<button
									type="button"
									onClick={async (e) => {
										e.stopPropagation();
										if (
											!window.confirm(
												"Are you sure you want to delete this report?",
											)
										)
											return;
										deleteReport({
											reportId: activeReport._id as Id<"reports">,
										});
										onClose();
									}}
									className="flex items-center justify-center gap-2 border-2 border-destructive rounded-md px-4 py-2 transition-all hover:-translate-y-1 hover:shadow-retro-big cursor-pointer bg-destructive text-destructive-foreground"
								>
									<Trash2 className="w-5 h-5" />
									<span className="font-bold">Delete</span>
								</button>
							)}
						</div>

						{isManagement && (
							<div className="space-y-3 pt-4 border-t-2 border-dashed border-border">
								<h3 className="text-base font-black text-foreground">
									Update Status
								</h3>
								<div className="grid grid-cols-2 gap-2">
									{STATUS_TYPES.map((status) => (
										<button
											key={status}
											type="button"
											onClick={(e) => {
												e.stopPropagation();
												setSelectedStatus(status);
											}}
											className={`rounded-lg border-2 px-4 py-2 text-sm font-black transition-colors ${
												selectedStatus === status
													? "bg-blue-600 text-white border-blue-600 shadow-retro"
													: "bg-white text-foreground border-border hover:bg-slate-100"
											}`}
										>
											{status}
										</button>
									))}
								</div>
								<button
									type="button"
									onClick={(e) => {
										e.stopPropagation();
										saveStatus();
									}}
									disabled={isSaving || !hasChanges}
									className={`w-full rounded-lg px-4 py-2 font-black text-white transition-all ${
										isSaving || !hasChanges
											? "bg-gray-400 cursor-not-allowed"
											: "bg-blue-600 hover:bg-blue-700 shadow-retro-big hover:-translate-y-0.5"
									}`}
								>
									{isSaving ? "Saving..." : "Save changes"}
								</button>
								{saveMessage && (
									<p className="text-sm font-medium text-center text-muted-foreground mt-2">
										{saveMessage}
									</p>
								)}
							</div>
						)}

						{/* Details Section */}
						<div className="space-y-4 pt-2">
							<div>
								<h3 className="text-sm font-black uppercase tracking-wider text-foreground mb-2">
									Description
								</h3>
								<div className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro">
									<p className="text-sm leading-6 text-muted-foreground whitespace-pre-wrap">
										{activeReport.description || "No description provided."}
									</p>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
								<div className="space-y-1">
									<div className="flex items-center gap-2">
										<MapPin className="h-4 w-4 text-foreground" />
										<span className="text-xs font-black uppercase">
											Location
										</span>
									</div>
									<p className="text-xs text-muted-foreground line-clamp-2">
										{activeReport.address || "Unavailable"}
									</p>
								</div>
								<div className="space-y-1">
									<div className="flex items-center gap-2">
										<Calendar className="h-4 w-4 text-foreground" />
										<span className="text-xs font-black uppercase">
											Reported
										</span>
									</div>
									<p className="text-xs text-muted-foreground">
										{new Date(activeReport.updated_at).toLocaleDateString()}
									</p>
								</div>
								<div className="space-y-1">
									<div className="flex items-center gap-2">
										<User className="h-4 w-4 text-foreground" />
										<span className="text-xs font-black uppercase">By</span>
									</div>
									<p className="text-xs text-muted-foreground truncate">
										{activeReport.reporterName || "Unknown"}
									</p>
								</div>
							</div>
						</div>
					</div>

					{/* Comments */}
					<div className="pt-4 border-t-2 border-border">
						<CommentsTest reportId={activeReport._id as Id<"reports">} />
					</div>
				</div>
			</div>
		</div>
	);
}
