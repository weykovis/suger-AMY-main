"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const activeTab = common_vendor.ref("blood");
    const bloodRecords = common_vendor.ref([]);
    const mealRecords = common_vendor.ref([]);
    const bloodLoading = common_vendor.ref(false);
    const mealLoading = common_vendor.ref(false);
    const loadBloodRecords = async () => {
      bloodLoading.value = true;
      try {
        const res = await utils_request.api.get("/api/blood-sugar", { params: { page: 1, page_size: 50 } });
        bloodRecords.value = res.items || [];
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/history/index.vue:105", "Load blood records error:", error);
      } finally {
        bloodLoading.value = false;
      }
    };
    const loadMealRecords = async () => {
      mealLoading.value = true;
      try {
        const res = await utils_request.api.get("/api/meal", { params: { page: 1, page_size: 50 } });
        mealRecords.value = res.items || [];
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/history/index.vue:117", "Load meal records error:", error);
      } finally {
        mealLoading.value = false;
      }
    };
    const getValueClass = (value) => {
      const v = parseFloat(value);
      if (v < 3.9)
        return "low";
      if (v > 10)
        return "high";
      return "normal";
    };
    const getStatusText = (value) => {
      const v = parseFloat(value);
      if (v < 3.9)
        return "偏低";
      if (v > 10)
        return "偏高";
      return "正常";
    };
    const getTypeText = (type) => {
      const map = {
        fasting: "空腹",
        breakfast_after: "早餐后",
        lunch_after: "午餐后",
        dinner_after: "晚餐后",
        bedtime: "睡前",
        other: "其他"
      };
      return map[type] || type;
    };
    const getMealTypeText = (type) => {
      const map = {
        breakfast: "早餐",
        lunch: "午餐",
        dinner: "晚餐",
        snack: "零食",
        other: "其他"
      };
      return map[type] || type;
    };
    const formatTime = (timeStr) => {
      const date = new Date(timeStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hour = date.getHours().toString().padStart(2, "0");
      const minute = date.getMinutes().toString().padStart(2, "0");
      return `${month}月${day}日 ${hour}:${minute}`;
    };
    common_vendor.onMounted(() => {
      loadBloodRecords();
    });
    common_vendor.watch(activeTab, (newVal) => {
      if (newVal === "blood" && bloodRecords.value.length === 0) {
        loadBloodRecords();
      } else if (newVal === "meal" && mealRecords.value.length === 0) {
        loadMealRecords();
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.n(activeTab.value === "blood" ? "active" : ""),
        b: common_vendor.o(($event) => activeTab.value = "blood"),
        c: common_vendor.n(activeTab.value === "meal" ? "active" : ""),
        d: common_vendor.o(($event) => activeTab.value = "meal"),
        e: activeTab.value === "blood"
      }, activeTab.value === "blood" ? common_vendor.e({
        f: bloodLoading.value
      }, bloodLoading.value ? {} : bloodRecords.value.length === 0 ? {} : {
        h: common_vendor.f(bloodRecords.value, (record, k0, i0) => {
          return {
            a: common_vendor.t(record.value),
            b: common_vendor.t(record.unit),
            c: common_vendor.t(getTypeText(record.record_type)),
            d: common_vendor.t(formatTime(record.recorded_at)),
            e: common_vendor.t(getStatusText(record.value)),
            f: record.id,
            g: common_vendor.n(getValueClass(record.value))
          };
        })
      }, {
        g: bloodRecords.value.length === 0
      }) : common_vendor.e({
        i: mealLoading.value
      }, mealLoading.value ? {} : mealRecords.value.length === 0 ? {} : {
        k: common_vendor.f(mealRecords.value, (record, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(getMealTypeText(record.meal_type)),
            b: common_vendor.t(formatTime(record.recorded_at)),
            c: record.total_carbs
          }, record.total_carbs ? {
            d: common_vendor.t(record.total_carbs)
          } : {}, {
            e: record.foods && record.foods.length > 0
          }, record.foods && record.foods.length > 0 ? {
            f: common_vendor.f(record.foods, (food, k1, i1) => {
              return common_vendor.e({
                a: common_vendor.t(food.food_name),
                b: food.amount
              }, food.amount ? {
                c: common_vendor.t(food.amount)
              } : {}, {
                d: food.id
              });
            })
          } : {}, {
            g: record.id
          });
        })
      }, {
        j: mealRecords.value.length === 0
      }));
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-b37acf1c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/history/index.js.map
