import type { Id } from "@urban-fix/backend/convex/_generated/dataModel";
import { MoreHorizontal, Reply, Trash2 } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { useCommentsState } from "@/hooks/useCommentsState";
import DropDown from "./dropdown";

type CommentType = {
	id: string;
	text: string;
	createdAt: number;
	replies: CommentType[];
	authorName?: string;
};

const splitRepliesById = (allComments: any[]) => {
	const commentMap: Record<string, CommentType> = {};
	const rootNodes: CommentType[] = [];

	for (const comment of allComments) {
		commentMap[comment._id] = {
			...comment,
			id: comment._id,
			replies: [],
		};
	}

	for (const comment of allComments) {
		const node = commentMap[comment._id];

		if (comment.parentId) {
			const parent = commentMap[comment.parentId];
			if (parent) {
				parent.replies.push(node);
			}
		} else {
			rootNodes.push(node);
		}
	}
	return rootNodes;
};

function CommentsTest({ reportId }: { reportId: Id<"reports"> }) {
	const [replyToId, setReplyToId] = useState<string | null>(null);

	const { text, setText, comments, removeComment, addComments, calculateTime } =
		useCommentsState({ reportId });

	const [openDropDownComment, setOpenDropDownComment] = useState<string | null>(
		null,
	);
	const [closingDropDownComment, setClosingDropDownComment] = useState<
		string | null
	>(null);

	const closeDropdown = useCallback(() => {
		if (openDropDownComment) {
			setClosingDropDownComment(openDropDownComment);
			setOpenDropDownComment(null);
			setTimeout(() => {
				setClosingDropDownComment(null);
			}, 200);
		}
	}, [openDropDownComment]);

	const toggleDropdown = (id: string, e: React.MouseEvent) => {
		e.stopPropagation();
		if (openDropDownComment === id) {
			closeDropdown();
		} else {
			setOpenDropDownComment(id);
			setClosingDropDownComment(null);
		}
	};

	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			if (
				target.closest(".comment-dropdown") ||
				target.closest(".comment-dropdown-trigger")
			) {
				return;
			}
			closeDropdown();
		};

		if (openDropDownComment !== null) {
			document.addEventListener("mousedown", handleClickOutside);
		}
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [openDropDownComment, closeDropdown]);

	const nestedComments = splitRepliesById(comments);
	const handleKeyDown = async (
		event: React.KeyboardEvent<HTMLInputElement>,
	) => {
		if (event.key === "Enter") {
			await addComments(
				text,
				replyToId ? (replyToId as Id<"comments">) : undefined,
			);

			setReplyToId(null);
			setText("");
		}
	};

	const RenderComment = ({
		comment,
		level = 0,
	}: {
		comment: CommentType;
		level?: number;
	}) => (
		<div className={level > 0 ? "ml-6 mt-3 border-l-2 border-border pl-4" : ""}>
			<div className="relative rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro">
				<div className="relative">
					<div className="flex items-start justify-between gap-3">
						<div className="flex-1">
							<div className="flex items-center gap-2 mb-2">
								<div className="flex shrink-0 items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground font-bold text-xs border border-border">
									{comment.authorName
										? comment.authorName.charAt(0).toUpperCase()
										: "?"}
								</div>
								<div className="font-bold text-sm text-foreground">
									{comment.authorName || "Unknown user"}
								</div>
								<div className="text-muted-foreground text-xs">
									• {calculateTime(comment.createdAt)}
								</div>
							</div>
							<div className="text-foreground text-sm leading-relaxed">
								{comment.text}
							</div>
						</div>

						<button
							type="button"
							onClick={(e) => toggleDropdown(comment.id, e)}
							className="comment-dropdown-trigger text-sm p-2 rounded-md hover:bg-muted transition-colors"
						>
							<MoreHorizontal className="h-5 w-5 text-muted-foreground" />
						</button>
					</div>

					{(openDropDownComment === comment.id ||
						closingDropDownComment === comment.id) && (
						<div className="comment-dropdown absolute right-0 top-8 z-50">
							<DropDown
								className={`right-0 left-auto w-44 bg-background text-foreground rounded-xl border-2 border-border shadow-retro p-1 origin-top-right ${
									closingDropDownComment === comment.id
										? "animate-out fade-out zoom-out duration-200"
										: "animate-in fade-in zoom-in duration-200"
								}`}
								itemClassName="px-3 py-2 text-sm font-bold text-foreground hover:bg-muted rounded-md transition-colors"
								data={[
									{
										label: "Reply",
										icon: <Reply className="h-4 w-4 mr-2" />,
									},
									{
										label: "Delete",
										icon: <Trash2 className="h-4 w-4 mr-2" />,
										danger: true,
									},
								]}
								onSelect={async (item) => {
									if (item.label === "Reply") {
										setReplyToId(comment.id as Id<"comments">);
										closeDropdown();
									} else if (item.label === "Delete") {
										await removeComment(comment.id as Id<"comments">);
										closeDropdown();
									}
								}}
							/>
						</div>
					)}
				</div>
			</div>

			{comment.replies.length > 0 && (
				<div className="mt-2 flex flex-col gap-2">
					{comment.replies.map((reply) => (
						<RenderComment key={reply.id} comment={reply} level={level + 1} />
					))}
				</div>
			)}
		</div>
	);

	return (
		<div className="flex flex-col gap-3 pt-4 pb-32">
			<h2 className="text-xl font-black mb-2 text-foreground">Comments</h2>
			{nestedComments.map((comment) => (
				<RenderComment key={comment.id} comment={comment} />
			))}

			<div className="absolute bottom-0 left-0 right-0 z-[60] bg-background border-t-2 border-border p-4">
				<div className="max-w-3xl mx-auto flex flex-col gap-2">
					{replyToId !== null && (
						<div className="text-xs text-muted-foreground flex items-center justify-between px-1">
							<span className="font-bold">Replying to comment</span>
							<button
								type="button"
								onClick={() => setReplyToId(null)}
								className="text-destructive font-bold hover:underline"
							>
								Cancel
							</button>
						</div>
					)}
					<div className="flex gap-3 items-stretch">
						<div className="flex-1 rounded-lg border-2 border-border bg-background px-4 py-3 shadow-retro focus-within:ring-2 focus-within:ring-ring">
							<input
								type="text"
								value={text}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setText(e.target.value)
								}
								onKeyDown={handleKeyDown}
								placeholder={
									replyToId !== null ? "Write a reply..." : "Add a comment..."
								}
								className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
							/>
						</div>
						<PrimaryButton
							type="button"
							onClick={async () => {
								if (!text.trim()) return;
								await addComments(
									text,
									replyToId ? (replyToId as Id<"comments">) : undefined,
								);
								setReplyToId(null);
								setText("");
							}}
							disabled={!text.trim()}
							className="px-6 shrink-0 h-auto font-black"
						>
							Add
						</PrimaryButton>
					</div>
				</div>
			</div>
		</div>
	);
}

export default CommentsTest;
