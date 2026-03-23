"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_user = require("../../stores/user.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = stores_user.useUserStore();
    const userInfo = common_vendor.computed(() => userStore.userInfo);
    const avatarText = common_vendor.computed(() => {
      var _a, _b;
      const name = ((_a = userInfo.value) == null ? void 0 : _a.nickname) || ((_b = userInfo.value) == null ? void 0 : _b.phone) || "用";
      return name.charAt(0).toUpperCase();
    });
    const maskedPhone = common_vendor.computed(() => {
      var _a;
      const phone = ((_a = userInfo.value) == null ? void 0 : _a.phone) || "";
      if (phone.length === 11) {
        return phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
      }
      return phone;
    });
    const diabetesTypes = [
      { value: "type1", label: "1型糖尿病" },
      { value: "type2", label: "2型糖尿病" },
      { value: "gestational", label: "妊娠糖尿病" },
      { value: "other", label: "其他类型" }
    ];
    const dialects = [
      { value: "mandarin", label: "普通话" },
      { value: "cantonese", label: "粤语" },
      { value: "sichuan", label: "四川话" }
    ];
    const diabetesTypeIndex = common_vendor.ref(1);
    const dialectIndex = common_vendor.ref(0);
    const targetLow = common_vendor.ref("3.9");
    const targetHigh = common_vendor.ref("7.0");
    const nickname = common_vendor.ref("");
    const saving = common_vendor.ref(false);
    const originalData = common_vendor.ref({});
    const hasChanges = common_vendor.computed(() => {
      return nickname.value !== (originalData.value.nickname || "") || diabetesTypes[diabetesTypeIndex.value].value !== originalData.value.diabetes_type || parseFloat(targetLow.value) !== originalData.value.target_low || parseFloat(targetHigh.value) !== originalData.value.target_high || dialects[dialectIndex.value].value !== originalData.value.dialect;
    });
    const onDiabetesTypeChange = (e) => {
      diabetesTypeIndex.value = e.detail.value;
    };
    const onDialectChange = (e) => {
      dialectIndex.value = e.detail.value;
    };
    const loadUserInfo = async () => {
      try {
        const data = await userStore.getProfile();
        nickname.value = data.nickname || "";
        targetLow.value = String(data.target_low || 3.9);
        targetHigh.value = String(data.target_high || 7);
        const typeIndex = diabetesTypes.findIndex((t) => t.value === data.diabetes_type);
        diabetesTypeIndex.value = typeIndex >= 0 ? typeIndex : 1;
        const dialectIdx = dialects.findIndex((d) => d.value === data.dialect);
        dialectIndex.value = dialectIdx >= 0 ? dialectIdx : 0;
        originalData.value = {
          nickname: data.nickname || "",
          diabetes_type: data.diabetes_type,
          target_low: parseFloat(targetLow.value),
          target_high: parseFloat(targetHigh.value),
          dialect: data.dialect
        };
      } catch (error) {
        common_vendor.index.showToast({ title: "加载失败", icon: "none" });
      }
    };
    const handleSave = async () => {
      if (!hasChanges.value || saving.value)
        return;
      const low = parseFloat(targetLow.value);
      const high = parseFloat(targetHigh.value);
      if (isNaN(low) || isNaN(high)) {
        common_vendor.index.showToast({ title: "请输入有效的血糖值", icon: "none" });
        return;
      }
      if (low >= high) {
        common_vendor.index.showToast({ title: "下限必须小于上限", icon: "none" });
        return;
      }
      saving.value = true;
      try {
        await userStore.updateProfile({
          nickname: nickname.value,
          diabetes_type: diabetesTypes[diabetesTypeIndex.value].value,
          target_low: low,
          target_high: high,
          dialect: dialects[dialectIndex.value].value
        });
        common_vendor.index.showToast({ title: "保存成功", icon: "success" });
        originalData.value = {
          nickname: nickname.value,
          diabetes_type: diabetesTypes[diabetesTypeIndex.value].value,
          target_low: low,
          target_high: high,
          dialect: dialects[dialectIndex.value].value
        };
      } catch (error) {
        common_vendor.index.showToast({ title: error.message || "保存失败", icon: "none" });
      } finally {
        saving.value = false;
      }
    };
    const handleLogout = () => {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            userStore.logout();
          }
        }
      });
    };
    common_vendor.onMounted(() => {
      loadUserInfo();
    });
    return (_ctx, _cache) => {
      var _a;
      return common_vendor.e({
        a: common_vendor.t(avatarText.value),
        b: common_vendor.t(((_a = userInfo.value) == null ? void 0 : _a.nickname) || "用户"),
        c: common_vendor.t(maskedPhone.value),
        d: common_vendor.t(diabetesTypes[diabetesTypeIndex.value].label),
        e: diabetesTypes,
        f: diabetesTypeIndex.value,
        g: common_vendor.o(onDiabetesTypeChange),
        h: targetLow.value,
        i: common_vendor.o(($event) => targetLow.value = $event.detail.value),
        j: targetHigh.value,
        k: common_vendor.o(($event) => targetHigh.value = $event.detail.value),
        l: common_vendor.t(dialects[dialectIndex.value].label),
        m: dialects,
        n: dialectIndex.value,
        o: common_vendor.o(onDialectChange),
        p: nickname.value,
        q: common_vendor.o(($event) => nickname.value = $event.detail.value),
        r: !saving.value
      }, !saving.value ? {} : {}, {
        s: !hasChanges.value || saving.value ? 1 : "",
        t: common_vendor.o(handleSave),
        v: common_vendor.o(handleLogout)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-201c0da5"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/index.js.map
