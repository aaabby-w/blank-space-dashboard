const STORAGE_KEY = "skill-rules-dashboard:v1";

const ROLE_LABELS = {
  player: "玩家",
  npc: "NPC",
  boss: "Boss",
};

const ROLE_COLORS = {
  player: "#08746e",
  npc: "#af7817",
  boss: "#d45b48",
};

const A_DIRECTIONS = new Set(["attack", "heal", "defense", "buff", "debuff"]);

const DIRECTION_LABELS = {
  attack: "攻击",
  heal: "治疗",
  defense: "防御",
  buff: "增益",
  debuff: "减益",
  info: "信息",
  action: "行动",
  social: "社交",
  position: "位置 / 特殊",
};

const DEFAULT_ROLES = [
  {
    id: "role-player-1",
    name: "调查员 A",
    type: "player",
    maxHp: 100,
    hp: 100,
  },
  {
    id: "role-npc-1",
    name: "档案馆 NPC",
    type: "npc",
    maxHp: 70,
    hp: 70,
  },
  {
    id: "role-boss-1",
    name: "终章 Boss",
    type: "boss",
    maxHp: 180,
    hp: 180,
  },
];

const elements = {
  roleForm: document.querySelector("#roleForm"),
  newRoleName: document.querySelector("#newRoleName"),
  newRoleType: document.querySelector("#newRoleType"),
  newRoleMaxHp: document.querySelector("#newRoleMaxHp"),
  newRoleMaxWrap: document.querySelector("#newRoleMaxWrap"),
  roleList: document.querySelector("#roleList"),
  roleCount: document.querySelector("#roleCount"),
  playerCount: document.querySelector("#playerCount"),
  npcCount: document.querySelector("#npcCount"),
  bossCount: document.querySelector("#bossCount"),
  selectedRoleSelect: document.querySelector("#selectedRoleSelect"),
  selectedHpText: document.querySelector("#selectedHpText"),
  selectedMaxText: document.querySelector("#selectedMaxText"),
  selectedName: document.querySelector("#selectedName"),
  selectedState: document.querySelector("#selectedState"),
  selectedTypeBadge: document.querySelector("#selectedTypeBadge"),
  selectedHpBar: document.querySelector("#selectedHpBar"),
  healthRing: document.querySelector("#healthRing"),
  healthForm: document.querySelector("#healthForm"),
  healthAmount: document.querySelector("#healthAmount"),
  timeline: document.querySelector("#timeline"),
  clearLogButton: document.querySelector("#clearLogButton"),
  resetDemoButton: document.querySelector("#resetDemoButton"),
  auditForm: document.querySelector("#auditForm"),
  auditStatus: document.querySelector("#auditStatus"),
  auditResult: document.querySelector("#auditResult"),
  skillDirection: document.querySelector("#skillDirection"),
  skillValue: document.querySelector("#skillValue"),
  skillCd: document.querySelector("#skillCd"),
  skillScope: document.querySelector("#skillScope"),
  skillDuration: document.querySelector("#skillDuration"),
  skillPower: document.querySelector("#skillPower"),
};

let state = loadState();

function cloneDefaultRoles() {
  return DEFAULT_ROLES.map((role) => ({ ...role }));
}

function createDefaultState() {
  const roles = cloneDefaultRoles();
  return {
    roles,
    selectedId: roles[0].id,
    timeline: [
      {
        id: "log-seed-1",
        roleName: "调查员 A",
        operation: "damage",
        amount: 15,
        from: 100,
        to: 85,
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.roles) || parsed.roles.length === 0) {
      return createDefaultState();
    }
    return {
      roles: parsed.roles.map(normalizeRole),
      selectedId: parsed.selectedId || parsed.roles[0].id,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline.slice(0, 12) : [],
    };
  } catch (error) {
    return createDefaultState();
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // Local files in strict browsers may block storage; the app still works in memory.
  }
}

function normalizeRole(role) {
  const type = ROLE_LABELS[role.type] ? role.type : "player";
  const maxHp = type === "player" ? 100 : clamp(toNumber(role.maxHp, 80), 1, 999);
  const hp = clamp(toNumber(role.hp, maxHp), 0, maxHp);
  return {
    id: role.id || createId("role"),
    name: String(role.name || "未命名角色").slice(0, 24),
    type,
    maxHp,
    hp,
  };
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function toNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getSelectedRole() {
  const selected = state.roles.find((role) => role.id === state.selectedId);
  if (selected) return selected;
  state.selectedId = state.roles[0]?.id || "";
  return state.roles[0] || null;
}

function getHealthTone(role) {
  const ratio = role.maxHp === 0 ? 0 : role.hp / role.maxHp;
  if (ratio <= 0.25) return "#d45b48";
  if (ratio <= 0.55) return "#af7817";
  return ROLE_COLORS[role.type] || ROLE_COLORS.player;
}

function getHealthState(role) {
  const ratio = role.maxHp === 0 ? 0 : role.hp / role.maxHp;
  if (role.hp <= 0) return "无法行动";
  if (ratio <= 0.25) return "危险";
  if (ratio <= 0.55) return "受伤";
  return "状态稳定";
}

function render() {
  if (state.roles.length === 0) {
    state = createDefaultState();
  }
  const selected = getSelectedRole();
  renderMetrics();
  renderRoleList();
  renderSelectedRole(selected);
  renderTimeline();
  persist();
}

function renderMetrics() {
  const counts = state.roles.reduce(
    (acc, role) => {
      acc[role.type] += 1;
      return acc;
    },
    { player: 0, npc: 0, boss: 0 },
  );
  elements.roleCount.textContent = String(state.roles.length);
  elements.playerCount.textContent = String(counts.player);
  elements.npcCount.textContent = String(counts.npc);
  elements.bossCount.textContent = String(counts.boss);
}

function renderRoleList() {
  elements.roleList.innerHTML = state.roles
    .map((role) => {
      const ratio = role.maxHp === 0 ? 0 : clamp(role.hp / role.maxHp, 0, 1);
      const isSelected = role.id === state.selectedId;
      const maxDisabled = role.type === "player" ? "disabled" : "";
      const barColor = getHealthTone(role);
      return `
        <article class="role-card ${isSelected ? "is-selected" : ""}" data-role-id="${role.id}" data-type="${role.type}">
          <div class="role-card-head">
            <button class="select-button" type="button" data-action="select" title="选择角色" aria-label="选择 ${escapeHtml(role.name)}">⌖</button>
            <span class="type-badge" data-type="${role.type}">${ROLE_LABELS[role.type]}</span>
            <button class="icon-button danger" type="button" data-action="delete" title="删除角色" aria-label="删除 ${escapeHtml(role.name)}">×</button>
          </div>
          <label class="field wide">
            <span>姓名</span>
            <input data-action="rename" value="${escapeHtml(role.name)}" maxlength="24" />
          </label>
          <div class="inline-fields">
            <label class="field">
              <span>分类</span>
              <select data-action="change-type">
                <option value="player" ${role.type === "player" ? "selected" : ""}>玩家</option>
                <option value="npc" ${role.type === "npc" ? "selected" : ""}>NPC</option>
                <option value="boss" ${role.type === "boss" ? "selected" : ""}>Boss</option>
              </select>
            </label>
            <label class="field">
              <span>上限</span>
              <input data-action="change-max" type="number" min="1" max="999" value="${role.maxHp}" ${maxDisabled} />
            </label>
          </div>
          <div class="role-card-foot">
            <span>${role.hp} / ${role.maxHp}</span>
            <div class="bar" aria-hidden="true"><i style="width:${ratio * 100}%; background:${barColor}"></i></div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSelectedRole(role) {
  if (!role) return;
  const ratio = role.maxHp === 0 ? 0 : clamp(role.hp / role.maxHp, 0, 1);
  const percent = `${ratio * 100}%`;
  const tone = getHealthTone(role);

  elements.selectedRoleSelect.innerHTML = state.roles
    .map(
      (item) =>
        `<option value="${item.id}" ${item.id === role.id ? "selected" : ""}>${escapeHtml(item.name)} · ${ROLE_LABELS[item.type]}</option>`,
    )
    .join("");
  elements.selectedHpText.textContent = String(role.hp);
  elements.selectedMaxText.textContent = `/ ${role.maxHp}`;
  elements.selectedName.textContent = role.name;
  elements.selectedState.textContent = getHealthState(role);
  elements.selectedTypeBadge.textContent = ROLE_LABELS[role.type];
  elements.selectedTypeBadge.dataset.type = role.type;
  elements.selectedHpBar.style.width = percent;
  elements.selectedHpBar.style.background = tone;
  elements.healthRing.style.setProperty("--hp-ratio", String(ratio));
  elements.healthRing.style.setProperty("--ring-color", tone);
}

function renderTimeline() {
  if (state.timeline.length === 0) {
    elements.timeline.innerHTML = `<li class="empty-state">暂无结算记录</li>`;
    return;
  }
  elements.timeline.innerHTML = state.timeline
    .map((item) => {
      const actionText = {
        damage: `受到 ${item.amount} 点伤害`,
        heal: `回复 ${item.amount} 点生命`,
        set: `血量设为 ${item.to}`,
      }[item.operation];
      const time = new Intl.DateTimeFormat("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(item.createdAt));
      return `
        <li class="${item.operation}">
          <strong>${escapeHtml(item.roleName)} · ${actionText}</strong>
          <span>${item.from} → ${item.to} · ${time}</span>
        </li>
      `;
    })
    .join("");
}

function syncNewRoleMaxField() {
  const type = elements.newRoleType.value;
  const isPlayer = type === "player";
  elements.newRoleMaxHp.disabled = isPlayer;
  elements.newRoleMaxHp.value = isPlayer
    ? "100"
    : type === "boss" && elements.newRoleMaxHp.value === "100"
      ? "180"
      : elements.newRoleMaxHp.value || "80";
  elements.newRoleMaxWrap.classList.toggle("is-disabled", isPlayer);
}

function addRole(event) {
  event.preventDefault();
  const type = elements.newRoleType.value;
  const maxHp = type === "player" ? 100 : clamp(toNumber(elements.newRoleMaxHp.value, 80), 1, 999);
  const role = normalizeRole({
    id: createId("role"),
    name: elements.newRoleName.value.trim() || "未命名角色",
    type,
    maxHp,
    hp: maxHp,
  });
  state.roles.push(role);
  state.selectedId = role.id;
  elements.roleForm.reset();
  syncNewRoleMaxField();
  render();
}

function findRoleFromEvent(event) {
  const card = event.target.closest("[data-role-id]");
  if (!card) return null;
  return state.roles.find((role) => role.id === card.dataset.roleId) || null;
}

function handleRoleListClick(event) {
  const action = event.target.dataset.action;
  if (!action) return;
  const role = findRoleFromEvent(event);
  if (!role) return;

  if (action === "select") {
    state.selectedId = role.id;
    render();
  }

  if (action === "delete") {
    const confirmed = window.confirm(`删除角色「${role.name}」？`);
    if (!confirmed) return;
    state.roles = state.roles.filter((item) => item.id !== role.id);
    if (state.selectedId === role.id) {
      state.selectedId = state.roles[0]?.id || "";
    }
    render();
  }
}

function handleRoleListChange(event) {
  const action = event.target.dataset.action;
  if (!action) return;
  const role = findRoleFromEvent(event);
  if (!role) return;

  if (action === "rename") {
    role.name = event.target.value.trim() || "未命名角色";
  }

  if (action === "change-type") {
    role.type = event.target.value;
    if (role.type === "player") {
      role.maxHp = 100;
      role.hp = clamp(role.hp, 0, 100);
    }
    if (role.type !== "player" && role.maxHp === 100) {
      role.maxHp = role.type === "boss" ? 180 : 80;
      role.hp = clamp(role.hp, 0, role.maxHp);
    }
  }

  if (action === "change-max") {
    role.maxHp = clamp(toNumber(event.target.value, role.maxHp), 1, 999);
    role.hp = clamp(role.hp, 0, role.maxHp);
  }

  render();
}

function applyHealthChange(operation, amount) {
  const role = getSelectedRole();
  if (!role) return;
  const normalizedAmount = clamp(toNumber(amount, 0), 0, 999);
  const from = role.hp;
  let to = from;

  if (operation === "damage") {
    to = clamp(from - normalizedAmount, 0, role.maxHp);
  }

  if (operation === "heal") {
    to = clamp(from + normalizedAmount, 0, role.maxHp);
  }

  if (operation === "set") {
    to = clamp(normalizedAmount, 0, role.maxHp);
  }

  role.hp = to;
  state.timeline.unshift({
    id: createId("log"),
    roleName: role.name,
    operation,
    amount: normalizedAmount,
    from,
    to,
    createdAt: new Date().toISOString(),
  });
  state.timeline = state.timeline.slice(0, 12);
  render();
}

function handleHealthSubmit(event) {
  event.preventDefault();
  const data = new FormData(elements.healthForm);
  applyHealthChange(data.get("operation"), elements.healthAmount.value);
}

function handleQuickAction(event) {
  const button = event.target.closest("button[data-op]");
  if (!button) return;
  applyHealthChange(button.dataset.op, button.dataset.amount);
}

function clearTimeline() {
  state.timeline = [];
  render();
}

function resetDemo() {
  const confirmed = window.confirm("重置角色和结算记录？");
  if (!confirmed) return;
  state = createDefaultState();
  render();
}

function evaluateSkill() {
  const direction = elements.skillDirection.value;
  const value = clamp(toNumber(elements.skillValue.value, 0), 0, 999);
  const cd = Math.max(toNumber(elements.skillCd.value, 0), 0);
  const scope = elements.skillScope.value;
  const duration = elements.skillDuration.value;
  const power = elements.skillPower.value;
  const isA = A_DIRECTIONS.has(direction);
  const messages = [];
  let pass = true;

  if (isA) {
    messages.push(`归类：${DIRECTION_LABELS[direction]}属于 A 类，按血条相关技能审核。`);
    if (direction === "attack" && value > 100) {
      pass = false;
      messages.push("攻击对同一单体 1 小时累计结算不得超过 100。");
    }
    if (direction === "heal" && value > 100) {
      pass = false;
      messages.push("治疗对同一单体 1 小时累计回复不得超过 100，且回血后不能超过血量上限。");
    }
    if (direction === "defense" && value > 70) {
      pass = false;
      messages.push("防御类单条减免不得超过 70，常规技能不建议写绝对免疫。");
    }
    if ((direction === "buff" || direction === "debuff") && value > 50) {
      pass = false;
      messages.push("增益 / 减益单条对单体提升或削弱不得超过 50。");
    }
    if (scope === "group") {
      pass = false;
      messages.push("群体效果需要单独审核，通常应按人数削弱或改为单体。");
    }
    if (duration === "long") {
      pass = false;
      messages.push("长期持续需要单独审核，默认持续应为一次判定、一次行动或一个回合。");
    }
  } else {
    messages.push(`归类：${DIRECTION_LABELS[direction]}属于 B 类，按非血条技能审核。`);
    if (cd < 1) {
      pass = false;
      messages.push("B 类技能原则上 CD 不低于 1 小时，且按现实时间计算。");
    }
    if (power === "strong") {
      messages.push("强力 B 类建议掷 1d6 仅 6 成功，必要时加长 CD。");
    }
    if (power === "normal") {
      messages.push("普通 B 类建议掷 1d6，5-6 成功。");
    }
    if (power === "weak") {
      messages.push("弱效果可由 DM 降低难度，但仍应限制为每场景一次或至少 1 小时 CD。");
    }
    if (direction === "position") {
      messages.push("传送、绕路、特殊权限不能直接跳过核心流程。");
    }
    messages.push("B 类只能提供信息、方向、行动便利或风险控制，不能直接给最终答案。");
  }

  elements.auditStatus.textContent = pass ? "可通过" : "需调整";
  elements.auditStatus.classList.toggle("pass", pass);
  elements.auditStatus.classList.toggle("warn", !pass);
  elements.auditResult.innerHTML = `
    <h3>${pass ? "当前配置符合测试版上限" : "当前配置触发审核风险"}</h3>
    <ul>${messages.map((message) => `<li>${escapeHtml(message)}</li>`).join("")}</ul>
  `;
}

elements.roleForm.addEventListener("submit", addRole);
elements.newRoleType.addEventListener("change", syncNewRoleMaxField);
elements.roleList.addEventListener("click", handleRoleListClick);
elements.roleList.addEventListener("change", handleRoleListChange);
elements.selectedRoleSelect.addEventListener("change", (event) => {
  state.selectedId = event.target.value;
  render();
});
elements.healthForm.addEventListener("submit", handleHealthSubmit);
document.querySelector(".quick-actions").addEventListener("click", handleQuickAction);
elements.clearLogButton.addEventListener("click", clearTimeline);
elements.resetDemoButton.addEventListener("click", resetDemo);
elements.auditForm.addEventListener("input", evaluateSkill);
elements.auditForm.addEventListener("change", evaluateSkill);

syncNewRoleMaxField();
render();
evaluateSkill();
