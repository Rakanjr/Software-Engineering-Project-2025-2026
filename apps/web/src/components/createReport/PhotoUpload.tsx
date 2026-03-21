import { Image as ImageIcon } from "lucide-react";

interface PhotoUploadProps {
	selectedFile: File | null;
	onFileSelect: (file: File | null) => void;
}

export function PhotoUpload({ selectedFile, onFileSelect }: PhotoUploadProps) {
	return (
		<div className="space-y-2">
			<label className="text-sm font-bold uppercase tracking-wider">
				Photo (Optional)
			</label>
			<div className="relative w-full p-6 border-2 border-dashed border-border rounded-md flex flex-col items-center justify-center gap-2 bg-muted/50 hover:bg-muted transition-colors cursor-pointer overflow-hidden">
				<input
					type="file"
					accept="image/*"
					className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
					onChange={(e) => {
						const file = e.target.files?.[0] || null;
						onFileSelect(file);
					}}
				/>

				{selectedFile ? (
					<div className="relative w-full h-38 flex flex-col items-center justify-center">
						<img
							src={URL.createObjectURL(selectedFile)}
							alt="Upload preview"
							className="h-full w-full object-contain rounded-md"
						/>
						<span className="absolute -bottom-2 text-xs font-bold text-primary truncate max-w-[80%] bg-background/90 px-2 py-1 rounded-md shadow-sm z-20 pointer-events-none">
							{selectedFile.name}
						</span>
					</div>
				) : (
					<>
						<ImageIcon className="w-8 h-8 text-muted-foreground" />
						<span className="text-sm font-semibold text-muted-foreground">
							Click to add a photo
						</span>
					</>
				)}
			</div>
		</div>
	);
}
