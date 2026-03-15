import {
	CATEGORY_ICONS,
	CATEGORY_TYPES,
	type category_type,
} from "@urban-fix/config";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { CategorySelector } from "./createReport/CategorySelector";
import { LocationField } from "./createReport/LocationField";
import { PhotoPlaceholder } from "./createReport/PhotoPlaceholder";
import { ReportModalFooter } from "./createReport/ReportModalFooter";
import { ReportModalHeader } from "./createReport/ReportModalHeader";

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
		if (isStep1Valid) setStep(2); // only switch to step 2 when step 1 fields are complete
	};

	const onSubmit = (data: ReportFormData) => {
		console.log("Submitting report:", { ...data, coords });
		onClose();
	};

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200 p-4"
			onClick={onClose}
		>
			<div
				className="w-full max-w-md bg-background border-2 border-foreground shadow-retro-big rounded-xl flex flex-col max-h-[90vh]"
				onClick={(e) => e.stopPropagation()}
			>
				<ReportModalHeader step={step} onClose={onClose} />

				<div className="p-4 overflow-y-auto">
					<form
						id="report-form"
						onSubmit={handleSubmit(onSubmit)}
						className="space-y-6"
					>
						{step === 1 && (
							<div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
								<input
									type="hidden"
									{...register("category", {
										required: "Please select an issue type",
									})}
								/>
								<CategorySelector
									categories={CATEGORY_TYPES}
									categoryIcons={CATEGORY_ICONS}
									selectedCategory={selectedCategory}
									onSelect={(cat) =>
										setValue("category", cat, { shouldValidate: true })
									}
									error={errors.category?.message}
								/>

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

								<LocationField coords={coords} />
							</div>
						)}

						{step === 2 && (
							<div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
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

								<PhotoPlaceholder />
							</div>
						)}
					</form>
				</div>

				<ReportModalFooter
					step={step}
					onNext={handleNext}
					onBack={() => setStep(1)}
				/>
			</div>
		</div>
	);
}
