"use strict";
const utils_request = require("../utils/request.js");
const userApi = {
  sendCode(phone) {
    return utils_request.api.post("/api/user/send-code", { phone });
  },
  loginWithCode(phone, code) {
    return utils_request.api.post("/api/user/login", { phone, code });
  },
  loginWithPassword(phone, password) {
    return utils_request.api.post("/api/user/login-password", { phone, password });
  },
  getProfile() {
    return utils_request.api.get("/api/user/profile");
  },
  updateProfile(data) {
    return utils_request.api.put("/api/user/profile", data);
  },
  setPassword(password) {
    return utils_request.api.put("/api/user/password", { password });
  }
};
exports.userApi = userApi;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/user.js.map
