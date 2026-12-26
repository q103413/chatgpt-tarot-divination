const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const fs = require("node:fs");
async function test() {
  const b = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
  });
  const p = await b.newPage({
    viewport: { width: 1366, height: 860 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  p.on("dialog", (d) => {
    if (d.type() === "alert") {
      errors.push(d.message());
      console.error(d.message());
    }
    d.accept();
  });
  p.setDefaultTimeout(5300);
  const url = pathToFileURL(resolve(__dirname, "../dist/index.html")).href;
  const route = async (k) => {
    await p.goto(url + "#" + k);
    await p.waitForSelector(k === "home" ? ".intro" : ".pagehead");
    await p.waitForTimeout(160);
  };
  const btn = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => btn(name).click();
  const seen = (s) => p.locator(s).first().waitFor();
  const check = async (name) => {
    await p.waitForTimeout(140);
    const overflow = await p.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    assert.equal(overflow, 0, "overflow " + name + " " + overflow);
    assert.deepEqual(errors, []);
    if (process.env.SHOTS) {
      await p.screenshot({ path: name + ".jpg", quality: 92, fullPage: true });
    }
    console.log("✓ " + name);
  };
  try {
    await route("home");
    await seen(".wheel canvas");
    await p.getByTitle("自动旋转").click();
    await p.getByTitle("暂停旋转").click();
    await click("占卜");
    assert.equal(await p.locator(".portal").count(), 2);
    await click("全部");
    await click("开启排盘");
    await p.locator("input[type=date]").fill("1998-05-06");
    await click("开始排盘");
    await seen(".columns");
    assert.deepEqual(await p.locator(".columns strong").allTextContents(), [
      ..."戊寅丁巳癸丑戊午",
    ]);
    await check("bazi");
    await click("保存档案");
    await click("继续问道");
    await click("回顾我的解读");
    await click("发送");
    await seen(".assistant");
    assert((await p.innerText(".assistant")).includes("癸丑"));
    await route("ziwei");
    await click("开始排盘");
    await seen(".palaces");
    assert.equal(await p.locator(".palaces button").count(), 12);
    await p.locator(".palaces button").nth(3).click();
    await check("ziwei");
    await route("qimen");
    await p.locator("input[type=date]").fill("2024-01-15");
    await p.locator("input[type=time]").fill("10:00");
    await click("开始排盘");
    await seen(".nine");
    assert.equal(await p.locator(".nine .tile").count(), 9);
    assert((await p.innerText(".results")).includes("陽遁8局"));
    await check("qimen");
    await route("match");
    await p.locator("input[type=date]").last().fill("1997-03-04");
    await click("开始排盘");
    await seen(".columns");
    assert.equal(await p.locator(".columns").count(), 2);
    await check("match");
    await route("kline");
    await click("生成主题图");
    await seen(".chart");
    await p.locator("input[type=range]").fill("31");
    assert((await p.innerText(".results")).includes("2029 年"));
    await check("kline");
    await route("calendar");
    await p.locator("input").fill("2024-02-10");
    await click("后一天");
    assert.equal(await p.locator("input").inputValue(), "2024-02-11");
    await check("calendar");
    await p.setViewportSize({ width: 375, height: 840 });
    await route("home");
    await check("phone");
    await click("今日灵签");
    await click("摇签");
    await seen(".fortune");
    await check("sign");
    await route("tarot");
    await click("抽取第2张");
    await click("抽取第3张");
    await click("抽取第5张");
    await seen(".face");
    assert.equal(await p.locator(".face").count(), 3);
    await check("tarot");
    await click("再试一次");
    await seen(".deck");
    await route("liuyao");
    await click("投掷铜钱");
    await seen(".partial i");
    await click("自动成卦");
    await seen(".hex");
    assert.equal(await p.locator(".hex i").count(), 12);
    await check("liuyao");
    await route("dream");
    await p.locator("textarea").fill("梦见我在海面飞翔");
    await click("探索意象");
    assert.equal(await p.locator(".results .tile").count(), 2);
    await check("dream");
    await route("archive");
    await p.reload();
    await seen(".record");
    await p.locator(".record button").first().click();
    await seen("dialog");
    const file = p.waitForEvent("download");
    await p.locator("dialog").getByTitle("导出解读").click();
    assert(fs.readFileSync(await (await file).path(), "utf8").includes("癸丑"));
    const png = p.waitForEvent("download");
    await click("星笺");
    assert.equal(
      fs
        .readFileSync(await (await png).path())
        .slice(1, 4)
        .toString(),
      "PNG",
    );
    await click("还原盘面");
    await seen(".columns");
    await route("archive");
    await p.getByTitle("删除记录").click();
    await seen(".empty");
    await check("archive");
    await route("ai");
    await click("在线 AI");
    const inputs = p.locator("dialog input");
    await inputs.nth(1).fill("https://mock.invalid/chat/completions");
    await inputs.nth(2).fill("model");
    await inputs.nth(3).fill("dummy-key");
    await click("保存设置");
    await click("在线 AI");
    let sent;
    await p.route("https://mock.invalid/**", (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({
        headers: { "Access-Control-Allow-Origin": "*" },
        json: { choices: [{ message: { content: "模拟解读" } }] },
      });
    });
    for (const text of ["第一问", "第二问"]) {
      await p.locator(".chat form input").fill(text);
      await click("发送");
      await p.locator(".chat form input:enabled").waitFor();
    }
    assert.equal(sent.messages.length, 4);
    assert.equal(sent.messages.at(-1).content, "第二问");
    assert(!JSON.stringify(sent).includes("梦见我"));
    assert(
      !(await p.evaluate(() => JSON.stringify(localStorage))).includes(
        "dummy-key",
      ),
    );
    await check("chat");
  } finally {
    await b.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
