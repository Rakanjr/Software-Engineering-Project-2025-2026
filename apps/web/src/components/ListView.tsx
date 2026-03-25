import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import type {
	category_type,
	ReportDetailsType,
	status_type,
} from "@urban-fix/config";
import { useQuery } from "convex/react";
import {
	ArrowUp,
	Building,
	Calendar,
	ChevronDown,
	HelpCircle,
	MapPin,
	Search,
	Trash2,
	TriangleAlert,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useErrorCatchingMutation } from "@/hooks/useErrorCatchingMutation";
import { ReportDetailsModal } from "./ReportDetailsModal";

const CategoryIconMap: Record<category_type, React.ElementType> = {
	"Road/Path Hazard": TriangleAlert,
	Infrastructure: Building,
	Sanitation: Trash2,
	Other: HelpCircle,
};

type SortOrder = "latest" | "oldest";

export function ListView({
	currentCoords,
	pinnedCoords,
	isManagerView,
}: {
	currentCoords: { lat: number; lng: number } | null;
	pinnedCoords: { lat: number; lng: number } | null;
	isManagerView: boolean;
}) {
	const [searchQuery, setSearchQuery] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [activeReportId, setActiveReportId] = useState<Id<"reports"> | null>(
		null,
	);

	const [selectedStatuses, setSelectedStatuses] = useState<status_type[]>([]);
	const [sortOrder, setSortOrder] = useState<SortOrder>("latest");
	const [showFilterDropdown, setShowFilterDropdown] = useState(false);
	const [showSortDropdown, setShowSortDropdown] = useState(false);

	const filterRef = useRef<HTMLDivElement | null>(null);
	const sortRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(handler);
	}, [searchQuery]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Node;

			if (filterRef.current && !filterRef.current.contains(target)) {
				setShowFilterDropdown(false);
			}

			if (sortRef.current && !sortRef.current.contains(target)) {
				setShowSortDropdown(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	const toggleStatus = (status: status_type) => {
		setSelectedStatuses((prev) =>
			prev.includes(status)
				? prev.filter((s) => s !== status)
				: [...prev, status],
		);
	};

	const clearFilters = () => {
		setSelectedStatuses([]);
	};

	const queryResult = useQuery(api.reports.getPaginatedReportsForListView, {
		searchQuery: debouncedSearch || undefined,
		statuses: selectedStatuses.length > 0 ? selectedStatuses : undefined,
		sortOrder,
		userLat: pinnedCoords?.lat || currentCoords?.lat || undefined,
		userLng: pinnedCoords?.lng || currentCoords?.lng || undefined,
	});

	const reports = queryResult?.page;
	const activeReport = reports?.find((r) => r._id === activeReportId) || null;

	return (
		<div className="max-w-4xl mx-auto p-4 sm:p-6 w-full flex flex-col gap-6">
			<div className="flex flex-wrap items-center gap-3">
				<div className="relative flex items-center flex-1 min-w-[260px] border-2 border-border bg-background rounded-md shadow-retro overflow-hidden focus-within:ring-2 focus-within:ring-primary transition-all">
					<Search className="absolute left-4 text-muted-foreground w-5 h-5" />
					<input
						type="text"
						placeholder="Search issues by title, description, or location..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full py-4 pl-12 pr-4 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
					/>
				</div>

				<div ref={filterRef} className="relative">
					<button
						type="button"
						onClick={() => {
							setShowFilterDropdown((prev) => !prev);
							setShowSortDropdown(false);
						}}
						className="flex items-center gap-2 border-2 border-border bg-background rounded-md px-4 py-3 font-bold text-foreground shadow-retro transition-all hover:-translate-y-1 hover:shadow-retro-big"
					>
						Filter
						<ChevronDown className="w-4 h-4" />
					</button>

					{showFilterDropdown && (
						<div className="absolute right-0 top-full mt-2 w-56 border-2 border-border bg-background rounded-md shadow-retro-big z-20 overflow-hidden p-4">
							<div className="space-y-3">
								<label className="flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer">
									<input
										type="checkbox"
										checked={selectedStatuses.includes("Reported")}
										onChange={() => toggleStatus("Reported")}
										className="h-4 w-4"
									/>
									Reported
								</label>

								<label className="flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer">
									<input
										type="checkbox"
										checked={selectedStatuses.includes("In Progress")}
										onChange={() => toggleStatus("In Progress")}
										className="h-4 w-4"
									/>
									In Progress
								</label>

								<label className="flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer">
									<input
										type="checkbox"
										checked={selectedStatuses.includes("Resolved")}
										onChange={() => toggleStatus("Resolved")}
										className="h-4 w-4"
									/>
									Resolved
								</label>
							</div>

							<div className="mt-4 flex gap-2">
								<button
									type="button"
									onClick={clearFilters}
									className="flex-1 border-2 border-border rounded-md px-3 py-2 text-sm font-bold text-foreground hover:bg-accent transition-all"
								>
									Clear
								</button>
								<button
									type="button"
									onClick={() => setShowFilterDropdown(false)}
									className="flex-1 border-2 border-border rounded-md px-3 py-2 text-sm font-bold text-foreground hover:bg-accent transition-all"
								>
									Done
								</button>
							</div>
						</div>
					)}
				</div>

				<div ref={sortRef} className="relative">
					<button
						type="button"
						onClick={() => {
							setShowSortDropdown((prev) => !prev);
							setShowFilterDropdown(false);
						}}
						className="flex items-center gap-2 border-2 border-border bg-background rounded-md px-4 py-3 font-bold text-foreground shadow-retro transition-all hover:-translate-y-1 hover:shadow-retro-big"
					>
						Sort
						<ChevronDown className="w-4 h-4" />
					</button>

					{showSortDropdown && (
						<div className="absolute right-0 top-full mt-2 w-40 border-2 border-border bg-background rounded-md shadow-retro-big z-20 overflow-hidden">
							<button
								type="button"
								onClick={() => {
									setSortOrder("latest");
									setShowSortDropdown(false);
								}}
								className={`w-full text-left px-4 py-3 font-medium hover:bg-accent ${
									sortOrder === "latest" ? "bg-accent" : ""
								}`}
							>
								Latest
							</button>
							<button
								type="button"
								onClick={() => {
									setSortOrder("oldest");
									setShowSortDropdown(false);
								}}
								className={`w-full text-left px-4 py-3 font-medium hover:bg-accent ${
									sortOrder === "oldest" ? "bg-accent" : ""
								}`}
							>
								Oldest
							</button>
						</div>
					)}
				</div>
			</div>

			{queryResult === undefined && (
				<div className="flex justify-center p-12 font-bold text-muted-foreground animate-pulse">
					Loading reports...
				</div>
			)}

			{reports?.length === 0 && (
				<div className="flex justify-center p-12 border-2 border-dashed border-border rounded-md text-muted-foreground font-medium">
					No reports found matching your filters.
				</div>
			)}

			<div className="flex flex-col gap-4">
				{reports?.map((report) => (
					<ReportCard
						key={report._id}
						report={report}
						isManagerView={isManagerView}
						onClick={() => {
							if (!isManagerView) {
								setActiveReportId(report._id as Id<"reports">);
							}
						}}
					/>
				))}
			</div>

			<ReportDetailsModal
				activeReport={activeReport}
				onClose={() => setActiveReportId(null)}
			/>
		</div>
	);
}

function ReportCard({
	report,
	onClick,
	isManagerView,
}: {
	report: ReportDetailsType;
	onClick: () => void;
	isManagerView?: boolean;
}) {
	const date = new Date(report._creationTime).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
	});

	const toggleUpvote = useErrorCatchingMutation(api.reports.toggleUpvote);
	const CategoryIcon = CategoryIconMap[report.category as category_type];

	return (
		<div
			onClick={onClick}
			className={`flex flex-col sm:flex-row gap-4 p-4 border-2 border-border bg-background rounded-md shadow-sm transition-all ${
				!isManagerView
					? "hover:-translate-y-1 hover:shadow-retro-big hover:bg-muted cursor-pointer"
					: "cursor-default"
			}`}
		>
			<div className="w-full sm:w-32 h-32 bg-muted border-2 border-border rounded flex items-center justify-center shrink-0 overflow-hidden">
				{report.photo_url ? (
					<img
						src={report.photo_url}
						alt={report.title}
						className="w-full h-full object-cover"
					/>
				) : (
					<CategoryIcon className="w-8 h-8 text-muted-foreground opacity-50" />
				)}
			</div>

			<div className="flex-1 flex flex-col justify-between">
				<div>
					<h3 className="text-xl font-bold text-foreground mb-1 leading-tight">
						{report.title}
					</h3>
					<p className="text-muted-foreground text-sm line-clamp-2 mb-3">
						{report.description}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
					<span className="flex items-center gap-1 text-muted-foreground">
						<CategoryIcon className="w-3.5 h-3.5" />
						{report.category}
					</span>
					<span className="flex items-center gap-1">
						<MapPin className="w-3.5 h-3.5" />
						{report.address}
					</span>
					<span className="flex items-center gap-1">
						<Calendar className="w-3.5 h-3.5" />
						{date}
					</span>
				</div>

				<div className="mt-3">
					<span className="px-3 py-1 border-2 border-border rounded-full text-xs font-bold uppercase bg-secondary text-secondary-foreground">
						{report.status || "Reported"}
					</span>
				</div>
			</div>

			<button
				type="button"
				disabled={isManagerView}
				onClick={(e) => {
					e.stopPropagation();
					if (!isManagerView) {
						toggleUpvote({ reportId: report._id as Id<"reports"> });
					}
				}}
				className={`flex sm:flex-col items-center justify-center gap-1 border-2 border-border rounded-md px-4 py-2 sm:py-0 sm:w-16 transition-all group ${
					isManagerView
						? "opacity-60 cursor-default bg-background"
						: "hover:-translate-y-1 hover:shadow-retro-big cursor-pointer"
				} ${
					report.hasUpvoted && !isManagerView
						? "bg-primary text-primary-foreground shadow-retro hover:bg-primary/90"
						: "bg-background text-foreground hover:bg-accent"
				}`}
			>
				<ArrowUp
					className={`w-5 h-5 ${
						!isManagerView
							? "transition-transform group-hover:-translate-y-2"
							: ""
					}`}
				/>
				<span className="font-bold text-lg">{report.upvote_count || 0}</span>
			</button>
		</div>
	);
}
