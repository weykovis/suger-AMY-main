"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_chat = require("../../stores/chat.js");
const stores_user = require("../../stores/user.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const chatStore = stores_chat.useChatStore();
    const userStore = stores_user.useUserStore();
    const inputText = common_vendor.ref("");
    const scrollTop = common_vendor.ref(0);
    const isRecording = common_vendor.ref(false);
    const recorderManager = common_vendor.ref(null);
    const startY = common_vendor.ref(0);
    const tips = [
      "刚才吃了二两面条，现在血糖 8.5",
      "上周血糖怎么样",
      "苹果的血糖生成指数是多少"
    ];
    const avatarText = common_vendor.computed(() => {
      var _a, _b;
      const name = ((_a = userStore.userInfo) == null ? void 0 : _a.nickname) || ((_b = userStore.userInfo) == null ? void 0 : _b.phone) || "用";
      return name.charAt(0).toUpperCase();
    });
    const sendMessage = async () => {
      const text = inputText.value.trim();
      if (!text || chatStore.loading)
        return;
      inputText.value = "";
      scrollToBottom();
      try {
        await chatStore.sendMessage(text);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:113", "Send message error:", error);
      }
      scrollToBottom();
    };
    const handleTipTap = (tip) => {
      inputText.value = tip;
      sendMessage();
    };
    const getActionText = (action) => {
      const map = {
        blood_sugar_recorded: "✅ 已记录血糖",
        meal_recorded: "✅ 已记录饮食",
        query_completed: "📊 查询完成"
      };
      return map[action.type] || "";
    };
    const scrollToBottom = () => {
      common_vendor.nextTick$1(() => {
        scrollTop.value = scrollTop.value + 1e3;
      });
    };
    const startRecording = (e) => {
      startY.value = e.touches[0].clientY;
      isRecording.value = true;
      if (!recorderManager.value) {
        recorderManager.value = common_vendor.index.getRecorderManager();
        recorderManager.value.onStop((res) => {
          if (res.duration < 1e3) {
            common_vendor.index.showToast({ title: "录音时间太短", icon: "none" });
            return;
          }
          uploadAndRecognize(res.tempFilePath);
        });
        recorderManager.value.onError((err) => {
          common_vendor.index.__f__("error", "at pages/index/index.vue:153", "Recording error:", err);
          common_vendor.index.showToast({ title: "录音失败", icon: "none" });
        });
      }
      recorderManager.value.start({
        format: "mp3",
        duration: 6e4
      });
    };
    const stopRecording = (e) => {
      if (!isRecording.value)
        return;
      const endY = e.changedTouches[0].clientY;
      const moveDistance = startY.value - endY;
      isRecording.value = false;
      if (moveDistance > 50) {
        if (recorderManager.value) {
          recorderManager.value.stop();
        }
        common_vendor.index.showToast({ title: "已取消", icon: "none" });
        return;
      }
      if (recorderManager.value) {
        recorderManager.value.stop();
      }
    };
    const uploadAndRecognize = (filePath) => {
      var _a;
      common_vendor.index.showLoading({ title: "识别中..." });
      common_vendor.index.uploadFile({
        url: "http://localhost:8000/api/ai/asr",
        filePath,
        name: "audio",
        header: {
          "Authorization": `Bearer ${common_vendor.index.getStorageSync("token")}`
        },
        formData: {
          dialect: ((_a = userStore.userInfo) == null ? void 0 : _a.dialect) || "mandarin"
        },
        success: (res) => {
          common_vendor.index.hideLoading();
          const data = JSON.parse(res.data);
          if (data.success && data.text) {
            inputText.value = data.text;
            sendMessage();
          } else {
            common_vendor.index.showToast({ title: "识别失败", icon: "none" });
          }
        },
        fail: (err) => {
          common_vendor.index.hideLoading();
          common_vendor.index.__f__("error", "at pages/index/index.vue:210", "ASR upload error:", err);
          common_vendor.index.showToast({ title: "上传失败", icon: "none" });
        }
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(chatStore).messages.length === 0
      }, common_vendor.unref(chatStore).messages.length === 0 ? {
        b: common_vendor.f(tips, (tip, index, i0) => {
          return {
            a: common_vendor.t(tip),
            b: index,
            c: common_vendor.o(($event) => handleTipTap(tip), index)
          };
        })
      } : {}, {
        c: common_vendor.f(common_vendor.unref(chatStore).messages, (msg, index, i0) => {
          return common_vendor.e({
            a: msg.role === "assistant"
          }, msg.role === "assistant" ? {} : {}, {
            b: common_vendor.t(msg.content),
            c: msg.action
          }, msg.action ? {
            d: common_vendor.t(getActionText(msg.action))
          } : {}, {
            e: msg.role === "user"
          }, msg.role === "user" ? {
            f: common_vendor.t(avatarText.value)
          } : {}, {
            g: index,
            h: common_vendor.n(msg.role)
          });
        }),
        d: common_vendor.unref(chatStore).loading
      }, common_vendor.unref(chatStore).loading ? {} : {}, {
        e: scrollTop.value,
        f: common_vendor.t(isRecording.value ? "🎤" : "🎤"),
        g: isRecording.value ? 1 : "",
        h: common_vendor.o(startRecording),
        i: common_vendor.o(stopRecording),
        j: common_vendor.o(sendMessage),
        k: inputText.value,
        l: common_vendor.o(($event) => inputText.value = $event.detail.value),
        m: inputText.value.trim() && !common_vendor.unref(chatStore).loading ? 1 : "",
        n: common_vendor.o(sendMessage),
        o: isRecording.value
      }, isRecording.value ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
