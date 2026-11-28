import api from "./axiosInstance";

export const signup = (values) => api.post("/auth/signup", values).then((r) => r.data);
export const signin = (values) => api.post("/auth/signin", values).then((r) => r.data);
export const forgotPassword = (email) => api.post("/auth/forgotPasswords", { email }).then((r) => r.data);
export const verifyResetCode = (resetCode) => api.post("/auth/verifyResetCode", { resetCode }).then((r) => r.data);
export const resetPassword = (email, newPassword) =>
  api.put("/auth/resetPassword", { email, newPassword }).then((r) => r.data);
export const verifyToken = () => api.get("/auth/verifyToken").then((r) => r.data);
export const changePassword = (values) => api.put("/users/changeMyPassword", values).then((r) => r.data);
export const updateMe = (values) => api.put("/users/updateMe/", values).then((r) => r.data);
