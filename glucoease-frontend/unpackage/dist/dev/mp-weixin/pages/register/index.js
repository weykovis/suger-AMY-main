"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_user = require("../../stores/user.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = stores_user.useUserStore();
    const password = common_vendor.ref("");
    const confirmPassword = common_vendor.ref("");
    const showPassword = common_vendor.ref(false);
    const showConfirmPassword = common_vendor.ref(false);
    const loading = common_vendor.ref(false);
    const strength = common_vendor.ref(0);
    const checkPasswordStrength = () => {
      let score = 0;
      if (password.value.length >= 6)
        score++;
      if (password.value.length >= 10)
        score++;
      if (/[A-Z]/.test(password.value))
        score++;
      if (/[0-9]/.test(password.value))
        score++;
      if (/[^A-Za-z0-9]/.test(password.value))
        score++;
      strength.value = Math.min(score, 3);
    };
    const strengthClass = common_vendor.computed(() => {
      if (strength.value === 0)
        return "weak";
      if (strength.value === 1)
        return "weak";
      if (strength.value === 2)
        return "medium";
      return "strong";
    });
    const strengthWidth = common_vendor.computed(() => {
      return `${strength.value / 3 * 100}%`;
    });
    const strengthText = common_vendor.computed(() => {
      if (strength.value === 0)
        return "弱";
      if (strength.value === 1)
        return "弱";
      if (strength.value === 2)
        return "中";
      return "强";
    });
    const canSubmit = common_vendor.computed(() => {
      return password.value.length >= 6 && password.value === confirmPassword.value && !loading.value;
    });
    const handleSubmit = async () => {
      if (!canSubmit.value)
        return;
      loading.value = true;
      try {
        await userStore.setPassword(password.value);
        common_vendor.index.showToast({ title: "密码设置成功", icon: "success" });
        setTimeout(() => {
          common_vendor.index.switchTab({ url: "/pages/index/index" });
        }, 1e3);
      } catch (error) {
        common_vendor.index.showToast({ title: error.message || "设置失败", icon: "none" });
      } finally {
        loading.value = false;
      }
    };
    const handleSkip = () => {
      common_vendor.index.switchTab({ url: "/pages/index/index" });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: showPassword.value ? "text" : "password",
        b: common_vendor.o([($event) => password.value = $event.detail.value, checkPasswordStrength]),
        c: password.value,
        d: common_vendor.t(showPassword.value ? "🙈" : "👁️"),
        e: common_vendor.o(($event) => showPassword.value = !showPassword.value),
        f: password.value
      }, password.value ? {
        g: common_vendor.n(strengthClass.value),
        h: strengthWidth.value,
        i: common_vendor.t(strengthText.value),
        j: common_vendor.n(strengthClass.value)
      } : {}, {
        k: showConfirmPassword.value ? "text" : "password",
        l: confirmPassword.value,
        m: common_vendor.o(($event) => confirmPassword.value = $event.detail.value),
        n: common_vendor.t(showConfirmPassword.value ? "🙈" : "👁️"),
        o: common_vendor.o(($event) => showConfirmPassword.value = !showConfirmPassword.value),
        p: confirmPassword.value && password.value !== confirmPassword.value
      }, confirmPassword.value && password.value !== confirmPassword.value ? {} : {}, {
        q: !loading.value
      }, !loading.value ? {} : {}, {
        r: !canSubmit.value ? 1 : "",
        s: common_vendor.o(handleSubmit),
        t: common_vendor.o(handleSkip)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-46a64346"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/register/index.js.map
