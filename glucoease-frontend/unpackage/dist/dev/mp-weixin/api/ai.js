"use strict";
const utils_request = require("../utils/request.js");
const aiApi = {
  chat(message, options = {}) {
    return utils_request.api.post("/api/ai/chat", {
      message,
      dialect: options.dialect || "mandarin",
      diabetes_type: options.diabetes_type,
      target_low: options.target_low,
      target_high: options.target_high,
      conversation_history: options.conversation_history || []
    });
  }
};
exports.aiApi = aiApi;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/ai.js.map
