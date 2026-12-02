import { useCookies } from "react-cookie";
import { AppContext } from "./AppContext";

const AppContextProvider = ({ children }) => {
    const [cookies, setCookie, removeCookie] = useCookies(["userData"]);
    const setSession = (userData) => {
        setCookie("userData", userData, {
            path: "/",
            maxAge: 900, // 15 minutes
        });
    }
    const getSession = () => {
        const userData = cookies.userData || null;
        return userData;
    }
    const logout = () => {
        removeCookie("userData", { path: "/" });
    }
    return (
        <AppContext.Provider
            value={{ setSession, getSession, logout }}
        >
            {children}
        </AppContext.Provider>
    );
};
export default AppContextProvider;