import type { category_type } from "@urban-fix/config";
import {
	ArrowLeft,
	ArrowRight,
	Building,
	HelpCircle,
	Image as ImageIcon,
	MapPin,
	Trash2,
	TriangleAlert,
	X,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";

const CATEGORY_TYPES = [
	"Road/Path Hazard",
	"Infrastructure",
	"Sanitation",
	"Other",
] as const;

const CATEGORY_ICONS: Record<category_type, React.ElementType> = {
	"Road/Path Hazard": TriangleAlert,
	Infrastructure: Building,
	Sanitation: Trash2,
	Other: HelpCircle,
};

interface ReportFormData {
	category: category_type | "";
	title: string;
	description: string;
}

interface ReportModalProps {
	coords: { lat: number; lng: number } | null;
	onClose: () => void;
}

export function ReportModal({ coords, onClose }: ReportModalProps) {
	const [step, setStep] = useState<1 | 2>(1);

	const {
		register,
		handleSubmit,
		setValue,
		watch,
		trigger,
		formState: { errors },
	} = useForm<ReportFormData>({
		defaultValues: { category: "", title: "", description: "" },
	});

	const selectedCategory = watch("category");

	const handleNext = async () => {
		const isStep1Valid = await trigger(["category", "title"]);
		if (isStep1Valid) setStep(2);
	};

	const onSubmit = (data: ReportFormData) => {
		console.log("Submitting report:", { ...data, coords });
		onClose();
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200 p-4">
			<div className="w-full max-w-md bg-background border-2 border-foreground shadow-retro-big rounded-xl flex flex-col max-h-[90vh]">
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b-2 border-foreground shrink-0">
					<div>
						<h2 className="text-xl font-bold">Create Report</h2>
						<p className="text-sm font-semibold text-muted-foreground">
							Step {step} of 2
						</p>
					</div>
					<button
						onClick={onClose}
						className="p-1 border-2 border-transparent rounded-md hover:border-foreground transition-colors cursor-pointer"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				{/* Scrollable Form Body */}
				<div className="p-4 overflow-y-auto">
					<form
						id="report-form"
						onSubmit={handleSubmit(onSubmit)}
						className="space-y-6"
					>
						{step === 1 && (
							<div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
								{/* Issue Type Section */}
								<div className="space-y-3">
									<label className="text-sm font-bold uppercase tracking-wider">
										Issue Type <span className="text-destructive">*</span>
									</label>
									<input
										type="hidden"
										{...register("category", {
											required: "Please select an issue type",
										})}
									/>
									<div className="grid grid-cols-2 gap-3">
										{CATEGORY_TYPES.map((cat) => {
											const Icon = CATEGORY_ICONS[cat];
											const isSelected = selectedCategory === cat;
											return (
												<button
													type="button"
													key={cat}
													onClick={() =>
														setValue("category", cat, { shouldValidate: true })
													}
													className={cn(
														"flex flex-col items-center gap-2 p-3 rounded-lg border-2 border-foreground transition-all",
														isSelected
															? "bg-primary text-primary-foreground shadow-retro translate-y-0.5"
															: "bg-background hover:bg-muted",
													)}
												>
													<Icon className="w-6 h-6" />
													<span className="text-xs font-bold text-center">
														{cat}
													</span>
												</button>
											);
										})}
									</div>
									{errors.category && (
										<p className="text-xs text-destructive font-bold">
											{errors.category.message}
										</p>
									)}
								</div>

								{/* Title Section */}
								<div className="space-y-2">
									<label
										htmlFor="title"
										className="text-sm font-bold uppercase tracking-wider"
									>
										Issue Title <span className="text-destructive">*</span>
									</label>
									<input
										id="title"
										{...register("title", { required: "Title is required" })}
										className="w-full p-3 rounded-md border-2 border-foreground bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-foreground"
										placeholder="E.g., Pothole on Main St"
									/>
									{errors.title && (
										<p className="text-xs text-destructive font-bold">
											{errors.title.message}
										</p>
									)}
								</div>

								{/* Location Section */}
								<div className="space-y-2">
									<label className="text-sm font-bold uppercase tracking-wider">
										Location
									</label>
									<div className="flex flex-col gap-1">
										<div className="flex items-center gap-3 p-3 rounded-md border-2 border-foreground bg-secondary/50">
											<MapPin className="w-5 h-5 text-blue-600 shrink-0" />
											<span className="font-semibold text-sm truncate flex-1">
												{coords ? "Current Location" : "Location not captured"}
											</span>
										</div>
										<span className="text-xs text-muted-foreground font-semibold">
											{coords
												? "Location automatically captured"
												: "Please pinpoint the issue on the map"}
										</span>
									</div>
								</div>
							</div>
						)}

						{step === 2 && (
							<div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
								{/* Description Section */}
								<div className="space-y-2">
									<label
										htmlFor="description"
										className="text-sm font-bold uppercase tracking-wider"
									>
										Description of the issue{" "}
										<span className="text-destructive">*</span>
									</label>
									<textarea
										id="description"
										rows={5}
										{...register("description", {
											required: "Description is required",
										})}
										className="w-full p-3 rounded-md border-2 border-foreground bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
										placeholder="Please provide details about the issue..."
									/>
									{errors.description && (
										<p className="text-xs text-destructive font-bold">
											{errors.description.message}
										</p>
									)}
								</div>

								{/* Photo Placeholder */}
								<div className="space-y-2 opacity-60">
									<label className="text-sm font-bold uppercase tracking-wider">
										Photo (Optional)
									</label>
									<div className="w-full p-6 border-2 border-dashed border-foreground rounded-md flex flex-col items-center justify-center gap-2 bg-muted/50 cursor-not-allowed">
										<ImageIcon className="w-8 h-8 text-muted-foreground" />
										<span className="text-sm font-semibold">
											Photo upload coming soon
										</span>
									</div>
								</div>
							</div>
						)}
					</form>
				</div>

				{/* Footer Actions */}
				<div className="p-4 border-t-2 border-foreground bg-muted shrink-0 rounded-b-lg flex justify-between gap-4">
					{step === 1 ? (
						<button
							type="button"
							onClick={handleNext}
							className="w-full flex items-center justify-center gap-2 p-3 font-bold bg-primary text-primary-foreground border-2 border-foreground rounded-md shadow-retro hover:translate-y-[2px] hover:shadow-none transition-all"
						>
							Next Step
							<ArrowRight className="w-5 h-5" />
						</button>
					) : (
						<>
							<button
								type="button"
								onClick={() => setStep(1)}
								className="flex-1 flex items-center justify-center gap-2 p-3 font-bold bg-background text-foreground border-2 border-foreground rounded-md hover:bg-accent transition-colors"
							>
								<ArrowLeft className="w-5 h-5" />
								Back
							</button>
							<button
								type="submit"
								form="report-form"
								className="flex-1 flex items-center justify-center gap-2 p-3 font-bold bg-primary text-primary-foreground border-2 border-foreground rounded-md shadow-retro hover:translate-y-[2px] hover:shadow-none transition-all"
							>
								Submit Report
							</button>
						</>
					)}
				</div>
			</div>
		</div>
	);
}
