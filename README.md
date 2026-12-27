<p align="center">
  <a href="https://linjunwu985-alt.github.io/hmi-pattern-library/">
    <img src="online.svg" alt="在线访问网站" height="56">
  </a>
</p>

# HMI Atlas · Automotive HMI UX Pattern Library V1.0

[打开网站](https://linjunwu985-alt.github.io/hmi-pattern-library/) · [充电任务](https://linjunwu985-alt.github.io/hmi-pattern-library/#HMI-028) · [全球资料](https://linjunwu985-alt.github.io/hmi-pattern-library/#sources) · [GitHub 项目](https://linjunwu985-alt.github.io/hmi-pattern-library/#projects)

中文智能座舱交互设计研究工具。按 / 聚焦搜索，输入“已插枪未充电”，从等待计划、鉴权失败和充电回执的区别开始。打开组件与关系可以跳到充电计划。评审的通过项需附证据。

## 内容与边界

- 80 条 HMI 模式与 17 个 Agent 阶段。每条可查 12 种界面状态、9 类异常、5 条路径、6 种驾驶情境、5 种交互通道及 15 项评审。
- [模式数据](data/patterns.json) 存放完整卡片。[共享库](data/library.json) 包括 50 个候选组件、16 个流程模板、3,321 条关联、资料和项目。组件显示名根据归档编号和原任务语境整理。
- 2026-09-07 原始研究归档保留了 23 份来源与 11 条公开案例观察。已到原计划复核期，本次没有逐条重新核实。2026-12-13 增补 10 份国际资料。引用时核对版本、地区及适用车型。
- 2026-12-13 按 [GitHub 搜索](https://github.com/search?q=topic%3Aandroid-auto+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc) 的 487 个结果按 Star 降序选取前 20 项，另选 10 个专题项目。该样本偏向 Android Auto。星数只代表关注度，未对仓库运行质量作排名。仅链接原项目，复用代码请核对各自许可。
- G 为通用原则或限定平台的指引，O 为公开案例观察，C 为概念推演，I 为待验证假设。风险与频率是设计估计。L0–L3 仅用于本库人因风险初筛，与驾驶自动化等级及 ASIL 分开。全部内容用于设计学习与评审，未做实车、人因实验或安全合规验证。本站为独立研究项目，与 Apple 和各车企无隶属关系。

## 运行与维护

使用 Python 3.9 或更新版本，在仓库根目录运行

```sh
python3 check.py
python3 -m http.server 8764 --bind 127.0.0.1
```

访问 [本地站点](http://127.0.0.1:8764/)。站点需通过 HTTP 请求 JSON。GitHub Pages 从 main 根目录发布，无需构建或外部包。

1. 保留原 Pattern_ID。按现有字段补充新记录，更新维护日期、版本、证据类别及待验证项。修改 Agent 阶段时同步 app.js 中的中文短名。
2. 同步共享库中的引用、边、组件与流程，更新 app.js 中的统计文案和原则来源映射。新案例保留原文、市场、车型、版本、观察日期及不能证明的结论。
3. 执行检查脚本，并在桌面和手机宽度检验首页搜索、深链接、状态恢复和评审导入。数据检查无法代替设计验证。
4. 发布前仅提交公开研究内容。收藏、评审均存于当前浏览器本地，跨设备请导出评审 JSON。相同模式的导入会覆盖原评审。请勿输入敏感车辆或个人数据。
