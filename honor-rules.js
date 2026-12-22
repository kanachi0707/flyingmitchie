export const SETTINGS_KEY = "flying-mitchie:honor-editor:v1";
export const TIERS = ["legend","platinum","gold","silver","bronze","secret"];
export const METRICS = {
  rings: ["リング合計", "個"],
  rainbows: ["虹リング", "個"],
  score: ["スコア", "点"],
  maxCombo: ["最大コンボ", "回"],
  fish: ["魚", "匹"],
  stars: ["星", "個"],
  elapsed: ["タイム", "秒"]
};
export const OPS = {gte:"以上", gt:"超", eq:"ちょうど", lte:"以下", lt:"未満"};

export function checkRule([field, op, target], run) {
  const time = field === "elapsed";
  const actual = time ? Math.round(run.elapsed * 1000) : run[field];
  const value = time ? Math.round(target * 1000) : target;
  switch (op) {
    case "eq": return actual === value;
    case "gt": return actual > value;
    case "gte": return actual >= value;
    case "lt": return actual < value;
    case "lte": return actual <= value;
    default: return false;
  }
}

function describe([field, op, value]) {
  if (field === "elapsed") {
    const ms = Math.round(value * 1000);
    const min = String(Math.floor(ms / 60000)).padStart(2,"0");
    const sec = (ms % 60000 / 1000).toFixed(3).padStart(6,"0");
    return min + ":" + sec + OPS[op];
  }
  const [label,unit] = METRICS[field];
  const amount = value.toLocaleString("en-US") + unit;
  return (field === "score" ? "" : label) + amount + (op === "eq" ? "" : OPS[op]);
}

export function compileHonors(settings) {
  return settings.map(({tier,icon,name,rules,mode}) => ({
    tier, icon, name,
    condition: rules.map(describe).join(mode === "any" ? " または " : " ＋ "),
    earned: run => mode === "any" ? rules.some(rule => checkRule(rule,run))
      : rules.every(rule => checkRule(rule,run))
  })).sort((a,b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier));
}

export function validateSettings(items, defaults, limits) {
  if (!Array.isArray(items) || items.length !== defaults.length) throw Error("15種類の称号データが必要です。");
  const names = new Set();
  return items.map((entry,i) => {
    const {name,tier,icon,rules,mode} = entry ?? {};
    const fail = msg => { throw Error("No." + (i+1) + "：" + msg); };
    if (typeof name !== "string" || !name.trim() || Array.from(name.trim()).length > 12 || /[\p{Cc}\p{Cf}]/u.test(name))
      fail("称号名は1〜12文字で入力してください。");
    if (names.has(name.trim())) fail("同じ名前の称号があります。");
    names.add(name.trim());
    if (!TIERS.includes(tier) || icon !== defaults[i].icon || !["all","any"].includes(mode))
      fail("ランク・紋章・判定方法を確認してください。");
    if (!Array.isArray(rules) || !rules.length || rules.length > 7) fail("条件は1〜7件にしてください。");
    const data = rules.map(rule => {
      if (!Array.isArray(rule) || rule.length !== 3) fail("条件の形式が正しくありません。");
      const [field,op,n] = rule;
      if (typeof field !== "string" || typeof op !== "string" ||
          !Object.hasOwn(METRICS,field) || !Object.hasOwn(OPS,op)) fail("項目と比較方法を確認してください。");
      const precise = field === "elapsed" ? Math.round(n * 1000)/1000 === n : Number.isInteger(n);
      if (!Number.isFinite(n) || !precise || n < 0 || n > limits[field])
        fail(METRICS[field][0] + "は0〜" + limits[field] + METRICS[field][1] + "で指定してください。");
      return [field,op,n];
    });
    return {icon,tier,name:name.trim(),mode,rules:data};
  });
}
