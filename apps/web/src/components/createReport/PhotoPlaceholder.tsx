import { Image as ImageIcon } from "lucide-react";

export function PhotoPlaceholder() {
	return (
		<div className="space-y-2 opacity-60">
			<label className="text-sm font-bold uppercase tracking-wider">
				Photo (Optional)
			</label>
			<div className="w-full p-6 border-2 border-dashed border-foreground rounded-md flex flex-col items-center justify-center gap-2 bg-muted/50 cursor-not-allowed">
				<ImageIcon className="w-8 h-8 text-muted-foreground" />
				<span className="text-sm font-semibold">Photo upload coming soon</span>
			</div>
		</div>
	);
}
