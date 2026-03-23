"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const periods = [
      { label: "7天", value: 7 },
      { label: "14天", value: 14 },
      { label: "30天", value: 30 }
    ];
    const selectedPeriod = common_vendor.ref(7);
    const loading = common_vendor.ref(false);
    const trendData = common_vendor.ref(null);
    const stats = common_vendor.ref({});
    const canvasNode = common_vendor.ref(null);
    const loadTrendData = async () => {
      loading.value = true;
      try {
        const res = await utils_request.api.get("/api/blood-sugar/trend/overview", {
          days: selectedPeriod.value
        });
        trendData.value = res;
        stats.value = res.stats || {};
        await common_vendor.nextTick$1();
        if (canvasNode.value) {
          drawChart(res.points || []);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/trend/index.vue:102", "Load trend data error:", error);
      } finally {
        loading.value = false;
      }
    };
    const onCanvasReady = (e) => {
      canvasNode.value = e.detail.node;
      if (trendData.value && trendData.value.points) {
        drawChart(trendData.value.points);
      }
    };
    const drawChart = (points) => {
      if (!canvasNode.value)
        return;
      const canvas = canvasNode.value;
      const ctx = canvas.getContext("2d");
      const dpr = common_vendor.index.getSystemInfoSync().pixelRatio || 1;
      const width = common_vendor.index.getSystemInfoSync().windowWidth - 80;
      const height = 200;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);
      const validPoints = points.filter((p) => p.count > 0);
      if (validPoints.length === 0) {
        ctx.font = "14px sans-serif";
        ctx.fillStyle = "#999";
        ctx.textAlign = "center";
        ctx.fillText("暂无数据", width / 2, height / 2);
        return;
      }
      const maxVal = Math.max(...validPoints.map((p) => p.max_value), 10);
      const minVal = Math.min(...validPoints.map((p) => p.min_value), 4);
      const range = maxVal - minVal || 1;
      const padding = 30;
      const chartWidth = width - padding * 2;
      const chartHeight = height - padding * 2;
      ctx.strokeStyle = "#e0e0e0";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padding + chartHeight / 4 * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
      }
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "#667eea");
      gradient.addColorStop(1, "#764ba2");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      validPoints.forEach((point, index) => {
        const x = padding + chartWidth / (points.length - 1 || 1) * points.indexOf(point);
        const y = padding + chartHeight - (point.avg_value - minVal) / range * chartHeight;
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      validPoints.forEach((point, index) => {
        const x = padding + chartWidth / (points.length - 1 || 1) * points.indexOf(point);
        const y = padding + chartHeight - (point.avg_value - minVal) / range * chartHeight;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = "#667eea";
        ctx.fill();
      });
    };
    common_vendor.onMounted(() => {
      loadTrendData();
    });
    common_vendor.watch(selectedPeriod, () => {
      loadTrendData();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(periods, (period, k0, i0) => {
          return {
            a: common_vendor.t(period.label),
            b: period.value,
            c: common_vendor.n(selectedPeriod.value === period.value ? "active" : ""),
            d: common_vendor.o(($event) => selectedPeriod.value = period.value, period.value)
          };
        }),
        b: loading.value
      }, loading.value ? {} : common_vendor.e({
        c: common_vendor.t(stats.value.avg_value || "--"),
        d: common_vendor.t(stats.value.in_range_rate || 0),
        e: common_vendor.t(stats.value.total_count || 0),
        f: common_vendor.t(stats.value.min_value || "--"),
        g: common_vendor.t(stats.value.max_value || "--"),
        h: common_vendor.o(onCanvasReady),
        i: stats.value.in_range_rate >= 70
      }, stats.value.in_range_rate >= 70 ? {} : stats.value.in_range_rate >= 50 ? {} : {}, {
        j: stats.value.in_range_rate >= 50
      }));
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-bfc0a3ec"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/trend/index.js.map
