import axios from "axios"

const commonAPI = async (httpMethod, url, reqtBody, reqHeader) => {
    const reqConfig = {
        method: httpMethod,
        url,
        data: reqtBody,
        headers: reqHeader
            ? { "Content-Type": "application/json", ...reqHeader }  // merge so Content-Type is always present
            : { "Content-Type": "application/json" }
    }
    return await axios(reqConfig).then(res => res).catch(err => err)
}

export default commonAPI