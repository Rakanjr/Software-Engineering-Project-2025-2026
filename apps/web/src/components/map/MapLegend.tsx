import { CATEGORY_ICONS, CATEGORY_TYPES } from "@urban-fix/config";
import { Building, HelpCircle, Trash2, TriangleAlert } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
	TriangleAlert,
	Building,
	Trash2,
	HelpCircle,
};

export function MapLegend() {
	return (
		<div className="absolute bottom-10 left-4 z-10 rounded-md bg-background p-3 shadow-retro border-2 border-border flex flex-col gap-3">
			<h3 className="text-xs font-black text-foreground uppercase tracking-wider border-b-2 border-border pb-2">
				Issue Types
			</h3>
			<div className="flex flex-col gap-2">
				{CATEGORY_TYPES.map((category) => {
					const Icon = iconMap[CATEGORY_ICONS[category]];
					return (
						<div
							key={category}
							className="flex items-center gap-2 text-foreground"
						>
							{Icon && <Icon className="h-4 w-4" />}
							<span className="text-sm font-bold">{category}</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}
