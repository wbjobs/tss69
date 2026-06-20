## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端 (React + Three.js)"]
        A["3D 场景编辑器"] --> B["场景状态管理 (Zustand)"]
        B --> C["API 请求层"]
        C --> D["HTTP POST"]
    end
    subgraph Backend["后端 (Express.js)"]
        E["API 路由 /api/acoustics/calculate"] --> F["射线追踪引擎"]
        F --> G["RT60 计算模块"]
        F --> H["SPL 计算模块"]
    end
    D --> E
    G --> I["JSON 响应"]
    H --> I
    I --> C
    C --> J["仪表盘更新"]
    C --> K["声线更新"]
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Vite + TailwindCSS + Three.js（@react-three/fiber + @react-three/drei）
- **初始化工具**：vite-init（react-express-ts 模板）
- **后端**：Express@4 + TypeScript (ESM)
- **数据库**：无（纯计算服务）
- **状态管理**：Zustand

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 3D 声学可视化主页面 |

## 4. API 定义

### POST /api/acoustics/calculate

**请求体：**

```typescript
interface AcousticsRequest {
  walls: Array<{
    position: [number, number, number];
    size: [number, number, number];
    absorptionCoeff: number;
  }>;
  source: {
    position: [number, number, number];
    power: number;
  };
  listener: {
    position: [number, number, number];
  };
  roomSize: {
    width: number;
    height: number;
    depth: number;
  };
}
```

**响应体：**

```typescript
interface AcousticsResponse {
  rt60: number;
  spl: number;
  rays: Array<{
    from: [number, number, number];
    to: [number, number, number];
    reflections: number;
    intensity: number;
  }>;
}
```

## 5. 服务器架构

```mermaid
flowchart LR
    A["Controller<br/>acoustics.controller.ts"] --> B["Service<br/>acoustics.service.ts"]
    B --> C["Ray Tracer<br/>ray-tracer.ts"]
    C --> D["Room Model<br/>room-model.ts"]
```

## 6. 声学计算模型

### 6.1 射线追踪法

1. 从声源向各方向发射 N 条射线（默认 100 条）
2. 每条射线检测与墙壁/障碍物的交叉点
3. 在交叉点应用反射（入射角=反射角）和吸收（能量 × (1 - absorptionCoeff)）
4. 射线最多反射 R 次（默认 6 次），跟踪到达听众范围的射线
5. 累计到达听众的声能计算 SPL
6. 用 Sabine 公式辅助验证 RT60：RT60 = 0.161 × V / A（V=体积，A=总吸声量）

### 6.2 SPL 计算

- SPL = 10 × log10(到达听众的总声能 / 参考声能)
- 直达声 + 各反射声能量叠加

### 6.3 RT60 计算

- Sabine 公式：RT60 = 0.161 × V / (Σ Sᵢ × αᵢ)
- V = 房间体积，Sᵢ = 各面面积，αᵢ = 对应吸声系数

## 7. 前端组件结构

```
src/
├── components/
│   ├── Scene3D.tsx          # 3D 场景主组件
│   ├── DraggableCube.tsx    # 可拖拽立方体
│   ├── SoundSource.tsx      # 声源（点光源+球体）
│   ├── Listener.tsx         # 听众（小球）
│   ├── SoundRay.tsx         # 声线可视化
│   ├── Dashboard.tsx        # 2D 仪表盘面板
│   ├── GaugeChart.tsx       # 圆形仪表盘组件
│   └── Toolbar.tsx          # 工具栏
├── hooks/
│   └── useAcoustics.ts      # 声学计算 Hook
├── store/
│   └── useSceneStore.ts     # 场景状态管理
├── pages/
│   └── Home.tsx             # 主页面
├── utils/
│   └── api.ts               # API 请求工具
api/
├── controllers/
│   └── acoustics.controller.ts
├── services/
│   └── acoustics.service.ts
├── routes/
│   └── acoustics.routes.ts
└── index.ts
```
