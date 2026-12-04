import { TbLoader2 } from "react-icons/tb";

// role="status" lets screen readers announce "Loading" (the spinner itself is hidden)
const LoadingIndicator = () => {
	return (
		<div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
			<TbLoader2 aria-hidden="true" className="animate-spin text-5xl text-grape" />
			<span className="sr-only">Loading</span>
		</div>
	);
};

export default LoadingIndicator;
