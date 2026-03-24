import { api } from "@urban-fix/backend/convex/_generated/api";
import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import {
	CATEGORY_ICONS,
	CATEGORY_TYPES,
	type category_type,
} from "@urban-fix/config";
import { useMutation } from "convex/react";
import { Mic, MicOff } from "lucide-react";
import { cacheSignal, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { CategorySelector } from "./createReport/CategorySelector";
import { LocationField } from "./createReport/LocationField";
import { PhotoUpload } from "./createReport/PhotoUpload";
import { ReportModalFooter } from "./createReport/ReportModalFooter";
import { ReportModalHeader } from "./createReport/ReportModalHeader";

interface ReportFormData {
	category: category_type | "";
	title: string;
	description: string;
	photo: File | null;
}

interface ReportModalProps {
	coords: { lat: number; lng: number; address?: string } | null;
	isLoading?: boolean;
	onClose: () => void;
}

export function ReportModal({ coords, isLoading, onClose }: ReportModalProps) {
	const [step, setStep] = useState<1 | 2>(1);
	const [isClosing, setIsClosing] = useState(false);

	const titleVoice = useSpeechToText();
	const descriptionVoice = useSpeechToText();

	const generateUploadUrl = useMutation(api.uploadFiles.generateUploadUrl);
	const createReport = useMutation(api.reports.createReport);

	const {
		register,
		handleSubmit,
		setValue,
		watch,
		trigger,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<ReportFormData>({
		defaultValues: { category: "", title: "", description: "", photo: null },
	});

	const selectedCategory = watch("category");
	const selectedPhoto = watch("photo");

	useEffect(() => {
		if (titleVoice.transcript) {
			setValue("title", titleVoice.transcript);
		}
	}, [titleVoice.transcript, setValue]);

	useEffect(() => {
		if (descriptionVoice.transcript) {
			setValue("description", descriptionVoice.transcript);
		}
	}, [descriptionVoice.transcript, setValue]);

	useEffect(() => {
		titleVoice.stopListening();
		descriptionVoice.stopListening();
	}, [step]);

	const handleClose = () => {
		titleVoice.stopListening();
		descriptionVoice.stopListening();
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

		try {
			let storageId: string | undefined;

			if (data.photo) {
				const postUrl = await generateUploadUrl();
				const result = await fetch(postUrl, {
					method: "POST",
					headers: { "Content-Type": data.photo.type },
					body: data.photo,
				});

				if (!result.ok) throw new Error("Failed to upload image");

				const json = await result.json();
				storageId = json.storageId;
			}

			await createReport({
				category: data.category as category_type,
				title: data.title,
				description: data.description,
				latitude: coords.lat,
				longitude: coords.lng,
				address: coords.address,
				photo_storage_id: storageId as Id<"_storage">,
			});

			handleClose();
		} catch (error) {
			console.error("Report submission failed:", error);
			setError("root", {
				type: "manual",
				message: "Failed to submit report. Please try again.",
			});
		}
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

								<div className="space-y-1">
									<div className="flex justify-between items-center">
										<label
											htmlFor="title"
											className="text-sm font-bold uppercase tracking-wider"
										>
											Issue Title <span className="text-destructive">*</span>
										</label>
										<button
											type="button"
											onClick={() =>
												titleVoice.isListening
													? titleVoice.stopListening()
													: titleVoice.startListening()
											}
											className="p-1 rounded-md border-2 border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-border"
										>
											{titleVoice.isListening ? (
												<Mic size={20} />
											) : (
												<MicOff size={20} />
											)}
										</button>
									</div>
									<input
										id="title"
										{...register("title", { required: "Title is required" })}
										value={watch("title")}
										onChange={(e) =>
											setValue("title", e.target.value, {
												shouldValidate: true,
											})
										}
										className="w-full p-3 rounded-md border-2 border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-border"
										placeholder="E.g., Pothole on Main St"
										disabled={isSubmitting}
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
								<div className="space-y-1">
									<div className="flex justify-between items-center">
										<label
											htmlFor="description"
											className="text-sm font-bold uppercase tracking-wider"
										>
											Description of the issue{" "}
											<span className="text-destructive">*</span>
										</label>
										<button
											type="button"
											onClick={() =>
												descriptionVoice.isListening
													? descriptionVoice.stopListening()
													: descriptionVoice.startListening()
											}
											className="p-1 rounded-md border-2 border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-border"
										>
											{descriptionVoice.isListening ? (
												<Mic size={20} />
											) : (
												<MicOff size={20} />
											)}
										</button>
									</div>
									<textarea
										id="description"
										rows={5}
										{...register("description", {
											required: "Description is required",
										})}
										value={watch("description")}
										onChange={(e) =>
											setValue("description", e.target.value, {
												shouldValidate: true,
											})
										}
										className="w-full p-3 rounded-md border-2 border-border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
										placeholder="Please provide details about the issue..."
										disabled={isSubmitting}
									/>
									{errors.description && (
										<p className="text-xs text-destructive font-bold">
											{errors.description.message}
										</p>
									)}
								</div>

								<PhotoUpload
									selectedFile={selectedPhoto}
									onFileSelect={(file) => setValue("photo", file)}
								/>
							</div>
						)}
					</form>
				</div>

				<ReportModalFooter
					step={step}
					onNext={handleNext}
					onBack={() => setStep(1)}
					isSubmitting={isSubmitting}
				/>
			</div>
		</div>
	);
}
