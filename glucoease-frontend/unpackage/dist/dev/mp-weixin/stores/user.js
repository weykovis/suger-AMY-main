"use strict";
const common_vendor = require("../common/vendor.js");
const api_user = require("../api/user.js");
const useUserStore = common_vendor.defineStore("user", () => {
  const token = common_vendor.ref("");
  const userInfo = common_vendor.ref(null);
  const isLoggedIn = common_vendor.computed(() => !!token.value);
  async function sendCode(phone) {
    const res = await api_user.userApi.sendCode(phone);
    return res;
  }
  async function loginWithCode(phone, code) {
    const res = await api_user.userApi.loginWithCode(phone, code);
    if (res.success && res.data) {
      token.value = res.data.token;
      userInfo.value = res.data.user;
      common_vendor.index.setStorageSync("token", res.data.token);
      common_vendor.index.setStorageSync("userInfo", res.data.user);
    }
    return res;
  }
  async function loginWithPassword(phone, password) {
    const res = await api_user.userApi.loginWithPassword(phone, password);
    if (res.success && res.data) {
      token.value = res.data.token;
      userInfo.value = res.data.user;
      common_vendor.index.setStorageSync("token", res.data.token);
      common_vendor.index.setStorageSync("userInfo", res.data.user);
    }
    return res;
  }
  async function getProfile() {
    const res = await api_user.userApi.getProfile();
    userInfo.value = res;
    return res;
  }
  async function updateProfile(data) {
    const res = await api_user.userApi.updateProfile(data);
    userInfo.value = res;
    return res;
  }
  async function setPassword(password) {
    const res = await api_user.userApi.setPassword(password);
    return res;
  }
  function logout() {
    token.value = "";
    userInfo.value = null;
    common_vendor.index.removeStorageSync("token");
    common_vendor.index.removeStorageSync("userInfo");
    common_vendor.index.reLaunch({ url: "/pages/login/index" });
  }
  function initFromStorage() {
    const storedToken = common_vendor.index.getStorageSync("token");
    const storedUserInfo = common_vendor.index.getStorageSync("userInfo");
    if (storedToken) {
      token.value = storedToken;
      userInfo.value = storedUserInfo;
    }
  }
  return {
    token,
    userInfo,
    isLoggedIn,
    sendCode,
    loginWithCode,
    loginWithPassword,
    getProfile,
    updateProfile,
    setPassword,
    logout,
    initFromStorage
  };
}, {
  persist: {
    key: "glucoease-user",
    paths: ["token", "userInfo"]
  }
});
exports.useUserStore = useUserStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/stores/user.js.map
