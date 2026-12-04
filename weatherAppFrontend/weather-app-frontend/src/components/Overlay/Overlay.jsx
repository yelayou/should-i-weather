import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { TbX } from "react-icons/tb";

// Generic layover/modal: dimmed backdrop + centered card. Rendered
// conditionally by the parent; closes on backdrop click, the X button or Escape.
// Portalled to document.body so `fixed` anchors to the viewport even when an
// ancestor uses a transform (e.g. the History carousel).
// Accessibility: role="dialog" + aria-modal, labelled by its title; focus moves
// into the dialog when it opens and goes back to the opening button when it closes.
// wide: for content that needs room, like the History comparison table.
const Overlay = ({ title, children, onClose, wide = false }) => {
	const titleId = useId();
	const dialogRef = useRef(null);
	// parents pass a new onClose function on every render; keep the latest one
	// in a ref so the effect below runs once (on open) and not on every render
	const onCloseRef = useRef(onClose);
	useEffect(() => {
		onCloseRef.current = onClose;
	});

	useEffect(() => {
		const opener = document.activeElement;
		dialogRef.current?.focus();

		// stop the page behind from scrolling while the dialog is open
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		const onKeyDown = (e) => {
			if (e.key === "Escape") onCloseRef.current();
		};
		document.addEventListener("keydown", onKeyDown);

		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.body.style.overflow = previousOverflow;
			opener?.focus?.();
		};
	}, []);

	return createPortal(
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
			onClick={onClose}
		>
			<div
				ref={dialogRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
				tabIndex={-1}
				className={`relative max-h-[90dvh] w-full ${wide ? "max-w-3xl" : "max-w-lg"} overflow-y-auto rounded-3xl bg-white p-6 shadow-xl outline-none sm:p-8`}
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-start justify-between gap-4">
					<h2 id={titleId} className="text-xl font-bold text-ink sm:text-2xl">
						{title}
					</h2>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close"
						className="btn-icon -mt-1 -mr-2 text-muted hover:text-ink"
					>
						<TbX aria-hidden="true" />
					</button>
				</div>
				<div className="mt-4 text-ink">{children}</div>
			</div>
		</div>,
		document.body,
	);
};

export default Overlay;
