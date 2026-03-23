"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const searchFood = common_vendor.ref("");
    const foodInfo = common_vendor.ref(null);
    const loading = common_vendor.ref(false);
    const error = common_vendor.ref("");
    const searchHistory = common_vendor.ref([]);
    const suggestionFoods = [
      "米饭",
      "面条",
      "馒头",
      "苹果",
      "香蕉",
      "西瓜",
      "牛奶",
      "鸡蛋",
      "鸡肉",
      "鱼肉"
    ];
    common_vendor.onMounted(() => {
      loadSearchHistory();
    });
    const loadSearchHistory = () => {
      const history = common_vendor.index.getStorageSync("foodSearchHistory") || [];
      searchHistory.value = history;
    };
    const saveSearchHistory = (food) => {
      let history = common_vendor.index.getStorageSync("foodSearchHistory") || [];
      history = history.filter((item) => item !== food);
      history.unshift(food);
      history = history.slice(0, 10);
      common_vendor.index.setStorageSync("foodSearchHistory", history);
      searchHistory.value = history;
    };
    const deleteHistory = (index) => {
      searchHistory.value.splice(index, 1);
      common_vendor.index.setStorageSync("foodSearchHistory", searchHistory.value);
    };
    const selectFood = (food) => {
      searchFood.value = food;
      searchFoodInfo();
    };
    const clearSearch = () => {
      searchFood.value = "";
      foodInfo.value = null;
      error.value = "";
    };
    const getGiClass = (gi) => {
      if (gi < 55)
        return "low-gi";
      if (gi < 70)
        return "medium-gi";
      return "high-gi";
    };
    const searchFoodInfo = async () => {
      const food = searchFood.value.trim();
      if (!food) {
        error.value = "请输入食物名称";
        return;
      }
      loading.value = true;
      error.value = "";
      try {
        const response = await utils_request.api.get("/food/gi", { food });
        foodInfo.value = response;
        saveSearchHistory(response.food);
      } catch (err) {
        error.value = err.message || "查询失败，请重试";
      } finally {
        loading.value = false;
      }
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(searchFoodInfo),
        b: searchFood.value,
        c: common_vendor.o(($event) => searchFood.value = $event.detail.value),
        d: searchFood.value
      }, searchFood.value ? {
        e: common_vendor.o(clearSearch)
      } : {}, {
        f: common_vendor.o(searchFoodInfo),
        g: loading.value
      }, loading.value ? {} : foodInfo.value ? {
        i: common_vendor.t(foodInfo.value.food),
        j: common_vendor.t(foodInfo.value.gi),
        k: common_vendor.n(getGiClass(foodInfo.value.gi)),
        l: common_vendor.t(foodInfo.value.carbs),
        m: common_vendor.t(foodInfo.value.category),
        n: common_vendor.t(foodInfo.value.suggestion)
      } : error.value ? {
        p: common_vendor.t(error.value)
      } : {
        q: common_vendor.f(suggestionFoods, (food, index, i0) => {
          return {
            a: common_vendor.t(food),
            b: index,
            c: common_vendor.o(($event) => selectFood(food), index)
          };
        })
      }, {
        h: foodInfo.value,
        o: error.value,
        r: searchHistory.value.length > 0
      }, searchHistory.value.length > 0 ? {
        s: common_vendor.f(searchHistory.value, (item, index, i0) => {
          return {
            a: common_vendor.t(item),
            b: common_vendor.o(($event) => deleteHistory(index), index),
            c: index,
            d: common_vendor.o(($event) => selectFood(item), index)
          };
        })
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f255b95b"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/food/index.js.map
