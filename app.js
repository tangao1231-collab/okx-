// AI 交易助手 - 前端逻辑

const signalDisplay = document.getElementById("signalDisplay");
const signalMeta = document.getElementById("signalMeta");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const btnGenerate = document.getElementById("btnGenerate");
const btnStrategy = document.getElementById("btnStrategy");
const btnSend = document.getElementById("btnSend");
const connectionStatus = document.getElementById("connectionStatus");

// 模拟策略信号（实际可对接后端或直接调用指标计算）
function generateTrendSignal() {
  // 这里用随机 + 固定逻辑模拟日线趋势信号
  // 真实场景应调用后端或本地计算 MA + MACD
  const signals = [
    {
      side: "long",
      text: "做多信号",
      reason: "价格站上 MA20，MA20 > MA60，MACD 金叉且在零轴上方",
      sl: "根据 2×ATR 设置止损",
      tp: "风险回报比 1:1.8"
    },
    {
      side: "short",
      text: "做空信号",
      reason: "价格跌破 MA20，MA20 < MA60，MACD 死叉且在零轴下方",
      sl: "根据 2×ATR 设置止损",
      tp: "风险回报比 1:1.8"
    },
    {
      side: "none",
      text: "观望",
      reason: "当前均线缠绕或 MACD 动能不足，暂无明确趋势",
      sl: "-",
      tp: "-"
    }
  ];

  // 简单加权：让观望出现频率稍高
  const rand = Math.random();
  let signal;
  if (rand < 0.35) signal = signals[0];
  else if (rand < 0.7) signal = signals[1];
  else signal = signals[2];

  return signal;
}

function showSignal(signal) {
  signalDisplay.className = "signal-display";
  if (signal.side === "long") {
    signalDisplay.classList.add("signal-long");
    signalDisplay.textContent = "▲ " + signal.text;
  } else if (signal.side === "short") {
    signalDisplay.classList.add("signal-short");
    signalDisplay.textContent = "▼ " + signal.text;
  } else {
    signalDisplay.textContent = signal.text;
  }

  signalMeta.innerHTML = `
    <div>逻辑：${signal.reason}</div>
    <div>止损：${signal.sl}</div>
    <div>止盈：${signal.tp}</div>
    <div style="margin-top:6px;font-size:12px;opacity:0.7">信号仅供参考 · ${new Date().toLocaleString("zh-CN")}</div>
  `;
}

btnGenerate.addEventListener("click", () => {
  btnGenerate.disabled = true;
  btnGenerate.textContent = "生成中...";
  signalDisplay.innerHTML = `<div class="signal-placeholder">正在分析日线趋势...</div>`;
  signalMeta.innerHTML = "";

  setTimeout(() => {
    const signal = generateTrendSignal();
    showSignal(signal);
    btnGenerate.disabled = false;
    btnGenerate.textContent = "生成趋势信号";
  }, 800);
});

btnStrategy.addEventListener("click", () => {
  const strategyText = `
【日线趋势跟踪策略】

核心逻辑：
使用双均线（MA20 + MA60）识别中期趋势，结合 MACD 确认动量，ATR 管理止损。

多头入场：
• 价格站上 MA20 且 MA20 向上
• MA20 > MA60（多头排列）
• MACD 在零轴上方出现金叉或柱状图转正

空头入场：
• 价格跌破 MA20 且 MA20 向下
• MA20 < MA60（空头排列）
• MACD 在零轴下方出现死叉或柱状图转负

止损：入场价反向 1.5～2 倍 ATR
止盈：风险回报比 ≥ 1:1.8，或信号反转平仓
仓位：单笔风险控制在账户 0.5%～1.5%

注意：本策略适用于趋势行情，震荡市需谨慎使用。
  `.trim();

  addMessage("ai", strategyText);
});

// 聊天功能（目前为本地规则回复，后续可接真实 AI API）
function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleUserMessage(text) {
  addMessage("user", text);

  // 简单本地回复逻辑（演示用）
  setTimeout(() => {
    let reply = "收到你的问题。";
    const lower = text.toLowerCase();

    if (lower.includes("止损") || lower.includes("止盈")) {
      reply = "建议使用 ATR 动态止损：止损设在入场价反向 1.5～2 倍 ATR 的位置。止盈可按风险回报比 1:1.8 设置，或采用分批止盈 + 移动止损。";
    } else if (lower.includes("仓位") || lower.includes("风险")) {
      reply = "单笔交易建议风险不超过账户总资金的 1%。仓位计算公式：手数 ≈（账户资金 × 风险比例）÷（止损点数 × 每点价值）。";
    } else if (lower.includes("多") || lower.includes("空") || lower.includes("信号")) {
      reply = "当前策略以日线趋势跟踪为主。你可以点击「生成趋势信号」按钮获取基于均线 + MACD 的最新判断。";
    } else if (lower.includes("okx") || lower.includes("下单") || lower.includes("api")) {
      reply = "目前前端版本仅做信号展示。真实下单需要后端服务来安全保管 API Key。如果你需要，我可以帮你设计完整的后端对接方案。";
    } else {
      reply = "我可以帮你解释趋势策略规则、止损止盈设置、仓位管理等问题。也可以直接点击「生成趋势信号」查看当前模拟信号。";
    }

    addMessage("ai", reply);
  }, 500);
}

btnSend.addEventListener("click", () => {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  handleUserMessage(text);
});

chatInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    btnSend.click();
  }
});

// 底部导航简单切换（目前主要功能都在首页）
document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
    item.classList.add("active");
  });
});

// 模拟连接状态
setTimeout(() => {
  connectionStatus.textContent = "策略就绪";
  connectionStatus.classList.add("connected");
}, 1000);

// 注册 Service Worker（可选，提升 PWA 体验）
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    // 忽略注册失败
  });
}