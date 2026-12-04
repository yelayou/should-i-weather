import { useState } from "react";
import { Formik, Form } from "formik";
import AuthLayout from "../components/Auth/AuthLayout";
import PasswordInput from "../components/Auth/PasswordInput";
import * as Yup from "yup";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from "../common/constants";
import { resetPasswordApi } from "../util/ApiUtil";


const ResetPassword = () => {
  const [open, setOpen] = useState(false);
  const { verificationToken } = useParams();
  const navigate = useNavigate();

  const onFormSubmit = async (values, actions) => {
    const apiResponse = await resetPasswordApi(
      verificationToken,
      values.password
    );

    if (apiResponse.status === 1) {
      navigate("/login");
      toast("Congratulations! Your password has been reset successfully");
    } else {
      actions.resetForm();
      toast(apiResponse.payLoad);
    }
  };

  // handle toggle for Eye icon (password)
  const toggle = () => {
    setOpen(!open);
  };

  // Yup validations for the reset password fields
const ResetPasswordSchema = Yup.object().shape({
  password: Yup.string()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
      "Must Contain 8 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character"
    )
    .min(PASSWORD_MIN_LENGTH, "Too Short!")
    .max(PASSWORD_MAX_LENGTH, "Too Long!")
    .required("Password cannot be blank"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm Password cannot be blank"),
});

  return (
    <AuthLayout title="Reset your password" subtitle="Choose a new password for your account.">
      <Formik
        initialValues={{
          password: "",
          confirmPassword: "",
        }}
        validationSchema={ResetPasswordSchema}
        onSubmit={onFormSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="flex flex-col gap-5">
            <PasswordInput
              id="password"
              label="New password"
              placeholder="New password"
              visible={open}
              onToggle={toggle}
            />
            <PasswordInput
              id="confirmPassword"
              label="Confirm password"
              placeholder="Confirm password"
              visible={open}
              onToggle={toggle}
            />
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? "Saving…" : "Reset password"}
            </button>
          </Form>
        )}
      </Formik>

      <div className="mt-6 flex flex-col gap-2 text-center text-muted">
        <p>
          Already have an account?{" "}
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

export default ResetPassword;
