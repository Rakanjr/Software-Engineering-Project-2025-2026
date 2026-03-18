import { api } from "@urban-fix/backend/convex/_generated/api";
import {
	CATEGORY_ICONS,
	CATEGORY_TYPES,
	type category_type,
} from "@urban-fix/config";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useErrorCatchingMutation } from "@/hooks/useErrorCatchingMutation";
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
	coords: { lat: number; lng: number; address?: string } | null;
	isLoading?: boolean;
	onClose: () => void;
}

export function ReportModal({ coords, isLoading, onClose }: ReportModalProps) {
	const [step, setStep] = useState<1 | 2>(1);
	const [isClosing, setIsClosing] = useState(false);

	const createReport = useErrorCatchingMutation(api.reports.createReport);

	const {
		register,
		handleSubmit,
		setValue,
		watch,
		trigger,
		setError,
		formState: { errors },
	} = useForm<ReportFormData>({
		defaultValues: { category: "", title: "", description: "" },
	});

	const selectedCategory = watch("category");

	const handleClose = () => {
		setIsClosing(true);
		setTimeout(() => {
			setIsClosing(false);
			onClose();
		}, 150);
	};

	const handleNext = async () => {
		const isStep1Valid = await trigger(["category", "title"]);
		if (isStep1Valid) setStep(2);
	};

	const onSubmit = async (data: ReportFormData) => {
		if (!coords) {
			setError("root", {
				type: "manual",
				message: "Location coordinates are missing.",
			});
			return;
		}

		createReport({
			category: data.category as category_type,
			title: data.title,
			description: data.description,
			latitude: coords.lat,
			longitude: coords.lng,
			address: coords.address,
		});
		handleClose();
	};

	return (
		<div
			className={`fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm duration-200 p-4 ${
				isClosing ? "animate-out fade-out" : "animate-in fade-in"
			}`}
			onClick={handleClose}
		>
			<div
				className={`w-full max-w-md bg-background border-2 border-border shadow-retro-big rounded-xl flex flex-col max-h-[90vh] duration-200 ${
					isClosing ? "animate-out zoom-out-95" : "animate-in zoom-in-95"
				}`}
				onClick={(e) => e.stopPropagation()}
			>
				<ReportModalHeader step={step} onClose={handleClose} />

				<div className="p-4 overflow-y-auto">
					<form
						id="report-form"
						onSubmit={handleSubmit(onSubmit)}
						className="space-y-6"
					>
						{errors.root && (
							<div className="p-3 mb-4 rounded-md border-2 border-destructive bg-destructive/10 text-destructive text-sm font-bold">
								{errors.root.message}
							</div>
						)}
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
										className="w-full p-3 rounded-md border-2 border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-border"
										placeholder="E.g., Pothole on Main St"
									/>
									{errors.title && (
										<p className="text-xs text-destructive font-bold">
											{errors.title.message}
										</p>
									)}
								</div>

								<LocationField coords={coords} isLoading={isLoading} />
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
										className="w-full p-3 rounded-md border-2 border-border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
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
