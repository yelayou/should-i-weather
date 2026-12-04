import { Formik, Form } from "formik";
import { TbMailCheck } from "react-icons/tb";
import AuthLayout from "../components/Auth/AuthLayout";
import TextInput from "../components/Auth/TextInput";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { verifyEmailApi } from "../util/ApiUtil";

const VerifyEmail = () => {
	const { verificationCode } = useParams();
	const navigate = useNavigate();

	const onFormSubmit = async (values) => {

		const apiResponse = await verifyEmailApi(values.verificationCode);

		if (apiResponse.status === 1) {
			navigate("/login");
			toast("Congratulations your email has been successfully verified");
		} else {
			toast(apiResponse.payLoad);
		}
	};

	const emailVerificationSchema = Yup.object().shape({
		verificationCode: Yup.string().required("Email verification code is required"),
	});

	return (
		<AuthLayout title="Thanks for signing up" subtitle="One last step: confirm your email address.">
			<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lilac text-4xl text-grape">
				<TbMailCheck aria-hidden="true" />
			</div>
			<Formik
				initialValues={{
					verificationCode: verificationCode,
				}}
				validationSchema={emailVerificationSchema}
				onSubmit={onFormSubmit}
			>
				{({ isSubmitting }) => (
					<Form noValidate className="mt-6 flex flex-col gap-5">
						<TextInput id="verificationCode" label="Your verification code" />
						<button type="submit" disabled={isSubmitting} className="btn-primary w-full">
							{isSubmitting ? "Verifying…" : "Verify email"}
						</button>
						<p className="text-center text-sm text-muted">The code is valid for 24 hours.</p>
					</Form>
				)}
			</Formik>
		</AuthLayout>
	);
};

export default VerifyEmail;
