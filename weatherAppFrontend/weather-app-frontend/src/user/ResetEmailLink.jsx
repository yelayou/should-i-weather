import { Formik, Form } from "formik";
import AuthLayout from "../components/Auth/AuthLayout";
import TextInput from "../components/Auth/TextInput";
import * as Yup from "yup";

import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { EMAIL_MAX_LENGTH } from "../common/constants";
import { resetEmailLinkApi } from "../util/ApiUtil";

// yup validations for all fields in the resetEmail page
const ResetEmailSchema = Yup.object().shape({
  email: Yup.string()
    .email("Looks like this is not an email")
    .matches(/[^@ ]+@[^@ ]+\.[^@ ]+/, "Email is not valid")
    .max(EMAIL_MAX_LENGTH, "Email is too long")
    .required("Email cannot be empty"),
});

const ResetEmailLink = () => {
  const onFormSubmit = async (values, actions) => {
    // call the resetEmailLinkApi and pass the email value
    const apiResponse = await resetEmailLinkApi(values.email);

    if (apiResponse.status === 1) {
      toast("You will receive a password reset email, if user with that email exists");
      actions.resetForm();
    } else {
      toast(apiResponse.payLoad);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
    >
      <Formik
        initialValues={{
          email: "",
        }}
        validationSchema={ResetEmailSchema}
        onSubmit={onFormSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="flex flex-col gap-5">
            <TextInput id="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? "Sending…" : "Send reset link"}
            </button>
          </Form>
        )}
      </Formik>

      <div className="mt-6 flex flex-col gap-2 text-center text-muted">
        <p>
          Remembered it?{" "}
          <Link to="/login" className="text-link">
            Log in
          </Link>
        </p>
        <p>
          Don't have an account?{" "}
          <Link to="/signup" className="text-link">
            Sign up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default ResetEmailLink;
