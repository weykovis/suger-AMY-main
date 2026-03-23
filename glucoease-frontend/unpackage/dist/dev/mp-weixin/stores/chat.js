"use strict";
const common_vendor = require("../common/vendor.js");
const api_ai = require("../api/ai.js");
const stores_user = require("./user.js");
const useChatStore = common_vendor.defineStore("chat", () => {
  const messages = common_vendor.ref([]);
  const loading = common_vendor.ref(false);
  const history = common_vendor.computed(() => {
    return messages.value.map((m) => ({
      role: m.role,
      content: m.content
    }));
  });
  const lastMessages = common_vendor.computed(() => {
    return messages.value.slice(-10);
  });
  async function sendMessage(text) {
    var _a, _b, _c, _d;
    const userStore = stores_user.useUserStore();
    messages.value.push({
      role: "user",
      content: text,
      timestamp: Date.now()
    });
    loading.value = true;
    try {
      const response = await api_ai.aiApi.chat(text, {
        dialect: ((_a = userStore.userInfo) == null ? void 0 : _a.dialect) || "mandarin",
        diabetes_type: ((_b = userStore.userInfo) == null ? void 0 : _b.diabetes_type) || "type2",
        target_low: ((_c = userStore.userInfo) == null ? void 0 : _c.target_low) || 3.9,
        target_high: ((_d = userStore.userInfo) == null ? void 0 : _d.target_high) || 7,
        conversation_history: history.value.slice(-10)
      });
      messages.value.push({
        role: "assistant",
        content: response.text,
        intent: response.intent,
        entities: response.entities,
        action: response.action,
        timestamp: Date.now()
      });
      return response;
    } catch (error) {
      messages.value.push({
        role: "assistant",
        content: "抱歉，我遇到了一点问题，请稍后再试。",
        timestamp: Date.now()
      });
      throw error;
    } finally {
      loading.value = false;
    }
  }
  function clearHistory() {
    messages.value = [];
  }
  return {
    messages,
    loading,
    history,
    lastMessages,
    sendMessage,
    clearHistory
  };
}, {
  persist: {
    key: "glucoease-chat",
    paths: ["messages"]
  }
});
exports.useChatStore = useChatStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/stores/chat.js.map
