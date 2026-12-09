import { TbCloud } from "react-icons/tb";
import BPTN from "../../images/BPTN.png";

// Shared frame for the logged-out pages (login, sign up, password reset, verify):
// logo, page title, optional subtitle, a white card for the form, and the footer.
const AuthLayout = ({ title, subtitle, children }) => {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
			<div className="flex flex-col items-center text-center">
				<span className="brand-gradient flex h-14 w-14 items-center justify-center rounded-2xl text-3xl text-white">
					<TbCloud aria-hidden="true" />
				</span>
				<h1 className="mt-4 text-3xl font-bold text-ink">{title}</h1>
				{subtitle && <p className="mt-2 max-w-md text-muted">{subtitle}</p>}
			</div>

			<div className="card mt-8 w-full max-w-md p-6 sm:p-8">{children}</div>

			<div className="mt-6 flex items-center gap-3 text-sm text-muted">
				<span>Powered by</span>
				<img className="bptn-logo" src={BPTN} alt="Obsidi" />
			</div>
		</main>
	);
};

export default AuthLayout;
