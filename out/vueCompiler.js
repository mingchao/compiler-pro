"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compileVueFile = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const compiler = require('vue-template-compiler');
const { minify } = require('terser');
const { transformSync } = require('@babel/core');
async function compileVueFile(vueFilePath, config) {
    const content = fs.readFileSync(vueFilePath, 'utf-8');
    // 解析 Vue 单文件组件
    const parsed = compiler.parseComponent(content);
    if (!parsed.script || !parsed.template) {
        throw new Error('编译出错了，缺少template模版或者script标签');
    }
    // 提取 script 内容（参考旧扩展的方式）
    const scriptMatch = /([\S\s]*)export default \{([\S\s]*)\}/.exec(parsed.script.content);
    if (!scriptMatch) {
        throw new Error('编译出错了，script格式有误');
    }
    const scriptBefore = scriptMatch[1]; // export default 之前的内容
    const scriptOptions = scriptMatch[2]; // export default 对象的内容
    // 编译 template（参考旧扩展的方式）
    const { render, staticRenderFns } = compiler.compile(parsed.template.content, {
        whitespace: 'condense'
    });
    // 生成 render 函数（参考旧扩展的方式）
    const generateRenderFn = (str) => `function anonymous(){${str}}`;
    // 提取组件名称
    const componentName = extractComponentName(parsed.script.content);
    // 生成组件代码（参考旧扩展的方式）
    const compObj = `{render: ${generateRenderFn(render)}, staticRenderFns: [${staticRenderFns.map((i) => generateRenderFn(i))}], ${scriptOptions}}`;
    let code = `(function() {${scriptBefore};Vue.component("${componentName}",${compObj})})()`;
    // 使用 Babel 转换 ES6 到 ES5（参考旧扩展）
    const transCode = transformSync(code, {
        sourceType: 'script',
        presets: [require('@babel/preset-env')],
    });
    if (!transCode || !transCode.code) {
        throw new Error('转换es5失败');
    }
    let outputCode = transCode.code;
    // 压缩（如果需要）
    if (config.minify) {
        try {
            const result = await minify(outputCode, {
                compress: true,
                mangle: true,
                ...config.minifyOptions
            });
            if (!result.code) {
                throw new Error('js压缩失败');
            }
            outputCode = result.code;
        }
        catch (error) {
            throw new Error('js压缩失败: ' + error.message);
        }
    }
    // 写入文件
    const outputDir = getOutputDir(vueFilePath, config.out);
    const fileName = path.basename(vueFilePath, '.vue');
    const outputPath = path.join(outputDir, `${fileName}.vue.js`);
    ensureDir(outputDir);
    fs.writeFileSync(outputPath, outputCode, 'utf-8');
}
exports.compileVueFile = compileVueFile;
function extractComponentName(scriptContent) {
    const nameMatch = scriptContent.match(/name:\s*["']([^"']+)["']/);
    return nameMatch ? nameMatch[1] : 'Component';
}
function getOutputDir(vueFilePath, outPath) {
    const vueDir = path.dirname(vueFilePath);
    // 如果 outPath 是 './' 或 '.'，直接返回 vue 文件所在目录
    if (outPath === './' || outPath === '.' || outPath === '') {
        return vueDir;
    }
    return path.resolve(vueDir, outPath);
}
function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}
//# sourceMappingURL=vueCompiler.js.map