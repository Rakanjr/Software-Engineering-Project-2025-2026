import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import type { category_type, ReportDetailsType } from "@urban-fix/config";
import { useQuery } from "convex/react";
import {
	ArrowUp,
	Building,
	Calendar,
	HelpCircle,
	MapPin,
	Search,
	Trash2,
	TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useErrorCatchingMutation } from "@/hooks/useErrorCatchingMutation";
import { ReportDetailsModal } from "./ReportDetailsModal";

const CategoryIconMap: Record<category_type, React.ElementType> = {
	"Road/Path Hazard": TriangleAlert,
	Infrastructure: Building,
	Sanitation: Trash2,
	Other: HelpCircle,
};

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

	// debounce the search input to avoid spamming the database on every keystroke
	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(handler);
	}, [searchQuery]);

	const queryResult = useQuery(api.reports.getPaginatedReportsForListView, {
		searchQuery: debouncedSearch || undefined,
		userLat: pinnedCoords?.lat || currentCoords?.lat || undefined,
		userLng: pinnedCoords?.lng || currentCoords?.lng || undefined,
	});

	const reports = queryResult?.page;

	const activeReport = reports?.find((r) => r._id === activeReportId) || null;

	return (
		<div className="max-w-4xl mx-auto p-4 sm:p-6 w-full flex flex-col gap-6">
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

			{reports?.length === 0 && (
				<div className="flex justify-center p-12 border-2 border-dashed border-border rounded-md text-muted-foreground font-medium">
					No reports found matching your search.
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
                !isManagerView ? "hover:-translate-y-1 hover:shadow-retro-big hover:bg-muted cursor-pointer" : ""}`}>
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
                <ArrowUp className={`w-5 h-5 ${!isManagerView && "transition-transform group-hover:-translate-y-2"}`} />
                <span className="font-bold text-lg">{report.upvote_count || 0}</span>
            </button>
        </div>
    );
}
