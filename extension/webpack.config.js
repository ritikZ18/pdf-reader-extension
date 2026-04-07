const path = require("path");
const fs = require("fs");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

module.exports = (env = {}, argv = {}) => {
  const target = env.target || "chrome";
  const mode = argv.mode || "production";
  const outDir = path.resolve(__dirname, "build", target);
  const baseManifest = readJson(path.resolve(__dirname, "manifest.json"));
  const targetManifest = readJson(path.resolve(__dirname, "manifests", `${target}.json`));
  const manifest = { ...baseManifest, ...targetManifest };

  return {
    mode,
    devtool: mode === "production" ? false : "cheap-module-source-map",
    entry: {
      popup: path.resolve(__dirname, "src/popup/popup.tsx"),
      viewer: path.resolve(__dirname, "src/pages/viewer.tsx"),
      background: path.resolve(__dirname, "src/background/service-worker.ts"),
      content: path.resolve(__dirname, "src/content/index.ts")
    },
    output: {
      filename: "[name].js",
      path: outDir,
      clean: true
    },
    resolve: {
      extensions: [".ts", ".tsx", ".js", ".jsx"],
      alias: {
        "@": path.resolve(__dirname, "src")
      }
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: "ts-loader",
          exclude: /node_modules/
        },
        {
          test: /\.css$/,
          use: [MiniCssExtractPlugin.loader, "css-loader"]
        }
      ]
    },
    plugins: [
      new CleanWebpackPlugin(),
      new MiniCssExtractPlugin({ filename: "[name].css" }),
      new HtmlWebpackPlugin({
        filename: "popup.html",
        template: path.resolve(__dirname, "src/popup/popup.html"),
        chunks: ["popup"]
      }),
      new HtmlWebpackPlugin({
        filename: "viewer.html",
        template: path.resolve(__dirname, "src/pages/viewer.html"),
        chunks: ["viewer"]
      }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: path.resolve(__dirname, "public"),
            to: outDir,
            noErrorOnMissing: true
          },
          {
            from: path.resolve(__dirname, "manifest.json"),
            to: path.resolve(outDir, "manifest.json"),
            transform: () => JSON.stringify(manifest, null, 2)
          }
        ]
      })
    ],
    optimization: {
      splitChunks: false,
      runtimeChunk: false
    }
  };
};
