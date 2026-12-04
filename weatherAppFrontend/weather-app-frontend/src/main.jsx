import { createRoot } from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import "./index.css";
import App from "./App/App.jsx";
import AppContextProvider from "./Context/applicationContext.jsx";
import { CookiesProvider } from "react-cookie";
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById("root")).render(
	<CookiesProvider>
		<AppContextProvider>
			<Router>
				<App />
			</Router>
			<Toaster
				toastOptions={{
					duration: 5000,
					// ink (#2E073F) from the palette: 17:1 contrast with white text
					style: {
						background: "#2E073F",
						color: "#fff",
						borderRadius: "12px",
						padding: "12px 16px",
					},
				}}
			/>
		</AppContextProvider>
	</CookiesProvider>,
);
