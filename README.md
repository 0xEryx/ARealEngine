# ARealEngine

<p align="center">
  <img src="docs/assets/logo.png" alt="ARealEngine Logo" width="360" />
</p>

<p align="center">
  <strong>Author</strong> · Wiggins LYU · <a href="https://twitter.com/KonB_Wigg" target="_blank">@KonB_Wigg</a>
</p>

<p align="center">
  <a href="#中文">中文</a> · <a href="#english">English</a>
</p>

---

# 中文

**ARealEngine** 是一个基于浏览器的 AR 引擎：上传 3D 模型（GLB/GLTF），在手机浏览器中直接以增强现实查看，无需安装应用或格式转换。

## 系统架构

采用 **五层** 流水线：上传 → 处理 → 优化 → 渲染 → 查看。每层职责清晰，数据流标准化。

<p align="center">
  <img src="docs/assets/architecture.png" alt="ARealEngine 系统架构" width="720" />
</p>

| 层级 | 职责 |
|------|------|
| **Upload 上传层** | 文件上传（拖拽/选择）、校验、无状态存储 |
| **Processing 处理层** | 解析 GLB/GLTF、模式校验、元数据提取、预览描述 |
| **Optimization 优化层** | 几何/贴图优化、可选 Draco/KTX2、CDN 就绪资源 |
| **Rendering 渲染层** | Three.js 场景、WebGL、轨道控制、光照、WebXR 会话 |
| **Viewing 查看层** | UI（React + Tailwind）、AR Quick Look（iOS）、WebXR/ARCore（Android）、3D 回退 |

## 技术栈

<p align="center">
  <img src="docs/assets/tech-stack.png" alt="ARealEngine 技术栈" width="640" />
</p>

- **基础设施：** Vercel、Next.js  
- **AR 生态：** Android XR、ARCore、AR Quick Look  
- **3D 与 Web：** WebXR、Three.js  
- **前端：** React、TailwindCSS、model-viewer  

## 功能特点

- **Web 原生 AR** — 在 iOS（Safari）与 Android（WebXR/ARCore）浏览器内使用 AR，无需安装应用。
- **上传即看** — 上传 `.glb` / `.gltf`，即时 3D 预览与 AR 链接、二维码。
- **模块化设计** — 上传、处理、优化、渲染、查看分层，便于维护与扩展。
- **无服务器** — Next.js API + Vercel，全球部署、易扩展。
- **零门槛分享** — 分享链接或二维码，他人用手机打开即可进入 AR。

## 快速开始

> 本项目使用 **Yarn**，请使用 `yarn install`（不要用 `npm install`）。

### 1. 安装依赖

```bash
yarn install
```

### 2. 环境变量

创建 `.env`：

```env
DATABASE_URL="file:./dev.db"
# 可选：NEXT_PUBLIC_BASE_URL 分享链接
# 可选：OPENAI_API_KEY（AI Studio）
```

### 3. 数据库

```bash
yarn prisma generate
yarn prisma db push
```

### 4. 启动

```bash
yarn dev
```

访问 [http://localhost:3000](http://localhost:3000)。

## 使用流程

1. **首页** — 点击上传区域，选择 3D 文件（如 `.glb`、`.gltf`）。  
2. **选择文件** — 从设备选择模型，应用校验并准备。  
3. **预览** — 交互式 3D 预览（旋转、平移、缩放），点击 **上传** 生成 AR 会话。  
4. **二维码** — 上传后显示二维码，用手机扫码即可在 **3D 查看** 或 **AR 模式** 中打开。

在手机上先为 **物体预览**，再点 **在 AR 中查看** 将模型放置到真实环境中。

## 项目结构

```
├── app/
│   ├── api/          # upload、model、chat
│   ├── view/[id]/    # 模型查看与 AR
│   ├── studio/       # AI Studio
│   ├── layout.tsx
│   └── page.tsx
├── components/       # ModelViewer、Three.js
├── lib/              # 数据库与工具
├── prisma/           #  schema、迁移
├── public/           # 静态资源、上传文件
└── docs/
    └── assets/       # logo、架构图、技术栈图
```

## 现状与后续

**已实现：** GLB/GLTF 上传与渲染、响应式 UI、iOS/Android AR 唤起、实时 3D 预览、模块化代码、Vercel 部署。

**当前限制：** 超大模型（约 >50MB）可能遇到性能/超时；仅支持静态网格（无骨骼动画、变形、高级 PBR）；无多用户/共享 AR 锚点；无详细分析。

**后续计划：** Draco/KTX2 压缩、动画与材质控制、创作者面板/CMS、多用户 AR、嵌入用 SDK/API。

---

## License

MIT License。欢迎通过 Issue 与 Pull Request 参与。

---

# English

**ARealEngine** is a browser-based AR engine: upload 3D models (GLB/GLTF) and view them in Augmented Reality on mobile browsers—no native app, no installs, no format conversion.

## System Architecture

The engine uses a **five-layer** pipeline: Upload → Processing → Optimization → Rendering → Viewing. Each layer has a clear responsibility and standardized data flow.

<p align="center">
  <img src="docs/assets/architecture.png" alt="ARealEngine System Architecture" width="720" />
</p>

| Layer | Role |
|-------|------|
| **Upload** | File upload (drag-and-drop / picker), validation, serverless storage |
| **Processing** | Parse GLB/GLTF, validate schema, extract metadata, build preview descriptors |
| **Optimization** | Geometry/texture optimization, optional Draco/KTX2, CDN-ready assets |
| **Rendering** | Three.js scene, WebGL, orbit controls, lighting, WebXR session setup |
| **Viewing** | UI (React + Tailwind), AR Quick Look (iOS), WebXR/ARCore (Android), fallback 3D viewer |

## Technology Stack

<p align="center">
  <img src="docs/assets/tech-stack.png" alt="ARealEngine Technology Stack" width="640" />
</p>

- **Infrastructure:** Vercel, Next.js  
- **AR ecosystems:** Android XR, ARCore, AR Quick Look  
- **3D & Web:** WebXR, Three.js  
- **Frontend:** React, TailwindCSS, model-viewer  

## Features

- **Web-native AR** — Use AR in the browser on iOS (Safari) and Android (WebXR/ARCore); no app install.
- **Upload & view** — Upload `.glb` / `.gltf`; get instant 3D preview and AR-ready link + QR code.
- **Modular design** — Upload, processing, optimization, rendering, and viewing are separate layers for easier maintenance and extension.
- **Serverless** — Built on Next.js API routes and Vercel for global, scalable deployment.
- **Zero-barrier sharing** — Share a link or QR code; others open the model on mobile and enter AR with one tap.

## Quick Start

> **Package manager:** This project uses **Yarn**. Use `yarn install` (not `npm install`).

### 1. Install dependencies

```bash
yarn install
```

### 2. Environment

Create `.env`:

```env
DATABASE_URL="file:./dev.db"
# Optional: NEXT_PUBLIC_BASE_URL for share links
# Optional: OPENAI_API_KEY for AI Studio
```

### 3. Database

```bash
yarn prisma generate
yarn prisma db push
```

### 4. Run

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

## User Flow

1. **Homepage** — Tap the upload area and choose a 3D file (e.g. `.glb`, `.gltf`).  
2. **Select file** — Pick a model from your device; the app validates and prepares it.  
3. **Preview** — See an interactive 3D preview (rotate, pan, zoom); then tap **Upload** to process and create an AR session.  
4. **QR code** — After upload, a QR code is shown. Scan it on a mobile device to open the model in **3D viewer** or **View in AR** (when supported).

On mobile, users first see **Object Preview**, then **View in AR** to place the model in the real world at scale.

## Project Structure

```
├── app/
│   ├── api/          # upload, model, chat
│   ├── view/[id]/    # model view & AR
│   ├── studio/       # AI Studio
│   ├── layout.tsx
│   └── page.tsx
├── components/       # ModelViewer, Three.js
├── lib/              # DB, utilities
├── prisma/           # schema, migrations
├── public/           # static assets, uploads
└── docs/
    └── assets/       # logo, architecture, tech-stack images
```

## Results & Limitations

**Achieved:** GLB/GLTF upload and rendering, responsive UI, AR activation on iOS and Android, real-time 3D preview, modular codebase, Vercel deployment.

**Current limitations:** Large models (>~50MB) may hit performance/timeout limits; viewer supports static meshes (no skeletal animation, morph targets, or advanced PBR); no multi-user or shared AR anchoring; minimal analytics.

**Future work:** Draco/KTX2 compression, animation & material controls, creator dashboard/CMS, multi-user AR, and an SDK/API for embedding.

---

## License

MIT License. Contributions welcome via Issues and Pull Requests.
