import type { ReportWithLocationType } from "@urban-fix/config";
import { CATEGORY_ICONS } from "@urban-fix/config";
import {
	Building,
	HelpCircle,
	MapPin,
	Trash2,
	TriangleAlert,
} from "lucide-react";
import { Marker } from "react-map-gl/maplibre";

const iconMap: Record<string, React.ElementType> = {
	TriangleAlert,
	Building,
	Trash2,
	HelpCircle,
};

interface ReportMarkersProps {
	reports: ReportWithLocationType[];
	onReportHover?: (report: ReportWithLocationType | null) => void;
	onReportClick?: (report: ReportWithLocationType) => void;
}

export function ReportMarkers({ 
	reports,
	onReportHover,
	onReportClick,
 }: ReportMarkersProps) {
	return (
		<>
			{reports.map((report) => {
				const iconName = CATEGORY_ICONS[report.category];
				const IconComponent = iconMap[iconName] || MapPin;

				return (
					<Marker
						key={report._id}
						latitude={report.latitude}
						longitude={report.longitude}
						anchor="bottom"
						onClick={(e) => {
							e.originalEvent.stopPropagation();
							onReportClick?.(report);
						}}
					>
						<div className="relative cursor-pointer group after:absolute after:-inset-2 after:content-['']"
						     onMouseEnter={() => onReportHover?.(report)}
							 onMouseLeave={() => onReportHover?.(null)}
						>
							<div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border bg-background shadow-retro transition-transform group-hover:-translate-y-1 group-hover:bg-accent group-hover:shadow-retro-big">
								<IconComponent className="h-5 w-5 text-foreground group-hover:text-accent-foreground" />
							</div>
						</div>
					</Marker>
				);
			})}
		</>
	);
}
