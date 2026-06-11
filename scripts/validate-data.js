const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const dataDir = path.join(rootDir, "src", "data");

function readJson(fileName) {
  const filePath = path.join(dataDir, fileName);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const errors = [];

const questions = readJson("questions.json");
const resultsRaw = fs.readFileSync(path.join(dataDir, "results.json"), "utf8");
const results = JSON.parse(resultsRaw);
const variantMap = readJson("variantMap.json");
const scoringRules = readJson("scoringRules.json");

if (!Array.isArray(questions.questions) || questions.questions.length !== 21) {
  errors.push("questions.json 必须包含 21 道题。");
}

for (const question of questions.questions || []) {
  if (!Array.isArray(question.options) || question.options.length !== 4) {
    errors.push(`第 ${question.id} 题必须包含 4 个选项。`);
    continue;
  }

  for (const option of question.options) {
    if (!option.scores || typeof option.scores !== "object" || Object.keys(option.scores).length === 0) {
      errors.push(`第 ${question.id} 题选项 ${option.key} 缺少 scores。`);
    }
  }
}

const resultEntries = results.results && typeof results.results === "object" ? Object.entries(results.results) : [];
if (resultEntries.length !== 14) {
  errors.push("results.json 必须包含 14 位主结果。");
}

for (const [name, result] of resultEntries) {
  const variants = result.paidVariants && typeof result.paidVariants === "object" ? result.paidVariants : {};
  if (!Array.isArray(result.keywords) || result.keywords.length === 0) {
    errors.push(`${name} 缺少 keywords。`);
  }
  if (!result.free || !result.free.shareQuote) {
    errors.push(`${name} 缺少 free.shareQuote。`);
  }
  if (!result.free || !result.free.resonanceBook || !result.free.resonanceBook.title) {
    errors.push(`${name} 缺少 free.resonanceBook.title。`);
  }
  if (!result.free || !result.free.movie || !result.free.movie.title) {
    errors.push(`${name} 缺少 free.movie.title。`);
  }
  if (Object.keys(variants).length !== 3) {
    errors.push(`${name} 必须包含 3 个 paidVariants。`);
  }

  for (const [variantName, variant] of Object.entries(variants)) {
    if (!Array.isArray(variant.keywords) || variant.keywords.length === 0) {
      errors.push(`${name} + ${variantName} 缺少 paidVariants keywords。`);
    }
  }
}

if (!variantMap || typeof variantMap !== "object" || Object.keys(variantMap).length !== 14) {
  errors.push("variantMap.json 必须包含 14 位主结果。");
}

const legacyPhrases = [
  "入门读物",
  "入门书籍推荐",
  "查看我的完整精神底色报告",
];

for (const phrase of legacyPhrases) {
  if (resultsRaw.includes(phrase)) {
    errors.push(`results.json 仍包含旧字段或旧按钮文案：${phrase}`);
  }
}

const hiddenTieSteps = scoringRules.hiddenVariantTieRule && scoringRules.hiddenVariantTieRule.steps;
if (!Array.isArray(hiddenTieSteps) || hiddenTieSteps.length !== 3) {
  errors.push("scoringRules.json 必须包含 3 条隐藏副倾向并列处理规则。");
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("数据检查通过。");
