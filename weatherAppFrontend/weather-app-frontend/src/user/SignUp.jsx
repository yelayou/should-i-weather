import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";


import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import AuthLayout from "../components/Auth/AuthLayout";
import TextInput from "../components/Auth/TextInput";
import PasswordInput from "../components/Auth/PasswordInput";

import {
  FIRSTNAME_MIN_LENGTH,
  FIRSTNAME_MAX_LENGTH,
  LASTNAME_MIN_LENGTH,
  LASTNAME_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from "../common/constants";
import { signUpApi } from "../util/ApiUtil";


// Yup validations for all fields in the sign up page
const SignupSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(FIRSTNAME_MIN_LENGTH, "Too Short!")
    .max(FIRSTNAME_MAX_LENGTH, "Too Long!")
    .required("First Name cannot be empty"),
  lastName: Yup.string()
    .min(LASTNAME_MIN_LENGTH, "Too Short!")
    .max(LASTNAME_MAX_LENGTH, "Too Long!")
    .required("Last Name cannot be empty"),
  username: Yup.string()
    .min(USERNAME_MIN_LENGTH, "Too Short!")
    .max(USERNAME_MAX_LENGTH, "Too Long!")
    .required("User Name cannot be empty"),
  phone: Yup.string().required("Phone Number cannot be empty"),
  email: Yup.string()
    .email("Looks like this is not an email")
    .matches(/[^@ ]+@[^@ ]+\.[^@ ]+/, "Email is not valid")
    .max(EMAIL_MAX_LENGTH, "Email is too long")
    .required("Email cannot be empty"),
  password: Yup.string()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
      "Must Contain 8 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character"
    )
    .min(PASSWORD_MIN_LENGTH, "Too Short!")
    .max(PASSWORD_MAX_LENGTH, "Too Long!")
    .required("Password cannot be blank"),
});

const Signup = () => {
  const [open, setOpen] = useState(false);

  const onFormSubmit = async (values, actions) => {
    // call the signUpApi and pass the field values
    const apiResponse = await signUpApi(
      values.firstName,
      values.lastName,
      values.username,
      values.phone,
      values.email,
      values.password
    );

    if (apiResponse.status === 1) {
      toast(
        `Congratulations on successfully signing up!! Verification email has been sent to ${values.email}`
      );
      actions.resetForm();
    } else {
      toast(apiResponse.payLoad);
      actions.resetForm();
    }
  };

  // handle toggle for Eye icon (password)
  const toggle = () => {
    setOpen(!open);
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join us to save cities and ask the AI about your plans.">
      <Formik
        initialValues={{
          firstName: "",
          lastName: "",
          username: "",
          email: "",
          phone: "",
          password: "",
        }}
        validationSchema={SignupSchema}
        onSubmit={onFormSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput id="firstName" label="First name" placeholder="Jane" autoComplete="given-name" />
              <TextInput id="lastName" label="Last name" placeholder="Doe" autoComplete="family-name" />
            </div>
            <TextInput id="username" label="Username" placeholder="Choose a username" autoComplete="username" />
            <TextInput id="phone" label="Phone" type="tel" placeholder="Enter your phone number" autoComplete="tel" />
            <TextInput id="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
            <PasswordInput
              id="password"
              label="Password"
              placeholder="Create a password"
              visible={open}
              onToggle={toggle}
            />
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? "Creating account…" : "Sign up"}
            </button>
          </Form>
        )}
      </Formik>

      <p className="mt-6 text-center text-muted">
        Already have an account?{" "}
        <Link to="/login" className="text-link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Signup;
