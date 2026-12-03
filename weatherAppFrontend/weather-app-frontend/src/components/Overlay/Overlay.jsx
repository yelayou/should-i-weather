import { createPortal } from "react-dom";
import { AiOutlineClose } from "react-icons/ai";

// Generic layover/modal: dimmed backdrop + centered card. Rendered
// conditionally by the parent; closes on backdrop click or the X button.
// Portalled to document.body so `fixed` anchors to the viewport even when an
// ancestor uses backdrop-filter/transform (e.g. the weather card's blur).
const Overlay = ({ title, children, onClose }) => {
	return createPortal(
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
			onClick={onClose}
		>
			<div
				className="relative w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl"
				onClick={(e) => e.stopPropagation()}
			>
				<button
					type="button"
					onClick={onClose}
					className="absolute top-4 right-4 text-2xl text-gray-500 hover:text-black"
				>
					<AiOutlineClose />
				</button>
				<h3 className="pr-8 text-2xl font-bold text-purple-800">
					{title}
				</h3>
				<div className="mt-4 text-gray-700">{children}</div>
			</div>
		</div>,
		document.body,
	);
};

export default Overlay;
