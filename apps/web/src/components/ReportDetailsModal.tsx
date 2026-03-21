import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import type { ReportDetailsType } from "@urban-fix/config";
import { ArrowUp, Calendar, MapPin, User } from "lucide-react";
import { useEffect } from "react";
import { useErrorCatchingMutation } from "@/hooks/useErrorCatchingMutation";
import { ModalCloseButton } from "./ModalCloseButton";
import CommentsTest from "./ui/CommentsTest";

interface ReportDetailsModalProps {
	activeReport: ReportDetailsType | null;
	onClose: () => void;
}

export function ReportDetailsModal({
	activeReport,
	onClose,
}: ReportDetailsModalProps) {
	const toggleUpvote = useErrorCatchingMutation(api.reports.toggleUpvote);

	useEffect(() => {
		if (activeReport) {
			// prevent background scrolling when modal is open
			document.body.style.overflow = "hidden";
		} else {
			// restore scrolling if activeReport becomes null
			document.body.style.overflow = "unset";
		}

		// Cleanup function to ensure scrolling is restored when component unmounts
		return () => {
			document.body.style.overflow = "unset";
		};
	}, [activeReport]);

	if (!activeReport) return null;

	const hasUpvoted = activeReport.hasUpvoted;

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 p-4 backdrop-blur-sm"
			onClick={onClose}
		>
			<div
				className="w-full max-w-3xl rounded-xl border-2 border-border bg-background shadow-retro-big flex flex-col max-h-full overflow-hidden"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between border-b-2 border-border px-6 py-5 shrink-0">
					<h2 className="text-2xl font-black text-foreground">
						{activeReport.title}
					</h2>
					<ModalCloseButton
						onClose={onClose}
						ariaLabel="Close report details"
					/>
				</div>

				<div className="p-6 space-y-5 overflow-y-auto">
					{activeReport.photo_url && (
						<div className="flex justify-center w-full overflow-hidden rounded-lg border-2 border-border shadow-retro bg-muted/30 p-2">
							<img
								src={activeReport.photo_url}
								className="max-h-72 h-auto object-contain rounded-sm"
							/>
						</div>
					)}
					<div className="flex flex-wrap items-center gap-3 justify-between">
						<div className="flex flex-wrap gap-3">
							<span className="inline-flex items-center rounded-full border-2 border-border bg-accent px-4 py-1.5 text-sm font-black text-accent-foreground shadow-retro">
								{activeReport.status}
							</span>

							<span className="inline-flex items-center rounded-full border-2 border-border bg-accent px-4 py-1.5 text-sm font-black text-accent-foreground shadow-retro">
								{activeReport.category}
							</span>
						</div>

						<button
							type="button"
							onClick={(e) => {
								e.stopPropagation();
								toggleUpvote({ reportId: activeReport._id as Id<"reports"> });
							}}
							className={`flex items-center justify-center gap-2 border-2 border-border rounded-md px-4 py-2 transition-all hover:-translate-y-1 hover:shadow-retro-big cursor-pointer group ${
								hasUpvoted
									? "bg-primary text-primary-foreground shadow-retro hover:bg-primary/90"
									: "bg-background text-foreground hover:bg-accent"
							}`}
						>
							<ArrowUp className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
							<span className="font-bold">
								{activeReport.upvote_count || 0}
							</span>
						</button>
					</div>

					<div className="space-y-2">
						<h3 className="text-sm font-black uppercase tracking-wider text-foreground">
							Description
						</h3>
						<div className="rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro">
							<p className="text-sm leading-6 text-muted-foreground whitespace-pre-wrap">
								{activeReport.description || "No description provided."}
							</p>
						</div>
					</div>

					<div className="space-y-2">
						<div className="flex items-center gap-2">
							<MapPin className="h-4 w-4 text-foreground" />
							<h3 className="text-xs font-black tracking-wider text-foreground">
								Location
							</h3>
						</div>
						<p className="text-xs leading-6 text-muted-foreground">
							{activeReport.address || "Location details unavailable."}
						</p>
					</div>

					<div className="space-y-2">
						<div className="flex items-center gap-2">
							<Calendar className="h-4 w-4 text-foreground" />
							<h3 className="text-xs font-black tracking-wider text-foreground">
								Reported on
							</h3>
						</div>
						<p className="text-xs leading-6 text-muted-foreground">
							{new Date(activeReport.updated_at).toLocaleDateString()}
						</p>
					</div>

					<div className="space-y-2">
						<div className="flex items-center gap-2">
							<User className="h-4 w-4 text-foreground" />
							<h3 className="text-xs font-black tracking-wider text-foreground">
								Reported by
							</h3>
						</div>
						<p className="text-sm leading-6 text-muted-foreground">
							{activeReport.reporterName || "Unknown reporter"}
						</p>
					</div>

					{/* <div className="space-y-2">
						<Comments reportId={activeReport._id as Id<"reports">}/>
					</div> */}

					<div className="space-y-2">
						<CommentsTest reportId={activeReport._id as Id<"reports">}/>
					</div>
				</div>
			</div>
		</div>
	);
}
