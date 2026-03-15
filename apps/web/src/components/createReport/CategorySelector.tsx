import type { category_type } from "@urban-fix/config";
import { Building, HelpCircle, Trash2, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ElementType> = {
	TriangleAlert,
	Building,
	Trash2,
	HelpCircle,
};

interface CategorySelectorProps {
	categories: readonly category_type[];
	categoryIcons: Record<category_type, string>;
	selectedCategory: category_type | "";
	onSelect: (category: category_type) => void;
	error?: string;
}

export function CategorySelector({
	categories,
	categoryIcons,
	selectedCategory,
	onSelect,
	error,
}: CategorySelectorProps) {
	return (
		<div className="space-y-3">
			<label className="text-sm font-bold uppercase tracking-wider">
				Issue Type <span className="text-destructive">*</span>
			</label>
			<div className="grid grid-cols-2 gap-3">
				{categories.map((cat) => {
					const Icon = iconMap[categoryIcons[cat]];
					const isSelected = selectedCategory === cat;
					return (
						<button
							type="button"
							key={cat}
							onClick={() => onSelect(cat)}
							className={cn(
								"flex flex-col items-center gap-2 p-3 rounded-lg border-2 border-foreground transition-all",
								isSelected
									? "bg-primary text-primary-foreground shadow-retro translate-y-0.5"
									: "bg-background hover:bg-muted",
							)}
						>
							<Icon className="w-6 h-6" />
							<span className="text-xs font-bold text-center">{cat}</span>
						</button>
					);
				})}
			</div>
			{error && <p className="text-xs text-destructive font-bold">{error}</p>}
		</div>
	);
}
