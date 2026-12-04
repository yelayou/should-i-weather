import { useState, useContext} from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/Auth/AuthLayout";
import TextInput from "../components/Auth/TextInput";
import PasswordInput from "../components/Auth/PasswordInput";
import {
	USERNAME_MIN_LENGTH,
	USERNAME_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	PASSWORD_MAX_LENGTH,
} from "../common/constants";
import { loginApi } from "../util/ApiUtil";
import { AppContext } from "../Context/AppContext";

const Login = () => {
  const [open, setOpen] = useState(false);
  const appContext = useContext(AppContext);
  const navigate = useNavigate();

  const onFormSubmit = async (values, actions) => {
    
    const apiResponse = await loginApi(values.username, values.password);
    const payLoad = apiResponse.payLoad;
    if (apiResponse.status === 1) {
      appContext.setSession(payLoad); // storing the token and username into cookies
      console.log(payLoad);
      navigate("/");
      toast("Login successful");
    } else {
      actions.resetForm();
      toast(apiResponse.payLoad);
    }
  };
  
	const toggle = () => {
		setOpen(!open);
	};

	const loginSchema = Yup.object().shape({
		username: Yup.string()
			.min(USERNAME_MIN_LENGTH, "Too short!")
			.max(USERNAME_MAX_LENGTH, "Too long!")
			.required("User Name cannot be empty"),
		password: Yup.string()
			.min(PASSWORD_MIN_LENGTH, "Too short!")
			.max(PASSWORD_MAX_LENGTH, "Too long!")
			.required("Password cannot be blank"),
	});

	return (
		<AuthLayout
			title="Welcome back"
			subtitle="Everything you need to know about the weather, one glance away."
		>
			<Formik
				initialValues={{
					username: "",
					password: "",
				}}
				validationSchema={loginSchema}
				onSubmit={onFormSubmit}
			>
				{({ isSubmitting }) => (
					<Form noValidate className="flex flex-col gap-5">
						<TextInput
							id="username"
							label="Username"
							placeholder="Enter your username"
							autoComplete="username"
						/>
						<div>
							<PasswordInput
								id="password"
								label="Password"
								placeholder="Enter your password"
								visible={open}
								onToggle={toggle}
							/>
							<div className="mt-2 text-right">
								<Link to="/resetEmailLink" className="text-link text-sm">
									Forgot password?
								</Link>
							</div>
						</div>
						<button type="submit" disabled={isSubmitting} className="btn-primary w-full">
							{isSubmitting ? "Logging in…" : "Log in"}
						</button>
					</Form>
				)}
			</Formik>

			<p className="mt-6 text-center text-muted">
				Don't have an account?{" "}
				<Link to="/signup" className="text-link">
					Sign up
				</Link>
			</p>
		</AuthLayout>
	);
};

export default Login;
