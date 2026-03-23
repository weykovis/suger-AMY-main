"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/login/index.js";
  "./pages/register/index.js";
  "./pages/index/index.js";
  "./pages/history/index.js";
  "./pages/trend/index.js";
  "./pages/food/index.js";
  "./pages/profile/index.js";
}
const _sfc_main = {
  onLaunch: function() {
    common_vendor.index.__f__("log", "at App.vue:4", "蓝诺 App 启动");
  },
  onShow: function() {
    common_vendor.index.__f__("log", "at App.vue:7", "蓝诺 App 显示");
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:10", "蓝诺 App 隐藏");
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  const pinia = common_vendor.createPinia();
  pinia.use(common_vendor.src_default);
  app.use(pinia);
  return {
    app,
    pinia
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
