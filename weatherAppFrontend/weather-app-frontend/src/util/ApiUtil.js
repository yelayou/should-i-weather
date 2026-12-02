import axios from "axios";
import { API_BASE_URL } from "../common/constants";

const frameResponse = (status = 0, payLoad = null) => ({ status, payLoad });

export const loginApi = async (username, password) => {
	let response = frameResponse();
	try {
		const url = `${API_BASE_URL}/user/login`;
		const apiResponse = await axios.post(url, { username, password });
		if (apiResponse.status === 200) {
			const payLoad = {
				token: apiResponse.headers.authorization,
				username: apiResponse.data.username,
			};
			response = frameResponse(1, payLoad);
		}
	} catch (err) {
		if (err.response?.data?.message) {
			response = frameResponse(0, err.response.data.message);
		}
	}
	return response;
};