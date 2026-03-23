"use strict";
const common_vendor = require("../common/vendor.js");
const BASE_URL = "http://localhost:8000";
const buildQueryString = (params) => {
  if (!params)
    return "";
  const parts = [];
  for (const key in params) {
    if (params[key] !== void 0 && params[key] !== null) {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`);
    }
  }
  return parts.length > 0 ? "?" + parts.join("&") : "";
};
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = common_vendor.index.getStorageSync("token");
    let url = BASE_URL + options.url;
    if (options.params) {
      url += buildQueryString(options.params);
    }
    common_vendor.index.request({
      url,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        "Content-Type": "application/json",
        "Authorization": token ? `Bearer ${token}` : "",
        ...options.header
      },
      success: (res) => {
        var _a;
        if (res.statusCode === 200) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          common_vendor.index.removeStorageSync("token");
          common_vendor.index.removeStorageSync("userInfo");
          common_vendor.index.reLaunch({ url: "/pages/login/index" });
          reject(new Error("登录已过期，请重新登录"));
        } else {
          reject(new Error(((_a = res.data) == null ? void 0 : _a.detail) || "请求失败"));
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "网络错误"));
      }
    });
  });
};
const api = {
  get(url, params, header) {
    return request({ url, method: "GET", params, header });
  },
  post(url, data, header) {
    return request({ url, method: "POST", data, header });
  },
  put(url, data, header) {
    return request({ url, method: "PUT", data, header });
  },
  delete(url, data, header) {
    return request({ url, method: "DELETE", data, header });
  }
};
exports.api = api;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/request.js.map
