import commonjs from "@rollup/plugin-commonjs"; // 使用commonjs
import resolve from "@rollup/plugin-node-resolve"; // 加载第三方库

import { terser } from "rollup-plugin-terser"; // 压缩代码
import serve from "rollup-plugin-serve"; // 启动服务

import replace from "rollup-plugin-replace"; // 注入环境变量

const plugins = [
  commonjs(),
  resolve({
    extensions: [".js"],
  }),
  replace({
    "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
  }),
];

if (process.env.NODE_ENV === "development") {
  plugins.push(
    serve({
      port: process.env.PORT || 9001,
      contentBase: "./",
      historyApiFallback: '/README.md',
    })
  );
}
plugins.push(terser());

export default {
  plugins,
  input: "src/index.js",
  output: [
    // 浏览器全局 UMD（示例页与 <script> 直接引用）
    {
      name: "lt",
      file: "dist/lt.min.js",
      format: "umd",
      intro: "// const DEVELOPMENT = ",
    },
    // Node / CommonJS 产物
    {
      file: "dist/lt.cjs.js",
      format: "cjs",
      exports: "default",
    },
    // ES Module 产物（.mjs 避免包类型推断告警）
    {
      file: "dist/lt.esm.mjs",
      format: "esm",
    },
  ],
};
