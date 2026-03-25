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
import { useEffect, useMemo, useRef, useState } from "react";
import { useErrorCatchingMutation } from "@/hooks/useErrorCatchingMutation";
import { ReportDetailsModal } from "./ReportDetailsModal";

const CategoryIconMap: Record<category_type, React.ElementType> = {
	"Road/Path Hazard": TriangleAlert,
	Infrastructure: Building,
	Sanitation: Trash2,
	Other: HelpCircle,
};

type SortOption = "latest" | "oldest";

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
	const [statusOverrides, setStatusOverrides] = useState<
		Record<string, status_type>
	>({});

	const [sortOption, setSortOption] = useState<SortOption>("latest");
	const [selectedStatuses, setSelectedStatuses] = useState<status_type[]>([]);
	const [showSortDropdown, setShowSortDropdown] = useState(false);
	const [showFilterDropdown, setShowFilterDropdown] = useState(false);

	const sortRef = useRef<HTMLDivElement | null>(null);
	const filterRef = useRef<HTMLDivElement | null>(null);

	// debounce the search input to avoid spamming the database on every keystroke
	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(handler);
	}, [searchQuery]);

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			const target = event.target as Node;

			if (sortRef.current && !sortRef.current.contains(target)) {
				setShowSortDropdown(false);
			}

			if (filterRef.current && !filterRef.current.contains(target)) {
				setShowFilterDropdown(false);
			}
		}

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	function toggleStatusFilter(status: status_type) {
		setSelectedStatuses((prev) =>
			prev.includes(status)
				? prev.filter((s) => s !== status)
				: [...prev, status],
		);
	}

	const queryResult = useQuery(api.reports.getPaginatedReportsForListView, {
		searchQuery: debouncedSearch || undefined,
		userLat: pinnedCoords?.lat || currentCoords?.lat || undefined,
		userLng: pinnedCoords?.lng || currentCoords?.lng || undefined,
	});

	// statusOverrides are kept until manually changed by manager (or refresh)
	// debounce the search input to avoid spamming the database on every keystroke
	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);
		return () => clearTimeout(handler);
	}, [searchQuery]);

	const reportsWithOverrides = useMemo(() => {
		const reports = queryResult?.page ?? [];
		return reports.map((report) =>
			statusOverrides[report._id]
				? { ...report, status: statusOverrides[report._id] }
				: report,
		);
	}, [queryResult?.page, statusOverrides]);

	const displayedReports = useMemo(() => {
		let filtered = [...reportsWithOverrides];

		if (selectedStatuses.length > 0) {
			filtered = filtered.filter((report) =>
				selectedStatuses.includes((report.status || "Reported") as status_type),
			);
		}

		filtered.sort((a, b) => {
			if (sortOption === "latest") {
				return b._creationTime - a._creationTime;
			}
			return a._creationTime - b._creationTime;
		});

		return filtered;
	}, [reportsWithOverrides, selectedStatuses, sortOption]);

	const activeReport =
		reportsWithOverrides?.find((r) => r._id === activeReportId) || null;

	return (
		<div className="max-w-4xl mx-auto p-4 sm:p-6 w-full flex flex-col gap-6">
			<div className="flex justify-end">
				<div className="flex items-center gap-3">
					<div ref={filterRef} className="relative">
						<button
							type="button"
							onClick={() => {
								setShowFilterDropdown((prev) => !prev);
								setShowSortDropdown(false);
							}}
							className="flex items-center gap-2 px-4 py-2 border-2 border-border bg-background rounded-md shadow-retro hover:bg-muted transition-all"
						>
							<span className="font-medium">
								Filter
								{selectedStatuses.length > 0
									? ` (${selectedStatuses.length})`
									: ""}
							</span>
							<ChevronDown className="w-4 h-4" />
						</button>

						{showFilterDropdown && (
							<div className="absolute right-0 mt-2 w-52 border-2 border-border bg-background rounded-md shadow-retro-big overflow-hidden z-20">
								<div className="px-4 py-3 border-b-2 border-border font-bold">
									Filter by status
								</div>

								{(["Reported", "In Progress", "Resolved"] as const).map(
									(status) => (
										<label
											key={status}
											className="flex items-center gap-3 px-4 py-3 hover:bg-muted cursor-pointer"
										>
											<input
												type="checkbox"
												checked={selectedStatuses.includes(status)}
												onChange={() => toggleStatusFilter(status)}
												className="w-4 h-4"
											/>
											<span>{status}</span>
										</label>
									),
								)}

								<div className="border-t-2 border-border p-2">
									<button
										type="button"
										onClick={() => setSelectedStatuses([])}
										className="w-full text-left px-2 py-2 rounded hover:bg-muted"
									>
										Clear filters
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
							className="flex items-center gap-2 px-4 py-2 border-2 border-border bg-background rounded-md shadow-retro hover:bg-muted transition-all"
						>
							<span className="font-medium">Sort</span>
							<ChevronDown className="w-4 h-4" />
						</button>

						{showSortDropdown && (
							<div className="absolute right-0 mt-2 w-40 border-2 border-border bg-background rounded-md shadow-retro-big overflow-hidden z-20">
								<button
									type="button"
									onClick={() => {
										setSortOption("latest");
										setShowSortDropdown(false);
									}}
									className={`w-full text-left px-4 py-3 hover:bg-muted transition-all ${
										sortOption === "latest" ? "bg-muted font-bold" : ""
									}`}
								>
									Latest
								</button>
								<button
									type="button"
									onClick={() => {
										setSortOption("oldest");
										setShowSortDropdown(false);
									}}
									className={`w-full text-left px-4 py-3 hover:bg-muted transition-all ${
										sortOption === "oldest" ? "bg-muted font-bold" : ""
									}`}
								>
									Oldest
								</button>
							</div>
						)}
					</div>
				</div>
			</div>

			<div className="relative flex items-center w-full border-2 border-border bg-background rounded-md shadow-retro overflow-hidden focus-within:ring-2 focus-within:ring-primary transition-all">
				<Search className="absolute left-4 text-muted-foreground w-5 h-5" />
				<input
					type="text"
					placeholder="Search issues by title, description, or location..."
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
					className="w-full py-4 pl-12 pr-4 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
				/>
			</div>

			{queryResult === undefined && (
				<div className="flex justify-center p-12 font-bold text-muted-foreground animate-pulse">
					Loading reports...
				</div>
			)}

			{displayedReports.length === 0 && queryResult !== undefined && (
				<div className="flex justify-center p-12 border-2 border-dashed border-border rounded-md text-muted-foreground font-medium">
					No reports found matching your search or filters.
				</div>
			)}

			<div className="flex flex-col gap-4">
				{displayedReports.map((report) => (
					<ReportCard
						key={report._id}
						report={report as ReportDetailsType}
						isManagerView={isManagerView}
						onClick={() => {
							setActiveReportId(report._id as Id<"reports">);
						}}
					/>
				))}
			</div>

			<ReportDetailsModal
				activeReport={activeReport}
				onClose={() => setActiveReportId(null)}
				isManagement={isManagerView}
				onStatusChange={(status) => {
					if (!activeReport) return;
					setStatusOverrides((prev) => ({
						...prev,
						[activeReport._id]: status as status_type,
					}));
				}}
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
			className={`flex flex-col sm:flex-row gap-4 p-4 border-2 border-border bg-background rounded-md shadow-sm transition-all hover:-translate-y-1 hover:shadow-retro-big hover:bg-muted cursor-pointer`}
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
						{(report.status || "reported").replace(/\b\w/g, (l) =>
							l.toUpperCase(),
						)}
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
					className={`w-5 h-5 ${!isManagerView ? "transition-transform group-hover:-translate-y-2" : ""}`}
				/>
				<span className="font-bold text-lg">{report.upvote_count || 0}</span>
			</button>
		</div>
	);
}
