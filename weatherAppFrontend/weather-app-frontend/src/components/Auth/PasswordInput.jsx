import { ErrorMessage, Field } from "formik";
import { TbEye, TbEyeOff } from "react-icons/tb";

// Formik password field with a show/hide button inside the input.
// The toggle is a real <button> with a label, so keyboards and screen readers can use it.
const PasswordInput = ({ id, name = id, label, placeholder, visible, onToggle }) => {
	return (
		<div>
			<label className="form-label" htmlFor={id}>
				{label}
			</label>
			<div className="relative">
				<Field
					type={visible ? "text" : "password"}
					id={id}
					name={name}
					placeholder={placeholder}
					className="form-input pr-12"
				/>
				<button
					type="button"
					onClick={onToggle}
					aria-label={visible ? "Hide password" : "Show password"}
					aria-pressed={visible}
					className="absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-xl text-muted hover:text-ink"
				>
					{visible ? <TbEyeOff aria-hidden="true" /> : <TbEye aria-hidden="true" />}
				</button>
			</div>
			<ErrorMessage name={name} component="p" className="form-error" />
		</div>
	);
};

export default PasswordInput;
