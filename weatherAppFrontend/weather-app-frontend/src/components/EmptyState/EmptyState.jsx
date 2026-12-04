// Centered message card for empty pages and errors (no history, no favourites,
// expired session). icon: a react-icons component; children: optional action.
const EmptyState = ({ icon: Icon, title, message, children }) => {
	return (
		<div className="flex flex-1 items-center justify-center p-6">
			<div className="card w-full max-w-md p-8 text-center sm:p-10">
				<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lilac text-4xl text-grape">
					<Icon aria-hidden="true" />
				</div>
				<h1 className="mt-5 text-2xl font-bold text-ink">{title}</h1>
				<p className="mt-2 text-muted">{message}</p>
				{children && <div className="mt-6">{children}</div>}
			</div>
		</div>
	);
};

export default EmptyState;
