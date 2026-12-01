import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router } from "react-router-dom";
import './index.css'
import App from './App.jsx'
import AppContextProvider from './Context/applicationContext.jsx'
import { BrowserRouter as Router } from "react-router-dom";
import {CookiesProvider} from "react-cookie";

createRoot(document.getElementById("root")).render(
	<CookiesProvider>
        <AppContextProvider>
            <Router>
                <App />
            </Router>
        </AppContextProvider>
    </CookiesProvider>,
);
