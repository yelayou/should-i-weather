import { ErrorMessage, Field } from "formik";

// Formik text field with its label and validation message
const TextInput = ({ id, name = id, label, type = "text", placeholder, autoComplete }) => {
	return (
		<div>
			<label className="form-label" htmlFor={id}>
				{label}
			</label>
			<Field
				type={type}
				id={id}
				name={name}
				placeholder={placeholder}
				autoComplete={autoComplete}
				className="form-input"
			/>
			<ErrorMessage name={name} component="p" className="form-error" />
		</div>
	);
};

export default TextInput;
