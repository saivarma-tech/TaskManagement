export const apibaseurl = "http://localhost:8000";
export const imgurl = import.meta.env.BASE_URL;
export function callApi(reqMethod, apiUrl, jsonData, formData, responseHandler, jwtToken = "")
{
    const headers = {};
    if (jsonData) headers["Content-Type"] = "application/json";
    if (jwtToken) headers["Token"] = jwtToken;

    const options = {
        method: reqMethod, 
        headers: headers, 
        body: jsonData ? JSON.stringify(jsonData) : formData ? formData : undefined
    };

    fetch(apiUrl, options)
        .then(async (res) => {
            const data = await res.json().catch(() => ({
                code: res.status || 500,
                message: "Server returned an invalid response"
            }));
            if (!res.ok && data.code === undefined)
                return { ...data, code: res.status, message: data.message || res.statusText };
            return data;
        })
        .then((data) => responseHandler(data))
        .catch((err) => responseHandler({code: 500, message: err.message || "Network error"}));
}
