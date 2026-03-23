"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_user = require("../../stores/user.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = stores_user.useUserStore();
    const phone = common_vendor.ref("");
    const code = common_vendor.ref("");
    const password = common_vendor.ref("");
    const loginMode = common_vendor.ref("code");
    const countdown = common_vendor.ref(0);
    const loading = common_vendor.ref(false);
    const showPassword = common_vendor.ref(false);
    const isPhoneValid = common_vendor.computed(() => /^1[3-9]\d{9}$/.test(phone.value));
    const canLogin = common_vendor.computed(() => {
      if (!isPhoneValid.value)
        return false;
      if (loginMode.value === "code") {
        return /^\d{6}$/.test(code.value);
      } else {
        return password.value.length >= 6;
      }
    });
    let timer = null;
    const handleSendCode = async () => {
      if (countdown.value > 0 || !isPhoneValid.value)
        return;
      try {
        await userStore.sendCode(phone.value);
        common_vendor.index.showToast({ title: "验证码已发送", icon: "success" });
        countdown.value = 60;
        timer = setInterval(() => {
          countdown.value--;
          if (countdown.value <= 0) {
            clearInterval(timer);
          }
        }, 1e3);
      } catch (error) {
        common_vendor.index.showToast({ title: error.message || "发送失败", icon: "none" });
      }
    };
    const handleLogin = async () => {
      if (!canLogin.value || loading.value)
        return;
      loading.value = true;
      try {
        let res;
        if (loginMode.value === "code") {
          res = await userStore.loginWithCode(phone.value, code.value);
        } else {
          res = await userStore.loginWithPassword(phone.value, password.value);
        }
        if (res.success) {
          common_vendor.index.showToast({ title: "登录成功", icon: "success" });
          setTimeout(() => {
            common_vendor.index.switchTab({ url: "/pages/index/index" });
          }, 1e3);
        } else {
          common_vendor.index.showToast({ title: res.error || "登录失败", icon: "none" });
        }
      } catch (error) {
        common_vendor.index.showToast({ title: error.message || "登录失败", icon: "none" });
      } finally {
        loading.value = false;
      }
    };
    const switchLoginMode = () => {
      loginMode.value = loginMode.value === "code" ? "password" : "code";
      code.value = "";
      password.value = "";
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: phone.value,
        b: common_vendor.o(($event) => phone.value = $event.detail.value),
        c: loginMode.value === "code"
      }, loginMode.value === "code" ? {
        d: code.value,
        e: common_vendor.o(($event) => code.value = $event.detail.value),
        f: common_vendor.t(countdown.value > 0 ? `${countdown.value}s` : "获取验证码"),
        g: countdown.value > 0 || !isPhoneValid.value ? 1 : "",
        h: common_vendor.o(handleSendCode)
      } : {}, {
        i: loginMode.value === "password"
      }, loginMode.value === "password" ? {
        j: showPassword.value ? "text" : "password",
        k: password.value,
        l: common_vendor.o(($event) => password.value = $event.detail.value),
        m: common_vendor.t(showPassword.value ? "🙈" : "👁️"),
        n: common_vendor.o(($event) => showPassword.value = !showPassword.value)
      } : {}, {
        o: !loading.value
      }, !loading.value ? {} : {}, {
        p: !canLogin.value ? 1 : "",
        q: common_vendor.o(handleLogin),
        r: common_vendor.t(loginMode.value === "code" ? "密码登录" : "验证码登录"),
        s: common_vendor.o(switchLoginMode)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d08ef7d4"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/index.js.map
