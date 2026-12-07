import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
 testDir:"./tests/e2e",testMatch:"preschool-universal.spec.ts",timeout:180000,expect:{timeout:12000},retries:0,workers:1,
 use:{trace:"off",screenshot:"off",video:"off",locale:"el-GR",reducedMotion:"reduce"},
 projects:[
 {name:"desktop-chromium",use:{...devices["Desktop Chrome"]}},
 {name:"desktop-firefox",use:{...devices["Desktop Firefox"]}},
 {name:"android-chromium-emulated",use:{...devices["Pixel 7"]}},
 {name:"iphone-webkit-emulated",use:{...devices["iPhone 13"]}},
 {name:"ipad-webkit-emulated",use:{...devices["iPad (gen 7)"]}}
 ]
});
