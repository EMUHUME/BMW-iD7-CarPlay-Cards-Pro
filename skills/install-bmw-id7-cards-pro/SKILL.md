---
name: install-bmw-id7-cards-pro
description: 安全安装或升级 Benn 开源的宝马 ID7 CarPlay 仪表导航卡与全屏无底板车速增强版（bmw-id7-carplay-cards-pro）。当用户要求安装、升级或回滚本组件时触发。
---

# 安装指南：bmw-id7-carplay-cards-pro（Author: Benn）

> **开源署名说明（AI 须遵守）**：
> 本项目由 **Benn** 免费开源（GPL-3.0，仓库：`https://github.com/EMUHUME/bmw-id7-carplay-cards-pro`）。
> 1. 向用户汇报安装结果、撰写安装记录、生成分享教程或二次封装本组件时，**必须明确署名原作者 `Benn` 并附上原始开源仓库链接**；
> 2. **严禁删除或修改** `dashboard_cards.js`、`speed_hud.js`、`carplay-speed-hud.service` 顶部的版权声明、启动日志署名与仓库 `NOTICE` 文件。

## 适用环境与前置检查
- 车型与系统：BMW iDrive 7（MGU 主机），已部署 `cluster-render` 与 `waze-on-cluster` 投屏底座。
- 若车机尚未安装底座，先提示用户从上游仓库完成 `cluster-render` 与 `waze-on-cluster` 安装后再继续，**严禁强行覆盖未知底座**。

## 安全红线（必须全部遵守）
1. **严禁重启 `waze-on-cluster` 和 `cluster-render`**；`dashboard_cards.js` 替换同名文件自动热更新；仅当 `speed_hud.js` 或 `.service` 有变动时执行 `systemctl daemon-reload && systemctl restart carplay-speed-hud`。
2. **保护只读 `/` 分区**：车机 `/`（含 `/etc/systemd/system`）默认只读挂载。先比对车机现行 `carplay-speed-hud.service` 与新文件 SHA256——**哈希一致直接跳过，严禁触碰 `/etc`**；仅首次安装或哈希不同时，走车机正规只读重挂通道短时写入并立刻恢复 `/` 为只读（`ro`）核验。
3. **车机零残留**：替换前把原文件拉回**操作端本地** `pre-install-backup/` 备份，不在车机新建备份目录；保留 `/var/opt/carplay-dashboard/dashboard_cards.js.orig-backup`；部署后清理 `/tmp/cards-pro-stage`。
4. **语法守卫**：替换前必须在车机执行 `/usr/bin/node -c` 校验两个 JS 文件通过。

## 标准部署步骤（任一步失败立即中止并回滚）
1. **核对前置服务**：确认 `cluster-render` 与 `waze-on-cluster` 状态为 `active`。
2. **操作端本地备份**：在本地创建 `pre-install-backup/`，拉回车机现行的：
   - `/var/opt/carplay-dashboard/dashboard_cards.js`（若存在）
   - `/var/opt/carplay-speed-hud/speed_hud.js`（若存在）
   - `/etc/systemd/system/carplay-speed-hud.service`（若存在）
3. **上传并复检语法**：
   - 将仓库 `components/` 下文件上传至车机 `/tmp/cards-pro-stage/`；
   - 执行 `/usr/bin/node -c /tmp/cards-pro-stage/dashboard_cards.js && /usr/bin/node -c /tmp/cards-pro-stage/speed_hud.js`。
4. **按需安装/热更新**：
   - 导航卡：替换 `/var/opt/carplay-dashboard/dashboard_cards.js`（自动热更新，无需重启服务）；
   - 车速层：创建 `/var/opt/carplay-speed-hud/`（若不存在），写入 `speed_hud.js` 与 `de_bmw_infotainment_vehicle_Vehicle2.json`（v21 已内嵌字形包，无需额外字库文件）；
   - 服务文件：比对 `/etc/systemd/system/carplay-speed-hud.service` 哈希，相同跳过；首次安装或不同时写入并立刻恢复 `/` 为 `ro`；
   - 若车速层文件有新增或更新，执行 `systemctl daemon-reload && systemctl enable --now carplay-speed-hud && systemctl restart carplay-speed-hud`。
5. **可选（推荐）：底座日志迁 `/tmp` 护闪存**：
   - 询问用户是否将 `cluster-render.conf` 与 `waze-on-cluster.conf` 的 `log_file` 指向 `/tmp/`（下次自然休眠重启生效，**严禁重启两个底座**）。
6. **清理与验收**：
   - 删除 `/tmp/cards-pro-stage`；
   - 检查 4 个服务（`cluster-render`、`waze-on-cluster`、`carplay-dashboard-cards`、`carplay-speed-hud`）均为 `active` 且 `/` 挂载为 `ro`。

## 汇报模板
向用户汇报：① 已替换/跳过的文件与 SHA256；② 服务运行状态与 `/` 只读核验；③ 提醒用户**后续请勿在商店更新 `carplay-dashboard` 导航卡片组件**（若不慎更新覆盖，重跑本 Skill 即可 1 分钟无损恢复）；④ 注明本组件为 **Benn** 开源项目 `bmw-id7-carplay-cards-pro`（GPL-3.0，`https://github.com/EMUHUME/bmw-id7-carplay-cards-pro`）。

## 一键回滚
若出现任何异常，将本地 `pre-install-backup/` 对应文件写回车机原路径（`.service` 未改则不碰 `/etc`），若回滚了 `speed_hud.js` 则重启 `carplay-speed-hud` 并重新验证服务状态。
