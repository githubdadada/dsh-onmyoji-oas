/**
 * Client half of the Onmyoji bundle.
 *
 * Registers two slot cells that share one id:
 *   - sidebar.panellist / 'onmyoji'  -> the icon in the left sidebar
 *   - main            / 'onmyoji'  -> the OAS console page
 *
 * Data comes from the Host half's same-origin proxy (/onmyoji/api/*), so no
 * iframe, no CORS, and the page inherits the Harness theme and locale.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-onmyoji-console',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React

    const NS = 'onmyoji-console'
    const API = '/onmyoji/api'
    const CONTROL = '/onmyoji/backend'
    const BASELINE = '/onmyoji/baseline'
    const OAS_RUNTIME = '/onmyoji/oas-runtime'
    const BACKEND_RUNTIME = '/onmyoji/backend-runtime'
    const MODULES = '/onmyoji/modules'
    const CONSOLE_URL = 'http://127.0.0.1:8787'
    const OAS_DOCS = 'https://runhey.github.io/OnmyojiAutoScript-website/docs/user-manual/installation/'
    const OAS_REPO = 'https://github.com/runhey/OnmyojiAutoScript'

    // [key, zh, en] keeps both dictionaries structurally identical.
    const TEXT = [
      ['theme.title', '外观', 'Appearance'],
      ['theme.system', '跟随系统', 'System'],
      ['theme.light', '浅色', 'Light'],
      ['theme.dark', '深色', 'Dark'],
      ['duty.collapse', '收起侧栏', 'Collapse sidebar'],
      ['duty.expand', '展开侧栏', 'Expand sidebar'],
      ['records.progress', 'PAZ 任务进度', 'PAZ progress'],
      ['records.openTask', '配置任务', 'Configure task'],
      ['records.returnCurrent', '回到当前周期', 'Return to current period'],
      ['execution.paz', 'PAZ 已核实', 'Verified by PAZ'],
      ['execution.script', '脚本已结束，结果待核对', 'Script finished, verification pending'],
      ['records.remaining', '只看未完成和待确认', 'Hide completed'],
      ['records.allDone', '当前列表已全部完成', 'All listed tasks are complete'],
      ['records.snapshotHint', '正在查看历史记录', 'Viewing a historical snapshot'],
      ['plans.shortDefault', '默认次数', 'Default count'],
      ['plans.more', '规则与记录', 'Rule and history'],
      ['plans.timed', '按定时执行', 'Scheduled'],
      ['duty.paz', '查看账号进度', 'View progress'],
      ['duty.mismatch', '请核对角色绑定', 'Check character binding'],
      ['duty.queueHold', '队列暂停中', 'Queue paused'],
      ['devices.progress', '账号进度', 'Progress'],
      ['devices.manageTitle', '模拟器与设备', 'Emulators and devices'],
      ['diag.overview', '服务状态', 'Service status'],
      ['diag.readError', '部分状态读取失败', 'Some checks failed'],
      ['records.guardItems', '单项守护设置', 'Task automation settings'],
      ['history.review', '需关注', 'Needs attention'],
      ['history.filter', '执行状态', 'Execution status'],
      ['duty.work', '值守', 'Watchdesk'],
      ['duty.console', 'DSH 控制面板', 'DSH Console'],
      ['duty.history', '执行记录', 'Run history'],
      ["vision.title", "AI API 与费用", "AI APIs and costs"],
      ["vision.mimo", "小米 MiMo", "Xiaomi MiMo"],
      ["vision.qwen", "阿里云百炼 · 通义千问", "Alibaba Cloud · Qwen"],
      ["vision.compatible", "自定义兼容接口", "Custom compatible API"],
      ["vision.active", "当前恢复接口", "Active recovery API"],
      ["vision.legacy", "DeepSeek（环境配置）", "DeepSeek (environment)"],
      ["vision.off", "关闭", "Off"],
      ["vision.provider", "服务商", "Provider"],
      ["vision.enable", "启用此接口", "Use this API"],
      ["vision.disable", "关闭 AI 恢复", "Disable AI recovery"],
      ["vision.useLegacy", "使用环境配置", "Use environment configuration"],
      ["vision.model", "模型", "Model"],
      ["vision.endpoint", "API 地址", "API URL"],
      ["vision.key", "API 密钥", "API key"],
      ["vision.keepKey", "留空保留已保存的密钥", "Leave blank to keep the saved key"],
      ["vision.tokenField", "输出限制参数", "Output limit parameter"],
      ["vision.currency", "自定义价格币种", "Custom rate currency"],
      ["vision.inRate", "输入价 / 百万 token", "Input price / million tokens"],
      ["vision.cacheRate", "缓存输入价 / 百万 token", "Cached input price / million tokens"],
      ["vision.outRate", "输出价 / 百万 token", "Output price / million tokens"],
      ["vision.save", "保存配置", "Save configuration"],
      ["vision.saved", "配置已保存，下次任务生效", "Saved. Applies to new tasks."],
      ["vision.note", "每次使用一张截图，最多输出 96 token，每个任务最多调用两次。用量按供应商返回记录，费用按每百万 token 单价估算。留空使用已知默认价：DeepSeek 峰时美元价、小米境内人民币价。其他价格可自行填写。", "One screenshot per call, up to 96 output tokens and two calls per task. Usage comes from the API. Costs are estimates. Blank rates use supported defaults: DeepSeek peak USD or MiMo China CNY. Enter rates for other models."],
      ["vision.usage", "用量范围", "Usage period"],
      ["vision.today", "今日（北京时间）", "Today (Beijing time)"],
      ["vision.all", "累计", "All time"],
      ["vision.empty", "暂无调用记录", "No calls recorded"],
      ["vision.calls", "调用", "Calls"],
      ["vision.input", "输入 token", "Input tokens"],
      ["vision.cached", "缓存 token", "Cached tokens"],
      ["vision.output", "输出 token", "Output tokens"],
      ["vision.total", "总 token", "Total tokens"],
      ["vision.cost", "预估费用", "Estimated cost"],
      ["vision.unpriced", "待计费数据", "Calls without estimates"],
      ['duty.devices', '设备与诊断', 'Devices & diagnostics'],
      ['duty.tracks', '账号任务', 'Account tasks'],
      ['duty.tracksHint', '点账号查看日常、周常进度和守护设置。', 'Select an account to see daily and weekly progress and guard settings.'],
      ['duty.findTask', '添加任务', 'Add task'],
      ['duty.target', '派发账号', 'Target account'],
      ['duty.addFor', '为 {name} 添加任务', 'Add a task for {name}'],
      ['duty.onlineCount', '{online} / {total} 在线', '{online} / {total} online'],
      ['duty.matches', '{count} 项', '{count} tasks'],
      ['duty.clear', '清空搜索', 'Clear search'],
      ['duty.takeover', '人工接管中', 'Manual control'],
      ['duty.manualRun', '人工接管中，本次操作会直接运行任务。', 'Manual control is active. This will run the task immediately.'],
      ['duty.manualWait', '人工接管中，交回后才能执行队列。', 'The queue will wait until you hand back control.'],
      ['duty.pausedWait', '队列已暂停，继续队列后才会执行。', 'The task will wait until you resume the queue.'],
      ['duty.missingTarget', '原账号已不可用，请重新选择', 'Original account unavailable. Choose another account.'],
      ['duty.accountDevice', '账号 / 设备', 'Account / device'],
      ['duty.running', '正在执行', 'Running'],
      ['duty.next', '下次定时', 'Next schedule'],
      ['duty.noRun', '暂无执行', 'No active task'],
      ['duty.noDevices', '暂无可用设备', 'No available devices'],
      ['duty.openDevices', '查看设备', 'View devices'],
      ['duty.drop', '拖入任务', 'Drop a task'],
      ['duty.dropBlocked', '暂停派发', 'Dispatch unavailable'],
      ['duty.waitingTeam', '等待组队', 'Waiting for team'],
      ['duty.teamHead', '等待另一台设备轮到此任务', 'Waiting for the other device to reach this job'],
      ['duty.noHistory', '暂无执行结果', 'No recent results'],
      ['duty.allHistory', '查看全部记录', 'View all history'],
      ['duty.bank', '任务库', 'Task library'],
      ['duty.bankHint', '点击设置次数，拖入队列按默认值派发。', 'Click to set the count, or drag to a queue to dispatch with defaults.'],
      ['tasks.resetFilters', '清除搜索和筛选', 'Reset search and filters'],
      ['tasks.catalogEmpty', '任务库暂时没有任务', 'The task library is empty'],
      ['data.schedulesUnavailable', '定时状态暂不可用', 'Schedule status unavailable'],
      ['data.readFailed', '{name}读取失败', 'Could not load {name}'],
      ['data.errorDetails', '查看错误详情', 'Show error details'],
      ['account.switchDevice', '切换账号', 'Switch account'],
      ['account.allProgress', '全部账号进度', 'Progress for all accounts'],
      ['account.guardNotManaged', '这台设备尚未纳入账号守护。', 'Automation has not been set up for this device.'],
      ['account.guardReaderUnsupported', '当前设备不支持平安志读取，无法开启账号守护。', 'Account automation requires Pinganzhi reading support for this device.'],
      ['account.noReading', '待采集', 'Awaiting data'],
      ['account.readFailed', '读取失败', 'Read failed'],
      ['task.submitting', '正在提交…', 'Submitting…'],
      ['task.chooseAccount', '请先选择已连接的账号', 'Choose a connected account'],
      ['task.deviceDisabled', '该设备已停用，可在设备页启用', 'This device is disabled. Enable it in Devices.'],
      ['duty.accounts', '全部账号', 'All accounts'],
      ['duty.team', '组队', 'Team'],
      ['duty.leader', '队长', 'Leader'],
      ['duty.member', '队员', 'Member'],
      ['duty.swap', '对调队长与队员', 'Swap leader and member'],
      ['duty.needsWait', '需等待', 'Will wait'],
      ['duty.teamWait', '所选设备都轮到这组任务后，再一起提交。', 'The team starts once it reaches the front of every selected queue.'],
      ['duty.teamReady', '整组提交，所有设备就绪后一起执行。', 'The whole team starts when every selected device is ready.'],
      ['duty.teamSubmit', '提交组队', 'Submit team'],
      ['duty.teamTwo', '请选择两台不同、在线且未被人工接管的设备。', 'Choose two distinct online devices that are not under manual control.'],
      ['duty.teamUpgrade', '组队派发需更新后端。', 'Update the backend for team dispatch.'],
      ['duty.teamQueued', '组队任务已加入所选设备的队列。', 'Team added to the selected device queues.'],
      ['duty.secondMember', '第二名队员（可选）', 'Second member (optional)'],
      ['duty.teamDistinct', '请选择不同的在线设备，且设备未被人工接管。', 'Choose distinct online devices that are not under manual control.'],
      ['duty.courtyardPreset', '两台出发前先在庭院换御魂', 'Apply saved souls on both devices before starting'],
      ['duty.courtyardGroup', '庭院分组名称或序号', 'Courtyard group name or number'],
      ['duty.courtyardTeam', '庭院预设名称或序号', 'Courtyard preset name or number'],
      ['duty.invite', '请先确认队长的 OAS 邀请设置指向所选队员。', 'Check that the leader’s OAS invitation settings target the selected member.'],
      ['duty.wotu', '请先在游戏内组好队。此任务只执行战斗。', 'Form the team in the game first. This task only runs battles.'],
      ['duty.cancelTeam', '取消整组排队', 'Remove both team jobs'],
      ['duty.pauseTeam', '暂停整组', 'Pause team'],
      ['duty.resumeTeam', '继续整组', 'Resume team'],
      ['duty.stopTeam', '停止整组', 'Stop team'],
      ['duty.byAccount', '筛选账号', 'Filter by account'],
      ["reads.title", "PAZ 读取记录", "PAZ reads"],
      ["reads.sub", "当前设备：{name}（按设备筛选，新→旧）", "Device: {name} (filtered, newest first)"],
      ["reads.refresh", "刷新", "Refresh"],
      ["reads.all", "全部读取", "Read all"],
      ["reads.reading", "读取中…", "Reading…"],
      ["reads.ok", "成功", "OK"],
      ["reads.failAt", "失败于 {step}", "Failed at {step}"],
      ["reads.empty", "这台设备今天还没有读取记录", "No reads for this device today"],
      ["reads.monitor", "后台读取", "Background reading"],
      ["reads.interval", "采样间隔", "Sampling interval"],
      ["reads.minutes", "每 {n} 分钟", "Every {n} min"],
      ["reads.monitor.current", "下次读取", "Next read"],
      ["reads.monitor.waiting_device", "等待可用设备", "Waiting for device"],
      ["reads.monitor.takeover", "人工接管，等待交回", "Waiting for hand-back"],
      ["reads.monitor.busy", "设备忙，等待空闲", "Device busy"],
      ["reads.monitor.offline", "等待游戏在线", "Waiting for online game"],
      ["reads.monitor.role_changed", "角色已变更，请重新开启", "Role changed. Enable again."],
      ["reads.monitor.error", "读取失败，稍后重试", "Read failed. Retrying"],
      ["guard.daily","每日事项","Daily tasks"],
      ["guard.weekly","每周事项","Weekly tasks"],
      ["guard.taskOff","守护已关闭；已启用的定时可继续接手","Automation is off; enabled schedules can take over"],
      ["guard.title","账号守护","Account guardian"],
      ["guard.hint","按账号进度和任务开放时间检查每日、每周事项。","Checks daily and weekly tasks against account progress and availability."],
      ["guard.next","下次 {time} 检查（{reason}）","Next check {time} ({reason})"],
      ["guard.noReason","定期检查","periodic"],
      ["guard.checkNow","立即检查","Check now"],
      ["guard.defer","推迟 30 分钟","Defer 30 min"],
      ["guard.skip","本周期跳过","Skip this period"],
      ["guard.takeover","我来操作","Take over"],
      ["guard.release","交回守护","Hand back"],
      ["guard.pause","暂停守护","Pause automation"],
      ["guard.resume","恢复账号","Resume account"],
      ["guard.stop","停止本次","Stop this run"],
      ["guard.done","已完成","Done"],
      ["guard.run","已派发","Dispatched"],
      ["guard.read","需要读取","Needs a read"],
      ["guard.wait","等待中","Waiting"],
      ["guard.review","待核对","Needs a look"],
      ["guard.mismatch","角色不符","Role mismatch"],
      ["guard.deferred","已推迟","Deferred"],
      ["guard.skipped","本周期跳过","Skipped"],
      ["guard.idle","空闲","Idle"],
      ['plans.fixedCount', '固定 {n} 次', 'Fixed: {n} runs'],
      ['plans.defaultCount', '次数跟随任务默认设置；未设置次数的任务按自身规则执行', 'Runs follow task defaults; tasks without run counts use their own rules'],
      ['diag.moduleDescription', '本地模型所需依赖；模型文件需单独放置。', 'Dependencies for local models; model files are supplied separately.'],
      ["diag.summary", "状态与排障", "Status and troubleshooting"],
      ["diag.maintainOas", "OAS 更新与备份", "OAS updates and backups"],
      ["diag.environment", "安装与组件", "Installation and modules"],
      ["diag.advanced", "高级操作", "Advanced actions"],
      ["diag.simpleHint", "先确认运行状态；更新、安装和恢复按需打开。", "Check status first. Open updates, installation and recovery only when needed."],
      ["diag.localChangesHint", "OAS 有本地修改。镜像更新已受保护，不影响当前运行；更新前先核对并备份这些修改。", "OAS has local changes. Mirror updates are protected; current operation is unaffected. Review and back up the changes before updating."],
      ["diag.troubleshootHint", "遇到问题时先刷新状态；需要进一步排查时导出诊断包。", "Refresh status first. Export diagnostics when further investigation is needed."],
      ["diag.mirrorTitle", "镜像下载与更新（高级）", "Mirror download and update (advanced)"],
      ["diag.mirrorHint", "此入口直接维护配置的 OAS 目录；已有本地修改时不允许镜像更新。", "This manages the configured OAS directory directly. Mirror updates require a clean tracked working tree."],
      ["diag.pathsTitle", "配置与数据位置", "Configuration and data locations"],
      ["diag.sourceModeHint", "当前使用源码后端；便携包和它的可选组件是另一套环境，不是当前服务的必装项。", "The source backend is connected. The portable package and its modules are a separate, optional environment."],
      ["diag.advancedHint", "以下操作会启动任务、拉起设备或停止服务，请按需要执行。", "These actions may run due tasks, launch devices or stop the service."],
      ["diag.available", "可用", "Available"],
      ["diag.notDetected", "未检测到", "Not detected"],
      ['plans.upgradeBackend', '计划预览需要更新控制台后端；现有计划仍会正常执行。', 'Update the console backend to preview schedules. Existing schedules continue to run.'],
      ['plans.backendDefault', '后端默认设备', 'Backend default device'],
      ['plans.edit', '编辑计划', 'Edit schedule'],
      ['plans.confirm', '确认保存', 'Confirm and save'],
      ['plans.preview', '预览计划', 'Preview schedule'],
      ['plans.reviewHint', '先预览识别出的任务、时间与设备，确认后再保存。', 'Preview the task, timing and device before saving.'],
      ['maintenance.title', '安装、更新与恢复', 'Install, update and recover'],
      ['overview.sunday', '仅周日', 'Sundays only'],
      ['settings.options', '任务选项', 'Task options'],
      ['settings.count', '次数', 'Runs'],
      ['settings.device', '设备', 'Device'],
      ['settings.partial', '保存未全部完成：{saved}。未保存项：{failed}。请核对后重试。', 'Settings were not fully saved. Saved: {saved}. Failed: {failed}. Review before retrying.'],
      ['plans.noResult', '尚未执行', 'Not run yet'],
      ['plans.lastResult', '上次执行', 'Last execution'],
      ['plans.deleteConfirm', '删除这项计划？此操作不会停止已经运行的任务。', 'Delete this schedule? A running task will not be stopped.'],
      ['device.deleteConfirm', '删除设备 {name}？已保存的任务和计划可能仍引用它。', 'Delete device {name}? Saved tasks and schedules may still refer to it.'],
      ['observe.title', '设备画面与执行历史', 'Screen and execution history'],
      ['data.refreshed', '数据更新于 {time}', 'Updated at {time}'],
      ['data.catalogFailed', '任务目录读取失败，请重试', 'Task catalog could not be loaded. Retry to continue.'],
      ['data.partial', '部分数据读取失败；以下内容可能过期', 'Some data could not be loaded and may be stale'],
      ['data.health', '服务', 'Service'],
      ['data.catalog', '任务目录', 'Task catalog'],
      ['data.running', '运行状态', 'Execution status'],
      ['data.devices', '设备', 'Devices'],
      ['data.schedules', '计划', 'Schedules'],
      ['data.executions', '执行结果', 'Execution results'],
      ['data.maintenance', '维护信息', 'Maintenance'],
      ['diag.currentInstance', '当前连接的运行环境', 'Connected runtime'],
      ['diag.sourceInstance', '源码后端', 'Source backend'],
      ['diag.portableInstance', '面板服务', 'Panel service'],
      ['diag.unknownInstance', '来源未确认；请更新后端后再管理进程', 'Unknown origin; update the backend before managing processes'],
      ['diag.instanceHint', '下方维护按对象分组，停止或重启前请确认当前来源。', 'Maintenance is grouped by target. Check the connected runtime before stopping or restarting.'],
      ['diag.moduleMounted', '当前便携进程已挂载依赖；模型需另行配置', 'Mounted in the portable process; configure a model separately'],
      ['diag.modulePending', '文件已安装，当前进程尚未挂载；需启动或重启便携后端', 'Installed on disk, not mounted in the current process; start or restart the portable backend'],
      ['diag.moduleStopFirst', '先停止便携后端，再移除组件', 'Stop the portable backend before removing this component'],
      ['diag.maintenanceBusy', '已有维护操作，请等待完成', 'Wait for the current maintenance operation'],
      ['diag.result', '最近维护结果', 'Latest maintenance result'],
      ['error.timeout', '请求超时，操作可能仍在进行；请先刷新状态，避免重复提交。', 'Request timed out. The operation may still be running; refresh before retrying.'],
      ['task.moreSettings', '更多设置与说明', 'More settings and information'],
      ['task.invalidCount', '次数必须为 1–{max} 的整数', 'Runs must be an integer from 1 to {max}'],
      ['execution.empty', '暂无执行记录；开始任务后可在所有页面查看和停止。', 'No executions yet. Status and stop controls are available across all pages.'],
      ['execution.legacy', '旧版后端：此记录仅在当前页面保留', 'Older backend: this record is kept on this page only'],
      ['execution.details', '查看结果与步骤', 'View result and steps'],
      ['execution.retryConfirm', '重新运行整项任务可能重复已完成步骤，继续？', 'Running the task again may repeat completed steps. Continue?'],
      ['execution.statusUnavailable', '运行状态暂不可读，确认设备状态后再提交', 'Execution status is unavailable. Refresh before submitting.'],
      ['execution.submitted', '任务已提交，可在执行栏查看状态与结果', 'Task submitted. Follow its status and result in the execution panel.'],
      ['execution.partial', '部分步骤失败', 'Some steps failed'],
      ['execution.failed', '执行失败', 'Failed'],
      ['execution.succeeded', '已完成', 'Completed'],
      ['execution.unverified', '结果待核对', 'Result needs review'],
      ['execution.skipped', '本次未执行', 'Skipped this run'],
      ['execution.controlsUnavailable', '暂时无法确认这次执行，暂停和停止不可用。', 'Pause and stop are unavailable until this run is identified.'],
      ['execution.paused', '已暂停', 'Paused'],
      ['execution.stopped', '已停止', 'Stopped'],
      ['execution.interrupted', '已中断，结果待核对', 'Interrupted; result needs review'],
      // D05：能力缺失（UNSUPPORTED）不得显示成普通失败；Badge 另有专用文案。
      ['execution.unsupported', '能力暂缺，需人工补齐', 'Capability gap; manual follow-up needed'],
      ['execution.unknown', '结果待确认，请刷新运行状态', 'Result unknown; refresh execution status'],
      ['execution.stopping', '正在停止', 'Stopping'],
      ['execution.running', '运行中', 'Running'],
      ['execution.preparing', '正在准备', 'Preparing'],
      ['execution.title', '执行与结果', 'Executions and results'],
      ['actions.retryTask', '重新运行', 'Run again'],
      ['actions.settings', '设置', 'Settings'],
      ['actions.stopTask', '停止任务', 'Stop task'],
      ['actions.pauseTask', '暂停任务', 'Pause task'],
      ['actions.resumeTask', '继续任务', 'Resume task'],
      ['home.workbench', '拖动派任务', 'Assign tasks by dragging'],
      ['home.closeWorkbench', '返回任务列表', 'Return to task list'],
      ['home.collapseWorkbench', '收起拖动区', 'Collapse drag-and-drop'],
      ['home.progress', '一键日常待执行', 'Daily routine remaining'],
      ['home.noProgress', '查看平安志读数', 'Check account readings'],
      ['home.accountSettings', '查看账号进度', 'View account progress'],
      ['home.viewSchedules', '查看定时', 'View schedules'],
      ['account.automation', '日常与周常守护', 'Daily and weekly automation'],
      ['account.readDetails', '后台读取与历史记录', 'Background reads and history'],
      ['account.manualHint', '想自己玩时可接管游戏。结束后交回守护。', 'Take over to play manually. Return control when you are done.'],
      ['account.moreControls', '更多守护操作', 'More automation controls'],
      ['tasks.operatingOn', '任务将交给 {account}。可在详情里更换执行账号。', 'Tasks go to {account}. You can change the target in task details.'],
      ['tasks.pickAccount', '先在顶部选择执行账号。', 'Select an account at the top to run tasks.'],
      ['tasks.details', '任务详情', 'Task details'],
      ['plans.create', '新建定时', 'New schedule'],
      ['plans.resume', '恢复定时', 'Resume schedule'],
      ['plans.pause', '暂停定时', 'Pause schedule'],
      ['devices.current', '当前设备', 'Current device'],
      ['devices.reconnect', '重新连接', 'Reconnect'],
      ['devices.autoFrozen', '自动打开游戏已关闭', 'Automatic game launch is off'],
      ['devices.manualMode', '你正在操作游戏', 'You have control of the game'],
      ['devices.details', '连接设置', 'Connection settings'],
      ['diag.serviceActions', '管理后台服务', 'Manage background service'],
      ['diag.recheck', '重新检查', 'Check again'],
      ['diag.exportSupport', '导出诊断报告', 'Export diagnostic report'],
      ['diag.healthy', '后台服务正常', 'Background service is healthy'],
      ['diag.recover', '检查连接或启动后台服务。', 'Check the connection or start the background service.'],
      ['panel.label', 'Onmyoji', 'Onmyoji'],
      ['app.title', 'Onmyoji', 'Onmyoji'],
      ['account.current', '当前账号', 'Current account'],
      ['account.list', '我的账号', 'My accounts'],
      ['account.all', '全部账号', 'All accounts'],
      ['account.selected', '已选中', 'Selected'],
      ['account.execute', '本次执行账号', 'Account for this run'],
      ['account.waiting', '队列 · {count} 项', 'Queue · {count}'],
      ['account.next', '下次 · {time} · {task}', 'Next · {time} · {task}'],
      ['account.noNext', '暂无定时任务', 'No scheduled tasks'],
      ['account.idle', '空闲', 'Idle'],
      ['account.recordRole', '查看角色', 'View character'],
      ['account.logInCharacter', '在此设备登录所选角色', 'Log in as selected character'],
      ['account.switchingCharacter', '正在切换并核对角色', 'Switching and verifying character'],
      ['account.characterSwitch', '切换游戏角色', 'Switch game character'],
      ['account.bindingHint', '当前账号未绑定角色。可读取账号数据，或选择已有角色档案。', 'No character is linked. Read this account or select a saved character.'],
      ['account.bindingAvailable', '已读取当前角色。绑定后，支持账号核对的任务可使用这个档案。', 'Character data is available. Link it to use account checks for supported tasks.'],
      ['account.otherRecord', '正在查看其他角色的档案。', 'Viewing a different character’s records.'],
      ['account.bindingChanged', '读到的角色与原绑定不同，请核对后更新绑定。', 'The observed character differs from the linked character. Review the binding.'],
      ['queue.title', '任务队列', 'Task queue'],
      ['queue.add', '加入队列', 'Add to queue'],
      ['queue.added', '已加入该账号的任务队列', 'Added to this account’s queue'],
      ['queue.pause', '暂停队列', 'Pause queue'],
      ['queue.resume', '继续队列', 'Resume queue'],
      ['queue.paused', '已暂停', 'Paused'],
      ['queue.cancel', '取消排队', 'Remove from queue'],
      ['queue.moveUp', '上移', 'Move up'],
      ['queue.waiting', '{count} 项等待', '{count} waiting'],
      ['queue.empty', '没有等待中的任务', 'No tasks waiting'],
      ['queue.dispatching', '正在提交', 'Submitting'],
      ['queue.interrupted', '结果待核对', 'Result needs review'],
      ['queue.unavailable', '暂时无法读取队列，请刷新', 'Queue unavailable. Refresh to retry.'],
      ['queue.unsupported', '当前后端不支持手动队列，请更新后端', 'This backend has no manual queue; update the backend'],
      ['queue.dragTitle', '任务库', 'Task library'],
      ['queue.dragHint', '把任务拖到目标账号。空闲时立即开始，忙时加入队列。也可以点开任务选择账号。', 'Drag a task onto an account. It starts when idle or joins the queue. You can also open a task to pick an account.'],
      ['queue.dragEmpty', '没有匹配的任务', 'No task matches'],
      ['queue.dragCount', '{n} 项 · 常用在前', '{n} tasks · most used first'],
      ['queue.search', '搜索任务、模块或说明', 'Search tasks, modules or notes'],
      ['queue.used', '{n} 次', '{n} runs'],
      ['queue.dragLabel', '{task} · 拖到账号卡片', '{task} · drag to an account card'],
      ['queue.dropHint', '放手后交给 {name}', 'Drop to hand to {name}'],
      ['queue.dropOffline', '该账号离线，暂不接任务', 'This account is offline and cannot take tasks'],
      ['queue.dropped', '已交给 {name}', 'Handed to {name}'],
      ['plan.title', '这次会怎么跑', 'How this run is planned'],
      ['plan.done', '已完成', 'Done'],
      ['plan.skipped', '已跳过', 'Skipped'],
      ['plan.review', '待核对', 'Needs review'],
      ['plan.run', '待执行', 'To run'],
      ['plan.counts', '待执行 {run} · 已跳过 {skipped}', 'To run {run} · Skipped {skipped}'],
      ['plan.hint', '按这个账号当天的进度：已完成和未开放的不重跑，次数一致的只补剩余', 'Planned from this account’s progress today: finished or unavailable items are not re-run, matching counters only top up what is left'],
      ['plan.role', '账号 {role}', 'Account {role}'],
      ['plan.mismatch', '实际角色与绑定不一致（实际 {observed} / 绑定 {bound}），已暂停这个账号的一键日常，请先核对绑定', 'Observed character does not match the binding (observed {observed} / bound {bound}). The daily run for this account is paused until the binding is checked'],
      ['plan.noRole', '这个账号今天还没有进度读数，全部按未完成处理', 'No progress has been read for this account today; everything is treated as not done'],
      ['plan.unavailable', '这次无法按账号进度分批，请更新后端', 'This backend cannot plan by account progress; update the backend'],
      ['buckets.title', '这次的结果', 'Result by status'],
      ['buckets.hint', '只有拿到业务证据才算已完成；脚本跑完但没证据的归到待核对', 'Only business evidence counts as done; runs without evidence are listed as needing review'],
      ['status.on', '服务已连接', 'Service connected'],
      ['status.off', '本地服务离线', 'Service offline'],
      ['status.deviceOn', '设备在线', 'Device online'],
      ['status.deviceOff', '设备离线', 'Device offline'],
      ['actions.refresh', '刷新', 'Refresh'],
      ['actions.openConsole', '打开原控制台', 'Open console'],
      ['actions.docs', '安装文档', 'Install docs'],
      ['actions.repo', 'GitHub 仓库', 'GitHub repo'],
      ['actions.run', '运行一次', 'Run once'],
      ['actions.running', '执行中…', 'Running…'],
      ['actions.save', '保存为默认', 'Save defaults'],
      ['actions.saving', '保存中…', 'Saving…'],
      ['actions.close', '关闭', 'Close'],
      ['actions.delete', '删除', 'Delete'],
      ['actions.enable', '启用', 'Enable'],
      ['actions.disable', '停用', 'Disable'],
      ['actions.connect', '连接', 'Connect'],
      ['actions.warm', '打开游戏', 'Open game'],
      ['actions.setCurrent', '设为当前', 'Use device'],
      ['actions.add', '添加设备', 'Add device'],
      ['actions.adding', '添加中…', 'Adding…'],
      ['actions.create', '创建计划', 'Create schedule'],
      ['actions.creating', '创建中…', 'Creating…'],
      ['actions.more', '显示更多', 'Show more'],
      ['actions.checkUpdate', '检查更新', 'Check updates'],
      ['actions.checking', '检查中…', 'Checking…'],
      ['actions.tick', '检查到期任务', 'Check due tasks'],
      ['actions.warmAll', '拉起已启用设备', 'Warm enabled devices'],
      ['actions.export', '导出诊断包', 'Export diagnostics'],
      ['actions.exporting', '导出中…', 'Exporting…'],
      ['actions.retry', '重试', 'Retry'],
      ['tab.overview', '总览', 'Overview'],
      ['tab.records', '账号', 'Account'],
      ['tab.tasks', '任务', 'Tasks'],
      ['tab.plans', '定时', 'Schedules'],
      ['tab.devices', '设备', 'Devices'],
      ['tab.diagnostics', '诊断', 'Diagnostics'],
      ['records.daily', '每日', 'Daily'],
      ['records.weekly', '每周', 'Weekly'],
      ['records.role', '角色', 'Character'],
      ['records.snapshot', '记录时间', 'Record time'],
      ['records.current', '当前周期', 'Current period'],
      ['records.captured', '读取于 {time}', 'Read at {time}'],
      ['records.noCapture', '本周期暂无读取记录', 'No capture for this period'],
      ['records.summary', '已完成 {done}/{total} 项', '{done}/{total} complete'],
      ['records.done', '已完成', 'Complete'],
      ['records.pending', '未完成', 'Incomplete'],
      ['records.unknown', '待确认', 'Unknown'],
      ['records.unavailable', '未开放', 'Unavailable'],
      ['records.observed', 'PAZ 读数', 'PAZ reading'],
      ['records.verified', 'OAS 已验证', 'Verified by OAS'],
      ['records.manual', '手动标记', 'Marked manually'],
      ['records.empty', '暂无角色记录', 'No character records yet'],
      ['records.capture', '读取 PAZ', 'Read PAZ'],
      ['records.capturing', '正在读取账号数据…', 'Reading account data…'],
      ['records.capturedNotice', '已更新当前角色的任务进度', 'Task progress updated for the current character'],
      ['records.selectDevice', '请选择在线且支持读取的账号。游戏未就绪时可用「拉起游戏」。', 'Select an online account that supports reading. Use Launch game if it is not ready.'],
      ['records.captureUnsupported', '当前后端不支持设备读取，请更新 OAS 后端。', 'Update the OAS backend to read account data from a device.'],
      ['records.hidden', '本周期的任务已全部隐藏。', 'All tasks in this period are hidden.'],
      ['records.import', '导入已有任务快照', 'Import an existing task snapshot'],
      ['records.file', '选择任务快照', 'Choose a task snapshot'],
      ['records.confirm', '确认导入', 'Confirm import'],
      ['records.imported', '已导入任务快照', 'Task snapshot imported'],
      ['records.unsupported', '当前后端没有任务记录功能，请更新 OAS 后端。', 'Update the OAS backend to use task records.'],
      ['common.loading', '正在读取…', 'Loading…'],
      ['common.none', '无', 'None'],
      ['common.unknown', '未知', 'Unknown'],
      ['common.empty', '暂无数据', 'No data'],
      ['common.online', '在线', 'Online'],
      ['common.offline', '离线', 'Offline'],
      ['common.device', '设备', 'Device'],
      ['common.task', '任务', 'Task'],
      ['common.count', '次', 'runs'],
      ['common.nextRun', '下次', 'Next'],
      ['common.lastRun', '上次', 'Last'],
      ['common.service', '服务', 'Service'],
      ['common.version', '版本', 'Version'],
      ['common.branch', '分支', 'Branch'],
      ['common.commit', '提交', 'Commit'],
      ['common.dirty', '本地改动', 'Local changes'],
      ['common.mode', '模式', 'Mode'],
      ['common.notSelected', '未选择', 'Not selected'],
      ['common.notSet', '未标记', 'Not set'],
      ['common.followDevice', '跟随当前设备', 'Follow current device'],
      ['overview.eyebrow', 'OVERVIEW', 'OVERVIEW'],
      ['overview.title', 'OAS 总览', 'OAS overview'],
      ['overview.subtitle', '本地 OnmyojiAutoScript 的运行状态、版本与官方入口', 'Local OnmyojiAutoScript status, version, and official links'],
      ['overview.heroReadyTitle', '设备已连接', 'Device connected'],
      ['overview.heroReadyBody', '当前设备：{name}。提交后会检查游戏状态，再执行任务。', 'Current device: {name}. The game is checked before execution.'],
      ['overview.heroRunTitle', '任务正在执行', 'Task running'],
      ['overview.heroRunBody', '{task} 正在 {device} 上运行，可随时停止。', '{task} is running on {device}; stop it at any time.'],
      ['overview.heroIdleTitle', '先连接一台设备', 'Connect a device'],
      ['overview.heroIdleBody', '连接模拟器并确认阴阳师已打开，再开始一键日常或单项任务。', 'Connect an emulator, make sure Onmyoji is open, then start a routine or a single task.'],
      ['overview.heroRuntimeTitle', '先启动服务', 'Start the service'],
      ['overview.heroRuntimeBody', '后端已安装但未运行，点击启动；首次启动需要几秒。', 'The backend is installed but not running. Start it; the first launch takes a few seconds.'],
      ['overview.heroInstallTitle', '安装服务', 'Install the service'],
      ['overview.heroInstallBody', '自动安装 Python、控制台和 OAS；不需要 .app，也不需要手动装 Python。macOS arm64 核心约 534MiB。', 'Installs Python, the console, and OAS automatically; no .app and no manual Python setup. About 700MB on first run.'],
      ['overview.oneclick', '一键日常', 'Daily routine'],
      ['overview.browseTasks', '浏览任务库', 'Browse tasks'],
      ['overview.manageDevices', '管理设备', 'Manage devices'],
      ['overview.metricDevice', '当前设备', 'Current device'],
      ['overview.metricTasks', '可执行任务', 'Runnable tasks'],
      ['overview.metricNext', '下一项计划', 'Next schedule'],
      ['overview.metricOas', 'OAS 任务入口', 'OAS task entries'],
      ['overview.running', '当前执行', 'Now running'],
      ['overview.noRunning', '当前没有运行中的任务', 'No task is running'],
      ['overview.noRunningHint', '启动后这里会显示执行设备与停止入口', 'The running device and stop control appear here'],
      ['overview.frequent', '常用任务', 'Frequent tasks'],
      ['overview.sequence', '一键日常执行序', 'Daily routine order'],
      ['overview.allTasks', '全部任务', 'All tasks'],
      ['overview.oasTitle', 'OnmyojiAutoScript', 'OnmyojiAutoScript'],
      ['overview.oasBody', '上游仓库与本地工作树状态', 'Upstream repository and local work tree'],
      ['overview.updateHint', '只读检查，不会改动工作区', 'Read-only check; the work tree is not modified'],
      ['overview.previewHint', '预览只读，不会修改工作区', 'Preview is read-only; the work tree is not modified'],
      ['overview.preview', '预览变更', 'Preview changes'],
      ['overview.previewing', '预览中…', 'Previewing…'],
      ['overview.apply', '确认更新', 'Apply update'],
      ['overview.applying', '更新中…', 'Updating…'],
      ['overview.rollback', '回滚上一版', 'Roll back'],
      ['overview.rollingBack', '回滚中…', 'Rolling back…'],
      ['overview.previewSummary', '将应用 {n} 个提交，改动 {m} 个文件；本地脏文件 {d} 个。', 'Applies {n} commits, {m} files; {d} dirty local files.'],
      ['overview.dirtyNote', '本地改动会先 stash；冲突会如实上报并保留。', 'Local changes are stashed first; conflicts are reported and preserved.'],
      ['overview.applyConfirm', '更新前会自动备份；确定应用上游更新？', 'A backup is created first. Apply the upstream update?'],
      ['overview.rollbackConfirm', '回滚会重置 OAS 工作树到上一份备份，确定？', 'Roll back the OAS work tree to the last backup?'],
      ['overview.updateDone', '更新完成', 'Update finished'],
      ['overview.rollbackDone', '回滚完成', 'Rollback finished'],
      ['overview.previewFirst', '请先预览变更', 'Preview changes first'],
      ['overview.steps', '步骤', 'Steps'],
      ['overview.restartNote', '更新后建议重启本地服务，使新代码完全生效。', 'Restart the local service after updating so the new code takes effect.'],
      ['overview.upToDate', '与远端同步', 'Up to date with upstream'],
      ['overview.behind', '远端领先 {n} 个提交', 'Upstream is ahead by {n} commits'],
      ['overview.ahead', '本地领先 {n} 个提交', 'Local is ahead by {n} commits'],
      ['overview.checkFailed', '检查失败', 'Check failed'],
      ['task.expired', '已过期', 'Expired'],
      ['task.frozen', '已冻结', 'Frozen'],
      ['task.unwired', '尚无入口', 'No entry'],
      ['task.disabled', '已停用', 'Disabled'],
      ['task.enabled', '已启用', 'Enabled'],
      ['task.setup', '查看与运行 →', 'Configure & run →'],
      ['task.count', '次数', 'Runs'],
      ['task.taskId', '任务 ID', 'Task ID'],
      ['task.source', '来源', 'Source'],
      ['task.entry', '代码入口', 'Entry'],
      ['task.note', '说明', 'Note'],
      ['task.device', '运行设备', 'Device'],
      ['task.advanced', '高级信息', 'Advanced'],
      ['task.options.more', '更多选项', 'More options'],
      ['task.options.advanced', '高级选项（一般无需修改）', 'Advanced options (usually not needed)'],
      ['task.options.count', '项', 'items'],
      ['task.energy', '体力', 'Energy'],
      ['task.disabledReason.expired', '活动已过期', 'The event has expired'],
      ['task.disabledReason.frozen', '这项任务暂时无法运行', 'This task cannot run while frozen'],
      ['task.disabledReason.unwired', '此任务还没有执行入口', 'This task has no execution entry yet'],
      ['task.disabledReason.off', '任务已停用', 'The task is disabled'],
      ['task.disabledReason.noDevice', '所选设备离线', 'The selected device is offline'],
      ['task.disabledReason.busy', '设备正在执行其他任务', 'The device is running another task'],
      ['cycle.daily', '每日', 'Daily'],
      ['cycle.weekly', '每周', 'Weekly'],
      ['cycle.event', '活动', 'Event'],
      ['cycle.other', '任务', 'Task'],
      ['kind.must_do', '日常', 'Routine'],
      ['kind.farm', '刷本', 'Farm'],
      ['kind.reward_only', '领奖', 'Reward'],
      ['kind.activity', '活动', 'Event'],
      ['kind.other', '任务', 'Task'],
      ['tasks.eyebrow', 'TASK LIBRARY', 'TASK LIBRARY'],
      ['tasks.title', '任务库', 'Task library'],
      ['tasks.subtitle', '选择任务即可按当前配置运行；需要调整时打开设置。', 'Run with the displayed settings, or open Settings to adjust them.'],
      ['tasks.search', '搜索任务、模块或说明', 'Search tasks, modules, or notes'],
      ['tasks.all', '全部', 'All'],
      ['tasks.ready', '已启用', 'Enabled'],
      ['tasks.daily', '每日', 'Daily'],
      ['tasks.dailyDungeons', '日常副本', 'Daily dungeons'],
      ['tasks.clearSearch', '清空搜索', 'Clear search'],
      ['tasks.orochiName', '八岐大蛇（御魂）', 'Orochi (Souls)'],
      ['tasks.orochiDescription', '刷取御魂。可设置次数，选择单人、队长或队员。', 'Farm Souls. Set the number of runs and choose solo, leader, or member.'],
      ['tasks.legacySouls', '御魂（旧入口）', 'Souls (legacy)'],
      ['tasks.legacySoulsDescription', '请到「任务 → 日常副本」使用「八岐大蛇（御魂）」。', 'Use Orochi (Souls) under Tasks → Daily dungeons.'],
      ['tasks.weekly', '每周', 'Weekly'],
      ['tasks.event', '活动', 'Event'],
      ['tasks.found', '找到 {n} 项 · 已显示 {m} 项', '{n} found · {m} shown'],
      ['tasks.noMatch', '没有匹配任务，试试其他关键词或筛选条件', 'No matching task; try another keyword or filter'],
      ['plans.eyebrow', 'SCHEDULES', 'SCHEDULES'],
      ['plans.title', '计划', 'Schedules'],
      ['plans.subtitle', '用一句话创建定时任务；到点后仍按设备与任务门禁执行', 'Create a schedule from one sentence; device and task gates still apply'],
      ['plans.addTitle', '添加计划', 'Add schedule'],
      ['plans.addHint', '例如「结界寄养每六小时05分执行一次」', 'For example: “run kekkai foster every 6 hours at minute 5”'],
      ['plans.rule', '执行规则', 'Rule'],
      ['plans.placeholder', '每天 10:05 执行一键日常', 'Every day at 10:05 run the daily routine'],
      ['plans.existing', '已创建的计划', 'Created schedules'],
      ['plans.count', '{n} 项计划，{m} 项启用', '{n} schedules, {m} enabled'],
      ['plans.paused', '已暂停', 'Paused'],
      ['plans.guardianNext', '守护下次检查 {time}', 'Next automation check {time}'],
      ['plans.enabled', '已启用', 'Enabled'],
      ['plans.guardianManaged', '由守护执行', 'Managed by guardian'],
      ['plans.takeoverHeld', '人工接管中，定时暂缓', 'Scheduled runs held during takeover'],
      ['plans.runOnce', '运行一次', 'Run once'],
      ['plans.noPlans', '此范围内还没有定时计划', 'No schedules in this view'],
      ['plans.ruleMissing', '规则未提供', 'Rule unavailable'],
      ['devices.eyebrow', 'DEVICES', 'DEVICES'],
      ['devices.title', '设备', 'Devices'],
      ['devices.guess', '模拟器', 'Emulator'],
      ['devices.subtitle', '管理模拟器连接、账号标记与手动拉起', 'Manage emulator connections, account labels, and warm-up'],
      ['devices.serial', 'ADB serial', 'ADB serial'],
      ['devices.name', '显示名称', 'Display name'],
      ['devices.observedCharacter', '最近读取的角色', 'Last read character'],
      ['devices.rename', '改名', 'Rename'],
      ['devices.renameSave', '保存名称', 'Save name'],
      ['devices.renameCancel', '取消', 'Cancel'],
      ['devices.renamed', '设备名称已更新', 'Device name updated'],
      ['devices.namePlaceholder', '我的模拟器', 'My emulator'],
      ['devices.serialPlaceholder', '127.0.0.1:5555', '127.0.0.1:5555'],
      ['devices.addTitle', '添加设备', 'Add device'],
      ['devices.manage', '设备管理 · 启停与删除', 'Manage devices · enable and delete'],
      ['devices.running', '正在执行', 'Running'],
      ['devices.noDevices', '尚未登记设备，可在下方添加模拟器的 ADB 地址', 'No device registered; add an emulator ADB address below'],
      ['devices.offlineHint', '设备离线时先启动模拟器，再点「连接」', 'Start the emulator first, then press Connect'],
      ['diag.eyebrow', 'DIAGNOSTICS', 'DIAGNOSTICS'],
      ['diag.title', '诊断', 'Diagnostics'],
      ['diag.subtitle', '运行状态、OAS 工作树与高级入口', 'Runtime state, OAS work tree, and advanced actions'],
      ['diag.actions', '运行操作', 'Runtime actions'],
      ['diag.scheduler', '调度器', 'Scheduler'],
      ['diag.schedulesEnabled', '{n} 项启用计划', '{n} enabled schedules'],
      ['diag.stopped', '已停止', 'Stopped'],
      ['diag.running', '运行中', 'Running'],
      ['diag.oasTree', 'OAS 工作树', 'OAS work tree'],
      ['diag.ticks', '累计轮询', 'Ticks'],
      ['diag.overdue', '到点未跑', 'Overdue'],
      ['diag.devicesReady', '设备就绪', 'Devices ready'],
      ['diag.autostart', '自动拉起', 'Auto start'],
      ['diag.autostartOn', '已启用', 'Enabled'],
      ['diag.autostartOff', '未启用', 'Disabled'],
      ['diag.exported', '诊断包已生成', 'Diagnostics archive created'],
      ['diag.exportPath', '路径', 'Path'],
      ['diag.healthOffline', '本地服务不可用', 'The local service is unavailable'],
      ['diag.evidence', '证据库', 'Evidence DB'],
      ['diag.screenshots', '截图目录', 'Screenshots'],
      ['diag.exportDir', '导出目录', 'Export dir'],
      ['diag.consoleUrl', '控制台地址', 'Console URL'],
      ['diag.configPath', '配置文件', 'Config file'],
      ['diag.baseline', 'OAS 基线', 'OAS baseline'],
      ['diag.baselineDesc', '完整 git 历史 + 工作树快照，存于插件数据目录；上游删除后可从基线恢复', 'Full git history plus a work-tree snapshot, kept in the plugin data directory; restore after an upstream loss'],
      ['diag.baselineCreate', '创建基线', 'Create baseline'],
      ['diag.baselineCreating', '正在打包…', 'Packing…'],
      ['diag.baselineCreated', '基线已创建', 'Baseline created'],
      ['diag.baselineEmpty', '还没有基线', 'No baseline yet'],
      ['diag.baselineRestore', '恢复到新目录', 'Restore to a new directory'],
      ['diag.baselineRestoring', '恢复中…', 'Restoring…'],
      ['diag.baselineRestored', '已恢复到新目录', 'Restored to a new directory'],
      ['diag.baselineConfirmRestore', '将把基线克隆到一个新目录，不覆盖现有 OAS；继续？', 'Clone this baseline into a new directory; the existing OAS is untouched. Continue?'],
      ['diag.baselineUnavailable', '未找到 OAS git 仓库', 'OAS git repository not found'],
      ['diag.baselineDir', '基线目录', 'Baseline dir'],
      ['diag.baselineHead', '当前 OAS', 'Current OAS'],
      ['diag.baselineDirty', '工作树改动 {n} 项', '{n} work-tree changes'],
      ['diag.baselineDirtyLabel', '工作树改动', 'Work-tree changes'],
      ['diag.baselineSize', '大小', 'Size'],
      ['diag.baselineCreatedAt', '创建时间', 'Created'],
      ['diag.baselineCommit', '提交', 'Commit'],
      ['diag.baselineUntracked', '未跟踪 {n} 项', '{n} untracked'],
      ['diag.baselineNote', '基线包含完整提交历史；工作树 patch 与未跟踪文件归档另存，恢复时一并应用。', 'The baseline includes full commit history; the work-tree patch and untracked archive are stored beside it and re-applied on restore.'],
      ['diag.oasRuntime', 'OAS 运行时', 'OAS runtime'],
      ['diag.oasRuntimeDesc', '从配置的 GitHub 镜像下载/更新 OAS；不依赖上游仓库是否存活', 'Download/update OAS from the configured GitHub mirror; upstream availability is not required'],
      ['diag.oasMirror', '镜像地址', 'Mirror URL'],
      ['diag.oasLocal', '本地目录', 'Local path'],
      ['diag.oasInstall', '下载 OAS', 'Download OAS'],
      ['diag.oasInstalling', '下载中…', 'Downloading…'],
      ['diag.oasInstalled', 'OAS 已下载', 'OAS downloaded'],
      ['diag.oasUpdateNow', '更新到最新', 'Update to latest'],
      ['diag.oasUpdating', '更新中…', 'Updating…'],
      ['diag.oasUpdated', 'OAS 已更新', 'OAS updated'],
      ['diag.oasUpToDate', '已是最新', 'Up to date'],
      ['diag.oasBehind', '落后 {n} 个提交', '{n} commits behind'],
      ['diag.oasAhead', '本地领先 {n} 个提交', '{n} commits ahead'],
      ['diag.oasNoMirror', '未配置镜像地址', 'Mirror URL is not configured'],
      ['diag.oasMirrorHint', '在 ~/.dsh/onmyoji-oas.json 填写 oasMirrorUrl', 'Set oasMirrorUrl in ~/.dsh/onmyoji-oas.json'],
      ['diag.oasNotInstalled', '尚未安装 OAS', 'OAS is not installed'],
      ['diag.oasUpdateHint', '下载或更新后请重启控制台，使新代码生效。', 'Restart the console after downloading or updating.'],
      ['diag.oasTrackedDirty', '已保护本地修改：镜像更新暂不可用，当前运行不受影响。请先核对并备份修改。', 'The update is blocked by uncommitted tracked changes'],
      ['diag.oasInstallHint', '将克隆到 {path}；目标目录非空时不会覆盖', 'Clones into {path}; a non-empty target is not overwritten'],
      ['diag.backendRuntime', '服务', 'Service'],
      ['diag.backendRuntimeDesc', '一键安装 Python + 控制台 + OAS；不需要 .app，也不需要手动装 Python', 'Install Python, console, and OAS in one click; no .app and no manual Python setup'],
      ['diag.backendInstall', '安装服务', 'Install service'],
      ['diag.backendInstalling', '安装中…（首次可能较久）', 'Installing… (the first run can take a while)'],
      ['diag.backendInstallingShort', '安装中…', 'Installing…'],
      ['diag.backendInstalled', '后端已安装', 'Backend installed'],
      ['diag.backendStart', '启动服务', 'Start service'],
      ['diag.backendStarting', '启动中…', 'Starting…'],
      ['diag.backendStop', '停止服务', 'Stop service'],
      ['diag.backendStopping', '停止中…', 'Stopping…'],
      ['diag.backendDir', '安装目录', 'Install directory'],
      ['diag.backendBundle', '安装包', 'Bundle'],
      ['diag.backendPlatform', '平台', 'Platform'],
      ['diag.backendLog', '安装/启动日志', 'Install / start log'],
      ['diag.backendNotInstalled', '尚未安装', 'Not installed'],
      ['diag.backendRunning', '运行中', 'Running'],
      ['diag.backendStopped', '未运行', 'Stopped'],
      ['diag.backendNoBundle', '未配置安装包地址', 'Bundle URL is not configured'],
      ['diag.backendConfirmInstall', '将下载并安装核心包到 {dir}，macOS arm64 约 464MiB，继续？', 'Download and install the core package into {dir} (about 464MiB on macOS arm64). Continue?'],
      ['diag.backendConfirmStop', '停止服务？', 'Stop the service?'],
      ['diag.backendOas', 'OAS', 'OAS'],
      ['diag.backendOasReady', '已包含', 'Included'],
      ['diag.backendOasMissing', '缺失', 'Missing'],
      ['diag.backendStarted', '后端已安装并启动', 'Backend installed and started'],
      ['diag.coreVersion', '核心包版本', 'Core version'],
      ['diag.oasVersion', '内置 OAS', 'Bundled OAS'],
      ['diag.oasUpstream', '上游', 'upstream'],
      ['diag.checkCore', '检查更新', 'Check for updates'],
      ['diag.coreChecking', '检查中…', 'Checking…'],
      ['diag.coreUpToDate', '核心包已是最新', 'Core is up to date'],
      ['diag.coreUpdateAvailable', '发现核心包 {version}', 'Core {version} is available'],
      ['diag.coreUpdate', '更新到 {version}', 'Update to {version}'],
      ['diag.coreUpdateHint', 'OAS 随核心包更新；不操作 Git、分支或 stash。', 'OAS updates with the core package; no Git, branches, or stashes.'],
      ['diag.coreCheckHint', '可以检查是否有新的核心包；更新不会覆盖配置、计划或历史。', 'Check for a newer core package; updates keep config, plans, and history.'],
      ['diag.backendUpdateHint', 'OAS 随核心包更新；首次安装或更新后会自动启动。', 'OAS updates with the core package; it starts automatically after install or update.'],
      ['diag.modules', '可选组件', 'Optional components'],
      ['diag.modulesDesc', '核心已包含 OAS 日常功能；需要本地 LLM 时再装这个运行时，不装不影响任务。', 'The core already runs OAS. Install this runtime only if you need the local LLM.'],
      ['diag.moduleLocalLlm', '本地 LLM 运行时', 'Local LLM runtime'],
      ['diag.moduleInstalled', '已安装', 'Installed'],
      ['diag.moduleNotInstalled', '未安装', 'Not installed'],
      ['diag.moduleInstall', '安装组件', 'Install module'],
      ['diag.moduleInstalling', '组件安装中…', 'Installing module…'],
      ['diag.moduleRemove', '移除组件', 'Remove module'],
      ['diag.moduleRemoveConfirm', '移除 {name}？请先停止便携后端；模型文件不会被删除。', 'Remove {name}? Stop the portable backend first. Model files are not deleted.'],
      ['diag.moduleInstallConfirm', '将下载 {name}（约 {size}），继续？', 'Download {name} (about {size})?'],
      ['diag.moduleRestartHint', '安装组件后重启服务生效；移除组件前先停止服务。', 'Restart the service after installing; stop it before removing a module.'],
      ['diag.moduleModelHint', '组件不包含模型；本地模型目录：{path}。依赖安装成功不代表模型已就绪。', 'Models are not included. Local model directory: {path}. Installed dependencies do not mean the model is ready.'],
      ['diag.moduleUnsupported', '当前平台暂不支持该组件', 'This module is not available on this platform'],
      ['diag.moduleSize', '组件大小', 'Module size'],
      ['diag.moduleRequiresCore', '需要核心版本', 'Requires core'],
      ['diag.moduleCoreVersion', '当前核心 {current}，组件需要 {required} 或更高。', 'Current core {current}; this module requires {required} or newer.'],
      ['diag.moduleError', '组件安装失败', 'Module install failed'],
      ['diag.moduleRestart', '重启服务', 'Restart service'],
      ['diag.moduleRestarting', '重启中…', 'Restarting…'],
      ['diag.moduleCoreMissing', '请先安装便携后端；组件安装会校验核心版本。', 'Install the portable backend first; module installation validates the core version.'],
      ['overview.installBackend', '安装服务', 'Install service'],
      ['overview.startBackendRuntime', '启动服务', 'Start service'],
      ['rail.screen', '设备画面', 'Device screen'],
      ['rail.refresh', '刷新画面', 'Refresh screen'],
      ['rail.recent', '最近执行', 'Recent runs'],
      ['rail.noShot', '点击「刷新画面」查看当前设备', 'Press Refresh screen to capture the device'],
      ['rail.needDevice', '请先选择设备', 'Select a device first'],
      ['rail.noRecent', '暂无执行记录', 'No run recorded'],
      ['rail.captured', '截于 {time}', 'Captured {time}'],
      ['rail.live', 'LIVE VIEW', 'LIVE VIEW'],
      ['modal.eyebrow', 'TASK', 'TASK'],
      ['toast.refreshed', '数据已刷新', 'Data refreshed'],
      ['toast.started', '已提交任务，正在等待执行结果', 'Task submitted; waiting for the result'],
      ['toast.done', '执行完成', 'Run finished'],
      ['toast.stopped', '停止指令已发送', 'Stop requested'],
      ['toast.saved', '任务默认配置已保存', 'Task defaults saved'],
      ['toast.toggled', '任务开关已更新', 'Task switch updated'],
      ['toast.backendStarted', '本地服务已启动', 'Local service started'],
      ['toast.connected', '连接指令已发送', 'Connect requested'],
      ['toast.warmed', '拉起指令已发送', 'Warm-up requested'],
      ['toast.deviceAdded', '设备已登记', 'Device registered'],
      ['toast.deviceDeleted', '设备已删除', 'Device deleted'],
      ['toast.deviceUpdated', '设备状态已更新', 'Device state updated'],
      ['toast.scheduleCreated', '计划已创建', 'Schedule created'],
      ['toast.scheduleUpdated', '计划状态已更新', 'Schedule updated'],
      ['toast.scheduleRun', '已提交计划，正在等待执行结果', 'Schedule submitted; waiting for the result'],
      ['toast.scheduleDeleted', '计划已删除', 'Schedule deleted'],
      ['toast.ticked', '已检查到期任务', 'Due tasks checked'],
      ['toast.warmedAll', '已触发设备拉起', 'Warm-up triggered'],
      ['toast.updated', '已获取远端状态', 'Upstream state refreshed'],
      ['toast.failed', '操作未完成', 'The operation did not complete'],
      ['toast.noDevice', '请先在设备页登记并连接模拟器', 'Register and connect an emulator first'],
    ]
    const ZH = {}
    const EN = {}
    for (const [key, zh, en] of TEXT) {
      ZH[key] = zh
      EN[key] = en
    }
    const DICTS = { zh: ZH, en: EN }

    function enc(value) {
      return encodeURIComponent(String(value ?? ''))
    }

    function safeConsoleHref(value) {
      try {
        const url = new URL(value || CONSOLE_URL)
        return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : CONSOLE_URL
      } catch { return CONSOLE_URL }
    }

    function sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms))
    }

    function fmtBytes(value) {
      const size = Number(value) || 0
      if (!size) return '—'
      const mb = size / 1024 / 1024
      return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`
    }

    function tf(t, key, vars) {
      let text = t(key)
      for (const [name, value] of Object.entries(vars || {})) {
        text = text.split('{' + name + '}').join(String(value))
      }
      return text
    }

    function fmtTime(value, short) {
      if (value === null || value === undefined || value === '') return '—'
      let date
      if (typeof value === 'number' || /^\d+(\.\d+)?$/.test(String(value))) {
        const n = Number(value)
        date = new Date(n < 1e11 ? n * 1000 : n)
      } else {
        date = new Date(String(value).replace(' ', 'T'))
      }
      if (Number.isNaN(date.getTime())) return String(value)
      return date.toLocaleString(undefined, short
        ? { hour: '2-digit', minute: '2-digit', hour12: false }
        : { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    }

    function fmtBytes(value) {
      const bytes = Number(value)
      if (!Number.isFinite(bytes) || bytes <= 0) return '—'
      const units = ['B', 'KB', 'MB', 'GB']
      let size = bytes
      let unit = 0
      while (size >= 1024 && unit < units.length - 1) {
        size /= 1024
        unit += 1
      }
      return (size >= 100 ? size.toFixed(0) : size.toFixed(1)) + ' ' + units[unit]
    }

    function isExpired(task) {
      if (!task || !task.deadline) return false
      const end = new Date(String(task.deadline) + 'T23:59:59')
      return !Number.isNaN(end.getTime()) && end.getTime() < Date.now()
    }

    function currentDevice(data) {
      return (data.devices || []).find((item) => item.serial === data.device) || null
    }

    function taskById(data, id) {
      return (data.catalog || []).find((item) => item.id === id) || null
    }

    const DAILY_DUNGEON_IDS = new Set([
      'orochi', 'awaken', 'exploration', 'wotu_battle', 'sougenbi',
      'eternitysea', 'goryourealm', 'bondlingfairyland',
    ])

    function taskDisplayName(task, t) {
      if (task.id === 'orochi') return t('tasks.orochiName')
      if (task.id === 'soul_dungeon') return t('tasks.legacySouls')
      return task.name || task.id
    }

    function normalizeTaskSearch(value) {
      return String(value || '').toLowerCase().replace(/[\s()（）·]/g, '')
    }

    function taskMatchesSearch(task, t, query) {
      return !query || [taskDisplayName(task, t), task.name, task.id, task.note, task.source]
        .some(value => normalizeTaskSearch(value).includes(query))
    }

    function taskName(data, id, t) {
      if (id === '__character_switch__') return t('account.characterSwitch')
      if (id === 'kekkai_inspection') return '结界卡巡检'
      if (id === 'mail') return '邮件领取'
      const task = taskById(data, id)
      return task ? taskDisplayName(task, t) : (id || t('common.unknown'))
    }

    function cycleLabel(t, cycle) {
      return t(cycle === 'daily' ? 'cycle.daily' : cycle === 'weekly' ? 'cycle.weekly' : cycle === 'event' ? 'cycle.event' : 'cycle.other')
    }

    function kindLabel(t, kind) {
      return t(kind === 'must_do' ? 'kind.must_do' : kind === 'farm' ? 'kind.farm' : kind === 'reward_only' ? 'kind.reward_only' : kind === 'activity' ? 'kind.activity' : 'kind.other')
    }

    function taskState(t, task) {
      if (isExpired(task)) return { label: t('task.expired'), tone: 'warn' }
      if (task.entry_state === 'frozen') return { label: t('task.frozen'), tone: 'warn' }
      if (task.entry_state === 'unwired') return { label: t('task.unwired'), tone: '' }
      if (task.enabled === false) return { label: t('task.disabled'), tone: '' }
      return { label: t('task.enabled'), tone: 'ok' }
    }

    function isRunnable(task) {
      return !!task && task.enabled !== false && task.entry_state === 'ready' && !isExpired(task)
    }

    /** How many times this task has actually been submitted on this machine. */
    function usageCount(data, taskId) {
      const counts = data && data.usage && data.usage.counts
      return Number(counts && counts[taskId]) || 0
    }

    /**
     * Task library order: runnable first, then most-used first, then catalog
     * order and name. Keeps a rarely-used but ready task ahead of a frozen one.
     */
    function taskSort(data) {
      return (a, b) => Number(!isRunnable(a)) - Number(!isRunnable(b))
        || usageCount(data, b.id) - usageCount(data, a.id)
        || (a.order ?? 100) - (b.order ?? 100)
        || String(a.name).localeCompare(String(b.name))
    }

    function isActiveExecution(job) {
      return ['preparing', 'running', 'stopping'].includes(job.state) || (job.state === 'paused' && !job.finished_at)
    }

    function canControlExecution(id) {
      return /^[a-f0-9]{32}$/.test(id || '')
    }

    // ⚠️ D05：后端已用 status_code / capability_gap 结构化区分「能力缺失」
    // (UNSUPPORTED)，不得在面板退化成普通 failed；这里给出独立展示态。
    const UNSUPPORTED_LABEL = '能力暂缺，需人工补齐'
    function unsupportedResult(result) {
      const r = result || {}
      const gap = r.capability_gap || r.business?.capability_gap || ''
      const code = r.status_code || r.status || ''
      return String(gap) === 'UNSUPPORTED' || String(code) === 'UNSUPPORTED'
    }
    function executionBadgeLabel(displayed, t) {
      // 专用文案独立于 locale.bind（测试里 t 常为恒等映射），保证一定可读。
      return displayed === 'unsupported' ? UNSUPPORTED_LABEL : t('execution.' + displayed)
    }
    function displayedResultState(result, state) {
      const actual = state || result?.state || (result?.stopped ? 'stopped' : result?.partial ? 'partial' : result?.ok ? 'succeeded' : 'failed')
      // 能力缺失优先于一切结果态：不能对根本不支持的场景显示"执行失败"或去做复查。
      if (unsupportedResult(result)) return 'unsupported'
      // 按账号计划暂停（角色与绑定不符）时，是"等人核对"，不是执行失败。
      if (result?.business?.needs_review === true) return 'unverified'
      if (actual === 'succeeded' && result?.skipped === true) return 'skipped'
      return actual === 'succeeded' && result?.business?.verified === false ? 'unverified' : actual
    }

    function jobResult(job) {
      const state = displayedResultState(job.result, job.state)
      return state === 'succeeded' && job.result?.business?.verified !== true ? 'unverified' : state
    }

    function resultLabel(job, state, t) {
      if (state === 'unverified' && displayedResultState(job.result, job.state) === 'succeeded') return t('execution.script')
      if (state !== 'succeeded') return executionBadgeLabel(state, t)
      const evidence = job.result?.business
      if (evidence?.verified === true && evidence.verification_source === 'paz') return t('execution.paz')
      return t('execution.succeeded')
    }

    function resultTone(state) {
      if (['failed', 'partial'].includes(state)) return 'bad'
      if (['unverified', 'unsupported', 'interrupted', 'unknown'].includes(state)) return 'warn'
      return state === 'succeeded' ? 'ok' : ''
    }

    function executionRows(c) {
      const jobs = [...(c.data.executions || []), ...(c.localExecutions || [])]
      const external = Object.entries(c.data.running || {}).filter(([serial]) =>
        !jobs.some((job) => job.device === serial && isActiveExecution(job)))
        .map(([device, run]) => ({ id: canControlExecution(run.execution_id) ? run.execution_id : 'external-' + device,
          device, task_id: run.task_id, state: run.stopping ? 'stopping' : run.paused_at != null ? 'paused' : 'running',
          created_at: run.started_at }))
      return [...external, ...jobs].sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0))
    }

    function taskTarget(data, task) {
      return task.device?.assigned || data.device || ''
    }

    function manualTarget(data, task) {
      return data.device || taskTarget(data, task)
    }

    function scheduleTarget(data, schedule) {
      const enabled = data.devices.filter(item => item.enabled !== false)
      return schedule.device_serial || taskById(data, schedule.task_id)?.device?.assigned ||
        (enabled.find(item => item.online) || enabled[0])?.serial || ''
    }

    function instanceLabel(device) {
      return (device.name !== device.serial && device.name) || device.instance_name || device.serial
    }

    function accountLabel(device) {
      const name = instanceLabel(device)
      const character = device.observed_character
      return character && character !== name ? `${character} · ${name}` : name
    }

    function canReadAccount(features, serial) {
      const devices = features?.account_reader_devices
      return Array.isArray(devices) ? devices.includes(serial) : serial === '127.0.0.1:5575'
    }

    function shouldQueue(c, serial) {
      return Boolean(c.data.health?.features?.manual_queue && (
        c.data.queue?.paused.includes(serial) || c.data.queue?.items.some(item =>
          item.device === serial && ['queued', 'dispatching', 'submitted'].includes(item.state)) ||
        executionRows(c).some(job => job.device === serial && isActiveExecution(job))))
    }

    function taskRunReason(c, task, t, serial = manualTarget(c.data, task), queue = false) {
      if (c.offline) return t('diag.healthOffline')
      if (c.data.resourceErrors.running) return t('execution.statusUnavailable')
      if (c.data.health?.features?.manual_queue && (!c.data.queue || c.data.resourceErrors.queue)) return t('queue.unavailable')
      if (isExpired(task)) return t('task.disabledReason.expired')
      if (task.entry_state === 'frozen') return t('task.disabledReason.frozen')
      if (task.entry_state === 'unwired') return t('task.disabledReason.unwired')
      if (task.enabled === false) return t('task.disabledReason.off')
      const device = c.data.devices.find((item) => item.serial === serial)
      if (!device) return t('task.chooseAccount')
      if (device.enabled === false) return t('task.deviceDisabled')
      if (!device.online) return t('task.disabledReason.noDevice')
      if (c.isBusy('run:' + serial) || c.isBusy('queue:' + serial) || (!queue && executionRows(c).some((job) => job.device === serial && isActiveExecution(job)))) {
        return t('task.disabledReason.busy')
      }
      return ''
    }

    function taskDefaults(task) {
      return Object.fromEntries(Object.entries(task.options || {}).map(([key, meta]) => [key,
        meta.value === undefined ? meta.default : meta.value]))
    }

    async function requestJSON(path, options = {}) {
      const { timeoutMs = options.method && options.method !== 'GET' ? 180000 : 12000, signal, ...init } = options
      const controller = new AbortController()
      const abort = () => controller.abort()
      if (signal?.aborted) abort()
      else signal?.addEventListener('abort', abort, { once: true })
      const timer = timeoutMs ? setTimeout(abort, timeoutMs) : null
      try {
        const response = await fetch(path, { cache: 'no-store', ...init, signal: controller.signal })
        const text = await response.text()
        let value
        try { value = text ? JSON.parse(text) : {} } catch { value = { message: text.slice(0, 300) } }
        if (!response.ok) {
          const detail = Array.isArray(value.detail) ? value.detail.map((item) => item.msg || '').join('; ') : value.detail
          const error = new Error(value.message || detail || `HTTP ${response.status}`)
          error.status = response.status
          throw error
        }
        return value
      } catch (error) {
        if (error.name === 'AbortError' && !signal?.aborted) throw new Error(ZH['error.timeout'])
        throw error
      } finally {
        if (timer) clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
      }
    }

    async function postJSON(path, body) {
      const value = await requestJSON(API + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body === undefined ? {} : body),
      })
      if (value && value.ok === false) throw new Error(value.message || '操作未完成')
      return value
    }

    async function deleteJSON(path) {
      const value = await requestJSON(API + path, { method: 'DELETE' })
      if (value && value.ok === false) throw new Error(value.message || '操作未完成')
      return value
    }

    const EMPTY_ONE_CLICK = { sequence: [], frozen: [], sunday_only: [], time_limited: [] }

    function rememberedDevice() {
      try { return localStorage.getItem('onmyoji.device') || '' }
      catch { return '' }
    }

    function useConsole(t) {
      const tRef = useRef(t)
      tRef.current = t
      const [data, setData] = useState(() => ({
        health: null, catalog: [], devices: [], running: {}, schedules: [],
        recent: [], oneclick: EMPTY_ONE_CLICK, scheduler: null, oas: null,
        autostart: null, status: null, backend: null, baseline: null, oasRuntime: null,
        executions: [], resourceErrors: {}, refreshedAt: null,
        backendRuntime: null, modules: null, queue: null, usage: null, plan: null,
        device: rememberedDevice(),
      }))
      const [loading, setLoading] = useState(true)
      const [offline, setOffline] = useState(false)
      const [error, setError] = useState('')
      const [pendingKeys, setPendingKeys] = useState([])
      const pending = useRef(new Set())
      const busy = pendingKeys[0] || ''
      const isBusy = useCallback((key) => pendingKeys.includes(key), [pendingKeys])
      const [localExecutions, setLocalExecutions] = useState([])
      const loadInFlight = useRef(null)
      const liveInFlight = useRef(false)
      const resourceVersions = useRef({})
      const dataRef = useRef(data)
      dataRef.current = data
      const [toast, setToast] = useState(null)
      const [shot, setShot] = useState({ serial: '', data: '', at: null, error: '' })
      const [updateCheck, setUpdateCheck] = useState(null)
      const [oasPreview, setOasPreview] = useState(null)
      const [oasResult, setOasResult] = useState(null)
      const [oasRuntimeCheck, setOasRuntimeCheck] = useState(null)
      const [oasRuntimeResult, setOasRuntimeResult] = useState(null)
      const [coreCheck, setCoreCheck] = useState(null)
      const [exportResult, setExportResult] = useState(null)
      const [maintenanceResult, setMaintenanceResult] = useState(null)
      const toastTimer = useRef(0)
      const mounted = useRef(true)

      useEffect(() => {
        mounted.current = true
        return () => {
          mounted.current = false
          clearTimeout(toastTimer.current)
        }
      }, [])

      const notify = useCallback((message, tone) => {
        if (!mounted.current) return
        setToast({ message, tone: tone === 'fail' ? 'fail' : 'ok', id: Date.now() })
        clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => {
          if (mounted.current) setToast(null)
        }, tone === 'fail' ? 7000 : 4200)
      }, [])

      const loadAll = useCallback(() => {
        if (loadInFlight.current) return loadInFlight.current
        const work = (async () => {
          const defs = [
            ['health', API + '/health'], ['catalog', API + '/catalog'],
            ['devices', API + '/devices'], ['running', API + '/running'],
            ['schedules', API + '/schedules'], ['oneclick', API + '/oneclick/describe'],
            ['recent', API + '/exec-history'], ['scheduler', API + '/scheduler'],
            ['oas', API + '/oas/status'], ['autostart', API + '/autostart'],
            ['status', API + '/status'], ['executions', API + '/executions'],
            ['backend', CONTROL + '/status'], ['baseline', BASELINE + '/status'],
            ['oasRuntime', OAS_RUNTIME + '/status'], ['backendRuntime', BACKEND_RUNTIME + '/status'],
            ['modules', MODULES + '/status'],
          ]
          // Start optional reads as soon as health advertises them, including on first open.
          defs.push(['queue', API + '/manual-queue', 'manual_queue'], ['guard', API + '/guard', 'guard'],
            ['usage', API + '/task-usage', 'task_usage'])
          const tickets = defs.map(([key]) => resourceVersions.current[key] = (resourceVersions.current[key] || 0) + 1)
          const fresh = index => resourceVersions.current[defs[index][0]] === tickets[index]
          const health = requestJSON(API + '/health')
          const results = await Promise.allSettled(defs.map(async ([key, path, feature]) => {
            if (key === 'health') return health
            if (feature && !(await health.catch(() => null))?.features?.[feature]) return undefined
            return requestJSON(path)
          }))
          if (!mounted.current) return
          setData((prev) => {
          const patch = {}, resourceErrors = { ...prev.resourceErrors }
          results.forEach((result, index) => {
            const key = defs[index][0]
            if (!fresh(index) || (result.status === 'fulfilled' && result.value === undefined)) return
            delete resourceErrors[key]
            if (result.status !== 'fulfilled') {
              if (key !== 'executions' || dataRef.current.health?.features?.executions) {
                resourceErrors[key] = result.reason?.message || tRef.current('toast.failed')
              }
              return
            }
            const value = result.value
            if (key === 'catalog') patch.catalog = Array.isArray(value) ? value : (value.tasks || value.catalog || [])
            else if (key === 'devices') patch.devices = Array.isArray(value) ? value : (value.devices || [])
            else if (key === 'running') patch.running = value.running || {}
            else if (key === 'schedules') patch.schedules = value.schedules || []
            else if (key === 'recent') patch.recent = value.records || value.history || value.exec_history || []
            else if (key === 'executions') patch.executions = value.executions || []
            else patch[key] = value
          })
            const next = { ...prev, ...patch, resourceErrors, refreshedAt: Date.now() }
            if (!next.devices.some((item) => item.serial === next.device)) {
              const enabled = next.devices.filter(item => item.enabled !== false)
              next.device = (enabled.find(item => item.online) || enabled[0] || next.devices[0])?.serial || ''
            }
            return next
          })
          if (fresh(0)) {
            setOffline(results[0].status !== 'fulfilled' || results[0].value?.ok !== true)
            setError(results[0].status === 'rejected' ? results[0].reason?.message || tRef.current('toast.failed') : '')
          }
          setLoading(false)
          return results[0].value?.ok === true && results.every((result, index) =>
            result.status === 'fulfilled' || (defs[index][0] === 'executions' && !results[0].value?.features?.executions))
        })()
        loadInFlight.current = work
        work.finally(() => { loadInFlight.current = null }).catch(() => {})
        return work
      }, [])

      useEffect(() => {
        loadAll()
        const timer = setInterval(async () => {
          if (liveInFlight.current) return
          liveInFlight.current = true
          try {
            const defs = [['health', '/health'], ['running', '/running']]
            if (dataRef.current.health?.features?.executions) defs.push(['executions', '/executions'])
            if (dataRef.current.health?.features?.manual_queue) defs.push(['queue', '/manual-queue'])
            if (dataRef.current.health?.features?.guard) defs.push(['guard', '/guard'])
            if (dataRef.current.health?.features?.task_usage) defs.push(['usage', '/task-usage'])
            const tickets = defs.map(([key]) => resourceVersions.current[key] = (resourceVersions.current[key] || 0) + 1)
            const fresh = index => resourceVersions.current[defs[index]?.[0]] === tickets[index]
            const values = await Promise.allSettled(defs.map(([, path]) => requestJSON(API + path)))
            if (!mounted.current) return
            const previous = dataRef.current
            const nextJobs = fresh(2) && values[2]?.status === 'fulfilled' ? values[2].value.executions || [] : null
            const nextRunning = fresh(1) && values[1]?.status === 'fulfilled' ? values[1].value.running || {} : null
            const finished = (nextJobs && previous.executions.some(job => isActiveExecution(job) && nextJobs.some(next => next.id === job.id && !isActiveExecution(next))))
              || (nextRunning && Object.keys(previous.running).some(serial => !nextRunning[serial]))
            setData((prev) => {
              const patch = {}, resourceErrors = { ...prev.resourceErrors }
              values.forEach((result, i) => {
                const key = defs[i][0]
                if (!fresh(i)) return
                if (result.status === 'rejected') resourceErrors[key] = result.reason?.message || 'Unavailable'
                else {
                  delete resourceErrors[key]
                  patch[key] = key === 'running' ? result.value.running || {}
                    : key === 'executions' ? result.value.executions || [] : result.value
                }
              })
              return { ...prev, ...patch, resourceErrors }
            })
            if (fresh(0)) {
              setOffline(values[0].status !== 'fulfilled' || values[0].value?.ok !== true)
              setError(values[0].status === 'rejected' ? values[0].reason?.message || tRef.current('toast.failed') : '')
            }
            if (finished) loadAll()
          } finally { liveInFlight.current = false }
        }, 3000)
        const refreshTimer = setInterval(loadAll, 30000)
        return () => { clearInterval(timer); clearInterval(refreshTimer) }
      }, [loadAll])

      const runAction = useCallback(async (key, operation, onError) => {
        if (pending.current.has(key)) return undefined
        const maintenance = value => /^(backend|module:|baseline:|oas-runtime:|oas:apply|oas:rollback)/.test(value)
        if (maintenance(key) && [...pending.current].some(maintenance)) {
          notify(tRef.current('diag.maintenanceBusy'), 'fail')
          return undefined
        }
        pending.current.add(key)
        setPendingKeys([...pending.current])
        try { return await operation() }
        catch (exception) {
          const message = exception?.message || tRef.current('toast.failed')
          if (onError) onError(message)
          else notify(message, 'fail')
          return undefined
        } finally {
          pending.current.delete(key)
          if (mounted.current) setPendingKeys([...pending.current])
        }
      }, [notify])

      const selectDevice = useCallback((serial) => {
        try { localStorage.setItem('onmyoji.device', serial) } catch { /* storage is optional */ }
        resourceVersions.current.plan = (resourceVersions.current.plan || 0) + 1
        setData((prev) => Object.assign({}, prev, { device: serial, plan: null }))
      }, [])

      // Per-account daily plan: which steps this account already finished today.
      // Read-only on the backend — it never touches the emulator.
      const loadPlan = useCallback(async (serial) => {
        if (!serial) return null
        const ticket = resourceVersions.current.plan = (resourceVersions.current.plan || 0) + 1
        const update = (plan) => {
          if (!mounted.current) return
          setData(prev => prev.device === serial && resourceVersions.current.plan === ticket ? { ...prev, plan } : prev)
        }
        try {
          const value = await requestJSON(API + '/oneclick/plan?serial=' + enc(serial))
          update(value.serial === serial ? value : null)
          return value
        } catch {
          update(null)
          return null
        }
      }, [])

      useEffect(() => {
        if (!data.device || !data.health?.features?.daily_plan || offline) return undefined
        loadPlan(data.device)
        return undefined
      }, [data.device, Boolean(data.health?.features?.daily_plan), data.refreshedAt, offline, loadPlan])

      const refresh = useCallback(() => runAction('refresh', async () => {
        const complete = await loadAll()
        if (complete) notify(tRef.current('toast.refreshed'))
        else notify(tRef.current('data.partial'), 'fail')
      }), [loadAll, notify, runAction])

      const pauseDevice = useCallback((serial, executionId, resume = false) => runAction('pause:' + serial, async () => {
        if (!canControlExecution(executionId)) throw new Error(tRef.current('execution.statusUnavailable'))
        const result = await postJSON(`/executions/${enc(executionId)}/${resume ? 'resume' : 'pause'}`)
        notify(result.message)
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const stopDevice = useCallback((serial, executionId) => runAction('stop:' + serial, async () => {
        if (!canControlExecution(executionId)) throw new Error(tRef.current('execution.statusUnavailable'))
        const path = `/executions/${enc(executionId)}/stop`
        const result = await postJSON(path)
        notify(result.message || tRef.current('toast.stopped'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const runTask = useCallback((taskId, device, count, options, reportAccount = false, queue = false, onError) => runAction('run:' + device, async () => {
        if (!device) throw new Error(tRef.current('toast.noDevice'))
        const current = dataRef.current
        if (current.resourceErrors.running) throw new Error(tRef.current('execution.statusUnavailable'))
        const body = { task_id: taskId }
        if (count !== null && count !== undefined && count !== '') body.count = Number(count)
        if (options && Object.keys(options).length) body.options = options
        if (reportAccount) body.report_account = true
        if (queue) {
          await postJSON(`/devices/${enc(device)}/manual-queue`, body)
          const target = current.devices.find(item => item.serial === device)
          notify([target && accountLabel(target), tRef.current('queue.added')].filter(Boolean).join(' · '))
          await loadAll()
          return true
        }
        if (current.health?.features?.executions) {
          await postJSON(`/devices/${enc(device)}/executions`, body)
          const target = current.devices.find(item => item.serial === device)
          notify([target && accountLabel(target), tRef.current('execution.submitted')].filter(Boolean).join(' · '))
          await loadAll()
          return true
        }
        // Older backends use the same persistent result panel, without pretending
        // that a local pending request can survive a backend/page restart.
        const id = 'local-' + Date.now()
        setLocalExecutions((prev) => [{ id, device, task_id: taskId, request: body,
          state: 'preparing', created_at: Date.now() / 1000 }, ...prev].slice(0, 20))
        try {
          const result = await requestJSON(API + `/devices/${enc(device)}/run`, {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body), timeoutMs: 0,
          })
          if (mounted.current) setLocalExecutions((prev) => prev.map((job) => job.id === id
            ? { ...job, result, state: result.stopped ? 'stopped' : !result.ok ? 'failed' : result.business?.steps?.some(step => step.ok === false && !step.skipped) ? 'partial' : 'succeeded' } : job))
          return result.ok === true
        } catch (exception) {
          if (mounted.current) setLocalExecutions((prev) => prev.map((job) => job.id === id
            ? { ...job, state: 'unknown', result: { ok: false, message: exception.message } } : job))
          throw exception
        } finally { await loadAll() }
      }, onError), [loadAll, notify, runAction])

      // 账号守护的用户控制：暂停/恢复、推迟、本周期跳过、接管/交回、立即检查、停止本次。
      const guardControl = useCallback((serial, action, extra) => runAction('guard:' + serial, async () => {
        await postJSON('/guard/control', Object.assign({ serial, action }, extra || {}))
        await loadAll()
      }), [loadAll, runAction])

      const changeQueue = useCallback((serial, action, item = '', previous = '') => runAction('queue:' + serial, async () => {
        await postJSON(`/devices/${enc(serial)}/manual-queue/change`, { action, item, previous })
        await loadAll()
        return true
      }), [loadAll, runAction])

      // Drag-and-drop hands a task to the account under the pointer. The serial
      // comes from the card, never from the header selection, and the queue row
      // keeps its own device + account snapshot, so switching accounts later
      // cannot move or retarget what was already handed over.
      const queueToAccount = useCallback((serial, taskId, count, options) => runAction('queue:' + serial, async () => {
        const current = dataRef.current
        if (!serial) throw new Error(tRef.current('toast.noDevice'))
        if (!current.health?.features?.manual_queue) throw new Error(tRef.current('queue.unsupported'))
        if (current.resourceErrors.queue) throw new Error(tRef.current('queue.unavailable'))
        const device = (current.devices || []).find(item => item.serial === serial)
        if (!device || device.enabled === false) throw new Error(tRef.current('task.disabledReason.noDevice'))
        if (!device.online) throw new Error(tRef.current('queue.dropOffline'))
        const task = taskById(current, taskId)
        if (!isRunnable(task)) throw new Error(tRef.current('queue.dragEmpty'))
        const body = { task_id: task.id }
        if (count !== null && count !== undefined && count !== '') body.count = Number(count)
        if (options && Object.keys(options).length) body.options = options
        await postJSON(`/devices/${enc(serial)}/manual-queue`, body)
        notify(tf(tRef.current, 'queue.dropped', { name: accountLabel(device) }))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const queueTeam = useCallback((taskId, leader, member, count, courtyardPreset, onError, secondMember = '') => runAction('team:' + taskId, async () => {
        const current = dataRef.current
        if (!current.health?.features?.team_queue) throw new Error(tRef.current('duty.teamUpgrade'))
        if (secondMember && !current.health.features.team_queue_three) throw new Error(tRef.current('duty.teamUpgrade'))
        const serials = secondMember ? [leader, member, secondMember] : [leader, member]
        if (new Set(serials).size !== serials.length || !serials.every(serial =>
          current.devices.some(device => device.serial === serial && device.online && device.enabled !== false))) {
          throw new Error(tRef.current('duty.teamDistinct'))
        }
        const request = { task_id: taskId, leader, member, count }
        if (secondMember) request.second_member = secondMember
        if (courtyardPreset) request.courtyard_preset = courtyardPreset
        await postJSON('/manual-queue/team', request)
        notify(tRef.current('duty.teamQueued'))
        await loadAll()
        return true
      }, onError), [loadAll, notify, runAction])

      const saveTaskDefaults = useCallback((taskId, assignedDevice, count, options, onError) => runAction('save:' + taskId, async () => {
        const body = { device: assignedDevice || '', options: options || {} }
        if (count !== undefined && count !== null && count !== '') body.count = Number(count)
        if (dataRef.current.health?.features?.task_defaults) {
          await postJSON(`/tasks/${enc(taskId)}/defaults`, body)
        } else {
          const saved = []
          const changes = [[tRef.current('settings.device'), () => postJSON(`/tasks/${enc(taskId)}/device`, { device: body.device })]]
          if (body.count !== undefined) changes.push([tRef.current('settings.count'), () => postJSON(`/tasks/${enc(taskId)}/count`, { count: body.count })])
          for (const [key, value] of Object.entries(body.options)) changes.push([key, () => postJSON(`/tasks/${enc(taskId)}/options`, { key, value })])
          for (const [name, apply] of changes) {
            try { await apply(); saved.push(name) }
            catch (error) {
              await loadAll()
              throw new Error(tf(tRef.current, 'settings.partial', { saved: saved.join(', ') || '—', failed: name }) + ' ' + error.message)
            }
          }
        }
        notify(tRef.current('toast.saved'))
        await loadAll()
        return true
      }, onError), [loadAll, notify, runAction])

      const toggleTask = useCallback((taskId, enabled) => runAction('toggle:' + taskId, async () => {
        await postJSON(`/tasks/${enc(taskId)}/enabled`, { enabled })
        notify(tRef.current('toast.toggled'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const connectDevice = useCallback((serial) => runAction('connect:' + serial, async () => {
        const result = await postJSON('/adb/connect', { serial })
        notify(result.message || tRef.current('toast.connected'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const warmDevice = useCallback((serial) => runAction('warm:' + serial, async () => {
        const { result } = await postJSON('/autostart/warmup', { serial })
        const ready = result?.ok === true
        notify(result?.message || tRef.current(ready ? 'toast.warmed' : 'toast.failed'), ready ? 'ok' : 'fail')
        await loadAll()
        return ready
      }), [loadAll, notify, runAction])

      const switchCharacter = useCallback((serial, role) => runAction('switch-character:' + serial, async () => {
        await postJSON('/autostart/warmup', { serial, role })
        await loadAll()
        return true
      }), [loadAll, runAction])

      const addDevice = useCallback((serial, name) => runAction('device:add', async () => {
        const result = await postJSON('/devices', { serial, name })
        notify(result.connect_note ? result.connect_note : tRef.current('toast.deviceAdded'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const renameDevice = useCallback((serial, name, onError) => runAction('device:rename:' + serial, async () => {
        await requestJSON(API + '/devices/' + enc(serial), {
          method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }),
        })
        notify(tRef.current('devices.renamed'))
        await loadAll()
        return true
      }, onError), [loadAll, notify, runAction])

      const deleteDevice = useCallback((serial) => runAction('device:delete:' + serial, async () => {
        await deleteJSON(`/devices/${enc(serial)}`)
        notify(tRef.current('toast.deviceDeleted'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const toggleDevice = useCallback((serial, enabled) => runAction('device:toggle:' + serial, async () => {
        await postJSON(`/devices/${enc(serial)}/enabled?enabled=${enabled ? 'true' : 'false'}`, {})
        notify(tRef.current('toast.deviceUpdated'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const previewSchedule = useCallback((text, deviceSerial) => runAction('schedule:preview', async () => {
        if (!dataRef.current.health?.features?.schedule_preview) throw new Error(tRef.current('plans.upgradeBackend'))
        const result = await postJSON('/schedules/preview', {
          text, device_serial: deviceSerial || dataRef.current.device || '',
        })
        return result.schedule
      }), [runAction])

      const createSchedule = useCallback((text, deviceSerial, editId) => runAction('schedule:create', async () => {
        const result = await requestJSON(API + (editId ? '/schedules/' + enc(editId) : '/schedules'), {
          method: editId ? 'PATCH' : 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ text, device_serial: deviceSerial || dataRef.current.device || '' }),
        })
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('toast.scheduleCreated'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const toggleSchedule = useCallback((id, enabled) => runAction('schedule:toggle:' + id, async () => {
        await postJSON(`/schedules/${enc(id)}/enabled`, { enabled })
        notify(tRef.current('toast.scheduleUpdated'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const runSchedule = useCallback((id) => runAction('schedule:run:' + id, async () => {
        notify(tRef.current('toast.scheduleRun'))
        const asynchronous = dataRef.current.health?.features?.schedule_executions
        const result = await postJSON(`/schedules/${enc(id)}/${asynchronous ? 'executions' : 'run'}`)
        notify(result.message || tRef.current(asynchronous ? 'execution.submitted' : 'toast.done'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const deleteSchedule = useCallback((id) => runAction('schedule:delete:' + id, async () => {
        await deleteJSON(`/schedules/${enc(id)}`)
        notify(tRef.current('toast.scheduleDeleted'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const tickNow = useCallback(() => runAction('tick', async () => {
        const result = await postJSON('/scheduler/tick')
        notify(result.launched && result.launched.length
          ? tRef.current('toast.ticked') + ' · ' + result.launched.join(', ')
          : tRef.current('toast.ticked'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const warmAll = useCallback(() => runAction('warm:all', async () => {
        await postJSON('/autostart/warmup', {})
        notify(tRef.current('toast.warmedAll'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const exportDiagnose = useCallback(() => runAction('export', async () => {
        const result = await postJSON('/diagnose/export')
        setExportResult({ ok: true, path: result.path, message: result.message })
        notify(result.message || tRef.current('diag.exported'))
        return true
      }), [notify, runAction])

      const checkOasUpdate = useCallback(() => runAction('oas:check', async () => {
        const oas = data.oas || {}
        const result = await requestJSON(API + '/oas/check', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ branch: oas.branch || 'dev' }),
        })
        setUpdateCheck(result)
        setOasPreview(null)
        setOasResult(null)
        if (result.ok === false) throw new Error(result.message || tRef.current('overview.checkFailed'))
        notify(tRef.current('toast.updated'))
        return true
      }), [data.oas, notify, runAction])

      const previewOasUpdate = useCallback(() => runAction('oas:preview', async () => {
        const branch = (data.oas && data.oas.branch) || 'dev'
        const result = await requestJSON(API + '/oas/preview', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ branch }),
        })
        setOasPreview(result)
        setOasResult(null)
        if (result.ok === false) throw new Error(result.message || tRef.current('overview.checkFailed'))
        notify(tRef.current('toast.updated'))
        return true
      }), [data.oas, notify, runAction])

      const applyOasUpdate = useCallback(() => runAction('oas:apply', async () => {
        const token = oasPreview && oasPreview.confirm_token
        if (!token) throw new Error(tRef.current('overview.previewFirst'))
        const branch = (data.oas && data.oas.branch) || 'dev'
        const result = await requestJSON(API + '/oas/update', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ confirm_token: token, branch }),
        })
        setOasResult(result)
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        setOasPreview(null)
        notify(result.message || tRef.current('overview.updateDone'))
        await loadAll()
        return true
      }), [data.oas, loadAll, notify, oasPreview, runAction])

      const rollbackOas = useCallback(() => runAction('oas:rollback', async () => {
        const result = await requestJSON(API + '/oas/rollback', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        setOasResult(result)
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        setOasPreview(null)
        notify(result.message || tRef.current('overview.rollbackDone'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const createBaseline = useCallback(() => runAction('baseline:create', async () => {
        const result = await requestJSON(BASELINE + '/create', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('diag.baselineCreated'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const restoreBaseline = useCallback((name) => runAction('baseline:restore:' + name, async () => {
        const result = await requestJSON(BASELINE + '/restore', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name }),
        })
        if (mounted.current) setMaintenanceResult(result)
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('diag.baselineRestored'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const installOasRuntime = useCallback(() => runAction('oas-runtime:install', async () => {
        const result = await requestJSON(OAS_RUNTIME + '/install', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        setOasRuntimeCheck(null)
        setOasRuntimeResult(null)
        notify(result.message || tRef.current('diag.oasInstalled'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const checkOasRuntime = useCallback(() => runAction('oas-runtime:check', async () => {
        const result = await requestJSON(OAS_RUNTIME + '/check', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        setOasRuntimeCheck(result)
        if (result.ok === false) throw new Error(result.message || tRef.current('overview.checkFailed'))
        notify(result.message || tRef.current('diag.oasUpToDate'))
        return true
      }), [notify, runAction])

      const updateOasRuntime = useCallback(() => runAction('oas-runtime:update', async () => {
        const result = await requestJSON(OAS_RUNTIME + '/update', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        setOasRuntimeResult(result)
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        setOasRuntimeCheck(null)
        notify(result.message || tRef.current('diag.oasUpdated'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const checkCoreUpdate = useCallback(() => runAction('backend-runtime:check', async () => {
        const result = await requestJSON(BACKEND_RUNTIME + '/check')
        setCoreCheck(result)
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('diag.coreUpToDate'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const installBackendRuntime = useCallback(() => runAction('backend-runtime:install', async () => {
        let target = null
        try {
          const check = await requestJSON(BACKEND_RUNTIME + '/check')
          setCoreCheck(check)
          if (check.ok !== false && check.target) target = check.target
        } catch { /* index unavailable; fall back to configured bundle */ }
        const query = target
          ? '?url=' + encodeURIComponent(target.url)
            + '&sha256=' + encodeURIComponent(target.sha256)
            + '&version=' + encodeURIComponent(target.coreVersion)
            + '&minPlugin=' + encodeURIComponent(target.minPlugin || '')
          : ''
        const before = await requestJSON(BACKEND_RUNTIME + '/status')
        if (before.running) {
          const stopped = await requestJSON(BACKEND_RUNTIME + '/stop?mode=maintenance', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({}),
          })
          if (stopped.ok === false) throw new Error(stopped.message || tRef.current('toast.failed'))
        }
        const started = await requestJSON(BACKEND_RUNTIME + '/install' + query, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (started.ok === false) throw new Error(started.message || tRef.current('toast.failed'))
        const deadline = Date.now() + 30 * 60 * 1000
        let status = null
        let installed = false
        while (Date.now() < deadline) {
          await sleep(2000)
          status = await requestJSON(BACKEND_RUNTIME + '/status')
          if (!mounted.current) return false
          setData((prev) => Object.assign({}, prev, { backendRuntime: status }))
          if (status.installError) throw new Error(status.installError)
          if (!status.installing && status.installed
            && (!target || !target.coreVersion || status.coreVersion === target.coreVersion)
            && (target || status.installed !== before.installed)) {
            installed = true
            break
          }
        }
        if (!installed) throw new Error('后端安装超时，请查看安装日志')
        // First install and updates both start immediately; failed start restores the previous core.
        const running = await requestJSON(BACKEND_RUNTIME + '/start', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (running.ok === false) {
          let rolledBack = false
          try {
            const rollback = await requestJSON(BACKEND_RUNTIME + '/rollback', {
              method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({}),
            })
            rolledBack = rollback.ok !== false
          } catch { /* keep original error */ }
          throw new Error((rolledBack ? '新版启动失败，已恢复上一版：' : '新版启动失败：') + (running.message || ''))
        }
        notify(tRef.current('diag.backendStarted'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const startBackendRuntime = useCallback(() => runAction('backend-runtime:start', async () => {
        const result = await requestJSON(BACKEND_RUNTIME + '/start', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('toast.backendStarted'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const stopBackendRuntime = useCallback(() => runAction('backend-runtime:stop', async () => {
        const result = await requestJSON(BACKEND_RUNTIME + '/stop', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        })
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('diag.backendStopped'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const restartBackendRuntime = useCallback(() => runAction('backend-runtime:restart', async () => {
        const started = await requestJSON(BACKEND_RUNTIME + '/restart', { method: 'POST' })
        if (started.ok === false) throw new Error(started.message || tRef.current('toast.failed'))
        notify(started.message || tRef.current('toast.backendStarted'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const installModule = useCallback((id) => runAction('module:install', async () => {
        const started = await requestJSON(MODULES + '/install?id=' + enc(id), { method: 'POST' })
        if (started.ok === false) throw new Error(started.message || tRef.current('toast.failed'))
        const deadline = Date.now() + 15 * 60 * 1000
        let mod = null
        while (Date.now() < deadline) {
          await sleep(1500)
          const status = await requestJSON(MODULES + '/status')
          if (!mounted.current) return false
          setData((prev) => Object.assign({}, prev, { modules: status }))
          mod = (status.modules || []).find((item) => item.id === id)
          if (mod && mod.error) throw new Error(mod.error)
          if (mod && mod.installed) break
        }
        if (!mod || !mod.installed) throw new Error('组件安装超时')
        notify(tRef.current('diag.moduleInstalled') + ' · ' + tRef.current('diag.moduleRestartHint'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const removeModule = useCallback((id) => runAction('module:remove', async () => {
        const result = await requestJSON(MODULES + '/remove?id=' + enc(id), { method: 'POST' })
        if (result.ok === false) throw new Error(result.message || tRef.current('toast.failed'))
        notify(result.message || tRef.current('diag.moduleNotInstalled'))
        await loadAll()
        return true
      }), [loadAll, notify, runAction])

      const refreshScreenshot = useCallback(async (serial) => {
        if (!serial) {
          notify(tRef.current('rail.needDevice'), 'fail')
          return
        }
        setShot((prev) => Object.assign({}, prev, { serial, error: '' }))
        try {
          const result = await requestJSON(API + `/screenshot?serial=${enc(serial)}&t=${Date.now()}`)
          if (!result.ok || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=\s]+$/.test(result.data || '')) throw new Error(result.message || tRef.current('rail.noShot'))
          if (!mounted.current) return
          setShot({ serial, data: result.data, at: result.ts || Date.now() / 1000, error: '' })
        } catch (exception) {
          if (!mounted.current) return
          setShot({ serial, data: '', at: null, error: (exception && exception.message) || tRef.current('toast.failed') })
        }
      }, [notify])

      return {
        data, loading, offline, error, busy, isBusy, pendingKeys, localExecutions, toast, shot, updateCheck, oasPreview, oasResult,
        oasRuntimeCheck, oasRuntimeResult, exportResult,
        notify, refresh, loadAll, selectDevice,
        runTask, changeQueue, queueToAccount, queueTeam, loadPlan, saveTaskDefaults, toggleTask, guardControl,
        stopDevice, pauseDevice, connectDevice, warmDevice, switchCharacter, addDevice, renameDevice, deleteDevice, toggleDevice,
        previewSchedule, createSchedule, toggleSchedule, runSchedule, deleteSchedule,
        tickNow, warmAll, exportDiagnose, checkOasUpdate, previewOasUpdate, applyOasUpdate, rollbackOas,
        createBaseline, restoreBaseline, maintenanceResult, installOasRuntime, checkOasRuntime, updateOasRuntime,
        installBackendRuntime, startBackendRuntime, stopBackendRuntime, restartBackendRuntime, checkCoreUpdate, coreCheck,
        installModule, removeModule,
        refreshScreenshot,
      }
    }

    function Dot({ online } = {}) {
      const state = typeof online === 'boolean' ? (online ? ' onm-dot-online' : ' onm-dot-offline') : ''
      return h('span', { className: 'onm-dot' + state, 'aria-hidden': true })
    }

    function Badge({ tone, online, children }) {
      const connected = typeof online === 'boolean'
      return h('span', { className: 'onm-badge' + (tone ? ' ' + tone : '') + (connected ? ' onm-connection-badge' : '') },
        connected ? h(Dot, { online }) : null, children)
    }

    function Field(props) {
      return h('label', { className: 'onm-field' + (props.grow ? ' grow' : '') },
        h('span', null, props.label),
        props.children,
      )
    }

    function Empty(props) {
      return h('div', { className: 'onm-empty' }, props.children || props.t('common.empty'))
    }

    function ResourceEmpty({ t, c, resource, label, children }) {
      const error = c.data.resourceErrors?.[resource]
      return h('div', { className: 'onm-empty', role: 'status' },
        c.loading ? t('common.loading') : error ? tf(t, 'data.readFailed', { name: t(label) }) : children,
        error && !c.loading ? h('button', { type: 'button', className: 'onm-btn small',
          disabled: c.isBusy('refresh'), onClick: c.refresh }, t('actions.retry')) : null)
    }

    function PanelIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 20
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
        'aria-hidden': true, style: { display: 'block', opacity: props && props.active ? 1 : 0.86 },
      },
        h('path', { d: 'M3 5.2h18' }),
        h('path', { d: 'M5.4 9.2h13.2' }),
        h('path', { d: 'M7 5.6 5.9 20' }),
        h('path', { d: 'M17 5.6 18.1 20' }),
        h('path', { d: 'M10.2 13.4h3.6' }),
      )
    }

    function recordStatus(item) {
      const observed = item.observed
      const done = observed?.done === true ? true : item.manual ?? observed?.done ?? null
      const status = done === true ? 'done' : done === false ? 'pending'
        : observed?.available === false ? 'unavailable' : 'unknown'
      const source = item.manual != null && observed?.done !== true ? 'manual'
        : observed?.source === 'oas' ? 'verified' : observed ? 'observed' : null
      return { done, status, source }
    }

    const ACCOUNT_DOMAINS = {
      overview: '概况', heroes: '式神', souls: '御魂', shards: '碎片',
      realm_cards: '结界卡', presets: '预设检查', analysis: '御魂分析', story: '传记记录',
      lineups: '本地阵容参考', changes: '资产变动',
    }
    const ACCOUNT_ANALYSIS = {
      head_tail: '头尾脚', radar: '御魂雷达', growth: '成长评分',
      embryos: '强化候选', speed: '一速预览', panel: 'PVE 面板',
      exchange: '兑换模拟', virtual: '虚拟强化', enhance: '库存强化模拟', summon: '自定义召唤模拟',
    }
    const STAT_LABELS = {
      speed: '速度', attack_flat: '攻击', defense_flat: '防御', hp_flat: '生命',
      attack_rate: '攻击加成', defense_rate: '防御加成', hp_rate: '生命加成',
      crit_rate: '暴击', crit_damage: '暴伤', effect_hit: '效果命中', effect_resist: '效果抵抗',
      attack: '攻击', defense: '防御', hp: '生命',
      critRate: '暴击', critDamage: '暴伤', effectHit: '效果命中', effectResist: '效果抵抗',
    }
    const CURRENCY_LABELS = {
      action_point: '体力', coin: '金币', jade: '勾玉', mystery_amulet: '神秘的符咒',
      broken_amulet: '破碎的符咒', ar_amulet: '现世符咒', honor: '荣誉', medal: '勋章',
      contrib: '寮功勋', realm_raid_pass: '结界挑战券', foolery_pass: '百鬼夜行券',
      skin_token: '皮肤券', auto_point: '樱饼', ofuda: '御札', gold_ofuda: '金御札',
      scale: '大蛇鳞片', reverse_scale: '大蛇逆鳞', s_jade: '魂玉', sp_skin_token: 'SP 皮肤券',
    }

    function SummonSimulation() {
      const [pool, setPool] = useState('')
      const [count, setCount] = useState('10')
      const [seed, setSeed] = useState('')
      const [result, setResult] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      async function simulate(event) {
        event.preventDefault()
        if (busy) return
        setError('')
        setResult(null)
        setBusy(true)
        try {
          let entries
          try { entries = JSON.parse(pool) }
          catch { throw new Error('卡池必须是有效的 JSON 数组') }
          if (!Array.isArray(entries)) throw new Error('卡池必须是有效的 JSON 数组')
          setResult(await postJSON('/task-records/summoning-simulation', {
            pool: entries, count: Number(count), seed: seed === '' ? null : Number(seed),
          }))
        } catch (error) { setError(error.message) }
        finally { setBusy(false) }
      }
      return h('div', null,
        h('p', { className: 'onm-card-desc' }, '按你填入的权重独立抽取。官方卡池与保底规则暂无数据。'),
        h('form', { className: 'onm-form', onSubmit: simulate },
          h(Field, { label: '卡池 JSON' }, h('textarea', { className: 'onm-input', rows: 4, required: true,
            maxLength: 64000, value: pool, placeholder: '[{"name":"式神甲","weight":1},{"name":"式神乙","weight":9}]',
            onChange: e => setPool(e.target.value) })),
          h(Field, { label: '模拟次数' }, h('input', { className: 'onm-input', type: 'number', min: 1, max: 10000,
            required: true, value: count, onChange: e => setCount(e.target.value) })),
          h(Field, { label: '复现种子（可留空）' }, h('input', { className: 'onm-input', type: 'number', min: 0, max: 4294967295,
            value: seed, onChange: e => setSeed(e.target.value) })),
          h('button', { className: 'onm-btn primary small', type: 'submit', disabled: busy || !pool.trim() }, busy ? '模拟中…' : '模拟')),
        error ? h('p', { className: 'onm-notice fail', role: 'alert' }, error) : null,
        result ? h('div', null,
          h('p', { className: 'onm-card-desc' }, `模拟 ${result.count} 次 · 复现种子 ${result.seed}`),
          h('div', { className: 'onm-records-grid' }, result.items.map(item => h('article', { className: 'onm-record', key: item.name },
            h('h3', null, item.name), h('p', { className: 'onm-row-sub' }, `抽中 ${item.count} 次 · 单抽权重概率 ${(100 * item.probability).toPrecision(4)}%`))))) : null)
    }

    function AccountAnalysis({ role, view }) {
      const [kind, setKind] = useState('head_tail')
      const [hero, setHero] = useState('')
      const [setId, setSetId] = useState('')
      const [speed, setSpeed] = useState('')
      const [excluded, setExcluded] = useState(false)
      const [slot, setSlot] = useState('1')
      const [value, setValue] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const needsHero = ['speed', 'panel'].includes(kind)
      const usesSet = ['radar', 'exchange', 'virtual'].includes(kind)
      const needsSet = ['exchange', 'virtual'].includes(kind)
      const identity = JSON.stringify([kind, hero, setId, speed, excluded, slot])
      const data = value?.identity === identity ? value.result.data : null
      const gearName = item => view.sets[item.setId] || item.setId || '御魂'
      const chooseHero = hero || view.heroes[0]?.id || ''

      async function calculate() {
        setBusy(true)
        setError('')
        try {
          const result = await postJSON('/task-records/analysis', {
            kind, role, snapshot: view.account.snapshot, shikigami_id: chooseHero, set_id: setId,
            exclude_equipped: excluded, slot: Number(slot),
            target: kind === 'panel' && speed !== '' ? { speed: Number(speed) } : {},
          })
          setValue({ identity, result })
        } catch (error) { setError(error.message) }
        finally { setBusy(false) }
      }

      function detail(item, note) {
        return h('div', { className: 'onm-row', key: item.soulKey ?? item.slot },
          h('strong', null, gearName(item)), h('span', null, [item.slot && `${item.slot} 号位`, note].filter(Boolean).join(' · ')))
      }

      function display() {
        if (!data) return null
        if (kind === 'head_tail') return h('div', { className: 'onm-records-grid' },
          [['头', 'heads', 'headCandidateCount'], ['尾', 'tails', 'tailCandidateCount'], ['脚', 'feet', 'footCandidateCount']]
            .map(([label, key, total]) => h('article', { className: 'onm-record', key },
              h('h3', null, label + ' · ' + data[total]),
              (data[key] || []).map(item => detail(item, '速度 ' + item.speed)))))
        if (kind === 'radar') return h('div', { className: 'onm-records-grid' },
          [1, 2, 3, 4, 5, 6].map(slot => h('article', { className: 'onm-record', key: slot },
            h('h3', null, slot + ' 号位'),
            data.points.filter(point => point.slot === slot).map(point => h('div', { key: point.metricType, className: 'onm-record-detail' },
              (STAT_LABELS[point.metricType] || point.metricType) + ' ' + point.value)))))
        if (kind === 'speed') return h('div', null,
          h('h3', null, data.speed == null ? '缺少满级御魂位置' : '预估速度 ' + Math.round(data.speed * 100) / 100),
          data.pieces.map(item => detail(item, '+' + item.speed + ' 速度')))
        if (kind === 'panel') return h('div', null,
          h('p', null, '本地配装估算 · ' + ({ matched: '达到输入目标', closest: '最接近目标', insufficient: '御魂不足' }[data.status] || data.status)),
          (data.solutions || []).map((solution, i) => h('details', { className: 'onm-details', key: i, open: i === 0 },
            h('summary', null, '方案 ' + (i + 1)),
            h('p', null, Object.entries(solution.panel || {}).map(([key, number]) => `${STAT_LABELS[key] || key} ${number}`).join(' · ')),
            solution.souls.map(item => detail(item, item.mainAttrType ? STAT_LABELS[item.mainAttrType] : '')))))
        if (['exchange', 'virtual', 'enhance'].includes(kind)) {
          const items = data.results || data.souls || []
          return h('div', null,
            data.totalRolls == null ? null : h('p', null, `模拟强化 ${data.totalRolls} 手 · 预估金币 ${data.totalGold}`),
            !items.length ? h('p', { className: 'onm-card-desc' }, '没有符合模拟条件的御魂') : null,
            items.map(item => detail({ ...item, setId: item.setId ?? item.set_id },
              `+${item.level}${item.standardScore != null ? ' · 成长评分 ' + item.standardScore : ''}`)))
        }
        const items = kind === 'growth' ? data.items : data.paths
        return h('div', null, h('p', null, '候选 ' + (data.candidateCount ?? 0) + ' 件'),
          (items || []).map(item => detail(item, kind === 'growth'
            ? `成长评分 ${item.totalGrowthScore ?? '待确认'}` : `+${item.level} · 剩余强化 ${item.remainingHandCount ?? '待确认'} 手`)))
      }

      return h('section', { className: 'onm-card' },
        h('div', { className: 'onm-form' },
          h('select', { className: 'onm-select', 'aria-label': '分析方式', value: kind, onChange: e => { setKind(e.target.value); setError('') } },
            Object.entries(ACCOUNT_ANALYSIS).map(([key, label]) => h('option', { key, value: key }, label))),
          needsHero ? h('select', { className: 'onm-select', 'aria-label': '式神', value: chooseHero, onChange: e => setHero(e.target.value) },
            view.heroes.map(item => h('option', { key: item.id, value: item.id }, item.name))) : null,
          usesSet ? h('select', { className: 'onm-select', 'aria-label': '御魂套装', value: setId, onChange: e => setSetId(e.target.value) },
            h('option', { value: '' }, needsSet ? '请选择套装' : '全部套装'),
            Object.entries(view.sets).map(([id, label]) => h('option', { key: id, value: id }, label))) : null,
          needsSet ? h('select', { className: 'onm-select', 'aria-label': '御魂位置', value: slot, onChange: e => setSlot(e.target.value) },
            [1, 2, 3, 4, 5, 6].map(n => h('option', { key: n, value: n }, n + ' 号位'))) : null,
          kind === 'panel' ? h('input', { className: 'onm-input', 'aria-label': '目标速度', placeholder: '目标速度', type: 'number',
            min: 0, value: speed, onChange: e => setSpeed(e.target.value) }) : null,
          needsHero ? h('label', { className: 'onm-hstack' },
            h('input', { type: 'checkbox', checked: excluded, onChange: e => setExcluded(e.target.checked) }), '排除已装备') : null,
          kind !== 'summon' ? h('button', { className: 'onm-btn primary small', disabled: busy || (needsHero && !chooseHero) || (needsSet && !setId), onClick: calculate }, busy ? '计算中…' : '计算') : null),
        kind === 'summon' ? h(SummonSimulation) : null,
        error && kind !== 'summon' ? h('p', { role: 'alert', className: 'onm-notice fail' }, error) : null,
        data?.modelNote ? h('p', { className: 'onm-card-desc' }, data.modelNote) : null,
        display())
    }

    function RealmReadStatus({ status }) {
      return h('div', { className: 'onm-records-grid' },
        [['own', '自己的结界卡'], ['foster', '寄养']].map(([key, title]) => {
          const item = status?.[key]
          return h('article', { className: 'onm-record', key },
            h('h3', null, title),
            h('p', { className: 'onm-row-sub' }, item == null ? '未读取' : item.active ? '读取时生效中' : '读取时未生效'),
            item?.endsAt != null ? h('p', { className: 'onm-row-sub' }, '结束时间 ' + fmtTime(item.endsAt)) : null,
            item?.expectedStamina != null ? h('p', { className: 'onm-row-sub' }, '预计体力 ' + item.expectedStamina) : null,
            item?.expectedJade != null ? h('p', { className: 'onm-row-sub' }, '预计勾玉 ' + item.expectedJade) : null)
        }))
    }

    const ASSET_CHANGE_FIELDS = {
      level: '等级', star: '星级', awake: '觉醒', lock: '锁定', skills: '技能',
      garbage: '弃置标记', main: '主属性', substats: '副属性', owner: '穿戴者',
    }

    function changeValue(value, key) {
      if (value == null) return '未读取'
      if (key === 'main' && typeof value === 'object') return (STAT_LABELS[value.type] || value.type) + ' ' + (value.value ?? '未读取')
      if (key === 'owner' && typeof value === 'object') return value.name + ' · #' + String(value.instance).slice(-6)
      if (key === 'substats') return value.map(item => [STAT_LABELS[item.type] || item.type, item.value,
        item.enhancementCount != null && `强化 ${item.enhancementCount} 次`].filter(part => part != null && part !== false).join(' ')).join('、') || '无'
      if (Array.isArray(value)) return value.join('、') || '无'
      if (key === 'awake') return value ? '已觉醒' : '未觉醒'
      if (typeof value === 'boolean') return value ? '是' : '否'
      return String(value)
    }

    function AccountChangeCard({ row, kind }) {
      return h('article', { className: 'onm-record' },
        h('h3', null, kind === 'currencies' ? CURRENCY_LABELS[row.label] || row.label : row.label),
        kind === 'currencies' ? h('p', { className: 'onm-row-sub' },
          `${changeValue(row.before)} → ${changeValue(row.after)} · ${row.delta == null ? '无法比较' : (row.delta > 0 ? '+' : '') + row.delta}`)
          : row.state !== 'changed' ? h('p', { className: 'onm-record-detail' },
            row.state === 'appeared' ? '本次读取出现' : '本次读取未见')
            : row.fields.map(field => h('p', { className: 'onm-row-sub', key: field.key },
              (ASSET_CHANGE_FIELDS[field.key] || field.key) + ' · ' + changeValue(field.before, field.key)
              + ' → ' + changeValue(field.after, field.key))))
    }

    function AccountAssets({ role, snapshot, revision }) {
      const [domain, setDomain] = useState('overview')
      const [offset, setOffset] = useState(0)
      const [search, setSearch] = useState('')
      const [changeKind, setChangeKind] = useState('currencies')
      const [result, setResult] = useState(null)
      const query = new URLSearchParams({ role, snapshot, domain: domain === 'analysis' ? 'overview' : domain, offset, search,
        ...(domain === 'changes' ? { change_kind: changeKind } : {}) }).toString()
      const current = result?.query === query && result.revision === revision ? result : null
      const view = current?.view
      const account = view?.account
      useEffect(() => {
        if (!role) return
        let active = true
        requestJSON(`${API}/task-records/assets?${query}`).then(
          view => { if (active) setResult({ query, revision, view }) },
          error => { if (active) setResult({ query, revision, error: error.message }) })
        return () => { active = false }
      }, [role, query, revision])
      function asset(item) {
        if (domain === 'changes') return h(AccountChangeCard, { key: item.id, row: item, kind: changeKind })
        const isPreset = ['presets', 'lineups'].includes(domain)
        const main = domain === 'souls' ? `${item.slot} 号位 · +${item.level}${item.owner ? ' · ' + item.owner : ''}`
          : domain === 'heroes' ? `${item.star ?? '未知'} 星 · ${item.level ?? '未知'} 级 · ${item.awake == null ? '觉醒未知' : item.awake ? '已觉醒' : '未觉醒'}`
            : isPreset ? ({ matched: '已核对装备', review: '待复核', unbound: '未绑定装备', unknown: '数据不足' }[item.status])
              : domain === 'shards' ? item.count + ' 片' : domain === 'realm_cards' ? item.star + ' 星' : ''
        return h('article', { className: 'onm-record', key: item.id },
          h('h3', null, item.label || item.name), h('div', { className: 'onm-record-detail' }, main),
          domain === 'souls' ? h('p', { className: 'onm-row-sub' },
            (item.subAttributes || []).map(stat => `${STAT_LABELS[stat.type] || stat.type} ${stat.value}`).join(' · ')) : null,
          domain === 'heroes' ? h('details', { className: 'onm-details' },
            h('summary', null, '技能与当前穿戴'),
            h('p', { className: 'onm-row-sub' }, item.skills == null ? '技能未读取' : item.skills.length
              ? item.skills.map(skill => `技能 #${skill.id} · ${skill.level} 级`).join('、') : '这次读取没有技能条目'),
            item.equipment?.length ? item.equipment.map(soul => h('p', { className: 'onm-row-sub', key: soul.id },
              soul.set == null ? `御魂 #${soul.id} 详情未读取` : `${soul.slot} 号位 · ${soul.set} · +${soul.level}`))
              : h('p', { className: 'onm-row-sub' }, item.equipment == null ? '穿戴未读取' : '没有穿戴御魂')) : null,
          domain === 'story' || domain === 'realm_cards' ? h('details', { className: 'onm-details' },
            h('summary', null, '读取详情'), h('pre', { className: 'onm-code' }, JSON.stringify(item.details))) : null,
          domain === 'lineups' ? h('p', { className: 'onm-row-sub' }, (item.members || []).join(' · ')) : null,
          isPreset ? [...(item.issues || []), ...(item.pool_issues || []),
            ...(item.changed_souls?.length ? ['依赖御魂已变化'] : [])].map((message, i) => h('p', { className: 'onm-row-sub', key: i }, message)) : null)
      }
      return h('div', null,
        h('div', { className: 'onm-form onm-records-controls', role: 'group', 'aria-label': '账号资产' },
          Object.entries(ACCOUNT_DOMAINS).map(([key, label]) => h('button', { type: 'button', className: 'onm-btn small',
            key, 'aria-pressed': domain === key, onClick: () => { setDomain(key); setOffset(0); setSearch('') } }, label))),
        account ? h('p', { className: 'onm-card-desc' }, `读取于 ${fmtTime(account.captured)} · ${account.name}`) : null,
        !role ? h('p', { className: 'onm-card-desc' }, '读取账号数据后可查看资产。')
          : current?.error ? h('p', { className: 'onm-notice fail', role: 'alert' }, current.error)
            : !current ? h('p', { role: 'status', className: 'onm-card-desc' }, '读取中…') : null,
        view && domain === 'overview' ? h('div', { className: 'onm-records-grid' },
          [['御魂', account.souls_count], ['式神', account.heroes_count], ['结界卡', account.realm_cards_count],
            ...Object.entries(account.currencies).map(([key, value]) => [CURRENCY_LABELS[key] || key, value]),
            ['寮活跃成员', view.guild?.activeMemberCount], ['斗技进度', view.pvp?.current],
            ['斗技分', view.pvp_profile?.score], ['斗技最高分', view.pvp_profile?.highestScore],
            ['斗技段位', view.pvp_profile?.stage], ['斗技世界排名', view.pvp_profile?.worldRank],
            ...Object.entries(view.collections || {}).map(([key, value]) => [
              { skin: '皮肤', frame: '头像框', loading: '插画' }[key] || key, value.owned + ' 已收集',
            ])]
            .map(([label, value]) => h('article', { className: 'onm-record', key: label },
              h('h3', null, label), h('strong', null, value ?? '未读取')))) : null,
        view && domain === 'realm_cards' ? h(RealmReadStatus, { status: view.realm_status }) : null,
        domain === 'changes' ? h('div', { className: 'onm-form' },
          h('select', { className: 'onm-select', 'aria-label': '资产对比类别', value: changeKind,
            onChange: e => { setChangeKind(e.target.value); setOffset(0); setSearch('') } },
          h('option', { value: 'currencies' }, '通货'), h('option', { value: 'heroes' }, '式神'),
          h('option', { value: 'souls' }, '御魂')),
          view?.before ? h('span', { className: 'onm-row-sub' },
            `${fmtTime(view.before.captured)} → ${fmtTime(account.captured)}`) : null) : null,
        view && domain === 'analysis' ? h(AccountAnalysis, { key: account.snapshot, role, view }) : null,
        domain === 'lineups' ? h('p', { className: 'onm-card-desc' }, '按当前角色的持有情况核对 OAS 本地预设。战斗验收请查看任务记录。') : null,
        role && (['souls', 'heroes', 'shards', 'realm_cards', 'lineups'].includes(domain)
          || (domain === 'changes' && changeKind !== 'currencies'))
          ? h('input', { type: 'search', className: 'onm-input', value: search,
              'aria-label': '搜索资产', placeholder: '搜索', onChange: e => { setSearch(e.target.value); setOffset(0) } }) : null,
        view && view.items ? h('div', null,
          h('div', { className: 'onm-records-grid' }, view.items.map(asset)),
          !view.items.length ? h('p', { className: 'onm-row-sub' }, view.available
            ? domain === 'changes' ? '没有匹配的变动' : '暂无记录' : view.reason || '本次未读取到数据') : null,
          view.total > 30 ? h('div', { className: 'onm-hstack' },
            h('button', { type: 'button', className: 'onm-btn small', disabled: !offset, onClick: () => setOffset(offset - 30) }, '上一页'),
            h('span', null, `${offset + 1}–${Math.min(offset + 30, view.total)} / ${view.total}`),
            h('button', { type: 'button', className: 'onm-btn small', disabled: offset + 30 >= view.total, onClick: () => setOffset(offset + 30) }, '下一页')) : null) : null)
    }

    function ScoreRules({ standard }) {
      const [offset, setOffset] = useState(0)
      const [result, setResult] = useState(null)
      useEffect(() => {
        let active = true
        requestJSON(`${API}/task-records/score-standards/${enc(standard)}?offset=${offset}`).then(
          data => { if (active) setResult({ offset, data }) },
          error => { if (active) setResult({ offset, error: error.message }) })
        return () => { active = false }
      }, [standard, offset])
      const current = result?.offset === offset ? result : null
      if (current?.error) return h('p', { role: 'alert' }, current.error)
      if (!current) return h('p', { role: 'status' }, '读取规则中…')
      return h('div', null,
        current.data.items.map(rule => h('p', { className: 'onm-row-sub', key: rule.id },
          h('strong', null, rule.name), rule.rawLabel ? ' · ' + rule.rawLabel : '')),
        h('div', { className: 'onm-hstack' },
          h('button', { className: 'onm-btn small', disabled: offset === 0, onClick: () => setOffset(offset - 20) }, '上一页'),
          h('button', { className: 'onm-btn small', disabled: offset + 20 >= current.data.total, onClick: () => setOffset(offset + 20) }, '下一页')))
    }

    function ReferenceFileImport({ kind, onSaved }) {
      const [upload, setUpload] = useState(null)
      const [busy, setBusy] = useState(false)
      const [message, setMessage] = useState('')
      const writeBusy = useRef(false)
      async function send(file, save) {
        if (!file || writeBusy.current) return
        writeBusy.current = true
        setBusy(true)
        setMessage('')
        if (!save) setUpload(null)
        try {
          const result = await requestJSON(`${API}/task-records/reference-import/${kind}${save ? '' : '/preview'}`, {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: file,
          })
          if (save) {
            setUpload(null)
            setMessage(result.imported ? `已导入 ${result.imported} 条` : '这份资料已存在')
            onSaved()
          } else {
            setUpload({ file, preview: result })
          }
        } catch (error) { setMessage(error.message) }
        finally { writeBusy.current = false; setBusy(false) }
      }
      return h('div', { className: 'onm-details' },
        h('label', null, {
          scroll: '导入原版绘卷参考分摘要', lineup: '导入原版阵容目录', activities: '导入原版活动缓存',
        }[kind],
          h('input', { type: 'file', accept: '.json,application/json', disabled: busy,
            onChange: event => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              send(file, false)
            } })),
        upload ? h('div', { className: 'onm-hstack' },
          h('span', null, [upload.preview.period, upload.preview.server,
            upload.preview.checked_at && `缓存于 ${fmtTime(upload.preview.checked_at)}`, `${upload.preview.count} 项`,
            ...(upload.preview.titles || [])].filter(Boolean).join(' · ')),
          h('button', { className: 'onm-btn primary small', type: 'button', disabled: busy,
            onClick: () => send(upload.file, true) }, '确认导入')) : null,
        message || busy ? h('p', { role: 'status' }, busy ? '处理中…' : message) : null)
    }

    function useReferenceEntries(path, query, revision) {
      const [result, setResult] = useState(null)
      useEffect(() => {
        let active = true
        requestJSON(`${API}/task-records/${path}?${query}`).then(
          view => { if (active) setResult({ query, revision, view }) },
          error => { if (active) setResult({ query, revision, error: error.message }) })
        return () => { active = false }
      }, [path, query, revision])
      return result?.query === query && result.revision === revision ? result : null
    }

    function LineupReferences({ role, snapshot }) {
      const [search, setSearch] = useState('')
      const [onlyOwned, setOnlyOwned] = useState(false)
      const [offset, setOffset] = useState(0)
      const [revision, setRevision] = useState(0)
      const query = new URLSearchParams({ role, snapshot, search, only_owned: onlyOwned, offset }).toString()
      const result = useReferenceEntries('lineup-references', query, revision)
      const view = result?.view
      return h('div', null,
        h(ReferenceFileImport, { kind: 'lineup', onSaved: () => { setOffset(0); setRevision(value => value + 1) } }),
        h('p', { className: 'onm-card-desc' }, '按已读取的库存核对阵容成员及数量。御魂和技能要求请看攻略。'),
        h('div', { className: 'onm-form' },
          h('input', { className: 'onm-input', type: 'search', 'aria-label': '搜索阵容资料', placeholder: '阵容或式神',
            value: search, onChange: event => { setSearch(event.target.value); setOffset(0) } }),
          h('label', { className: 'onm-hstack' },
            h('input', { type: 'checkbox', checked: onlyOwned, disabled: !view?.has_inventory && !onlyOwned,
              onChange: event => { setOnlyOwned(event.target.checked); setOffset(0) } }), '只看式神已齐')),
        result?.error ? h('p', { role: 'alert', className: 'onm-notice fail' }, result.error) : null,
        !result ? h('p', { role: 'status' }, '读取中…') : null,
        view && !view.total ? h('p', { className: 'onm-card-desc' }, '暂无匹配阵容。') : null,
        view ? h('div', { className: 'onm-records-grid' }, view.items.map(item => h('article', { className: 'onm-record', key: item.id },
          h('h3', null, item.title),
          h('p', { className: 'onm-record-detail' }, { matched: '式神已齐', missing: '缺少式神', unknown: '待核对' }[item.status]),
          h('p', { className: 'onm-row-sub' }, item.compositionText),
          item.notes ? h('details', { className: 'onm-details' }, h('summary', null, '阵容说明'),
            h('p', { style: { whiteSpace: 'pre-wrap' } }, item.notes)) : null))) : null,
        view?.total > 30 ? h('div', { className: 'onm-hstack' },
          h('button', { className: 'onm-btn small', disabled: offset === 0, onClick: () => setOffset(offset - 30) }, '上一页'),
          h('button', { className: 'onm-btn small', disabled: offset + 30 >= view.total, onClick: () => setOffset(offset + 30) }, '下一页')) : null)
    }

    function ScrollReferences() {
      const [offset, setOffset] = useState(0)
      const [revision, setRevision] = useState(0)
      const [period, setPeriod] = useState('')
      const [server, setServer] = useState('')
      const query = new URLSearchParams({ period, server, offset }).toString()
      const result = useReferenceEntries('scroll-references', query, revision)
      const view = result?.view
      function scrollPacket(row) {
        const cards = row.scrolls.map(item => h('article', { className: 'onm-record', key: item.paintingId },
          h('h3', null, `第 ${item.number} 卷 · ${item.title}`),
          h('p', { className: 'onm-row-sub' }, `前 20 ${item.top20Score ?? '未知'} · 前 100 ${item.top100Score ?? '未知'}`),
          h('p', { className: 'onm-row-sub' }, `进度 ${item.progress == null ? '未知' : item.progress + '%'} · 采样 ${fmtTime(item.capturedAt)}`)))
        return h('details', { className: 'onm-details', key: row.id },
          h('summary', null, [row.periodTitle || row.periodId, row.serverName || row.serverId,
            row.complete ? '完整归档' : '阶段记录', `导入于 ${fmtTime(row.imported_at)}`].join(' · ')),
          h('div', { className: 'onm-records-grid' }, cards))
      }
      return h('section', { className: 'onm-card' },
        h('h3', { className: 'onm-card-title' }, '绘卷参考分'),
        h('p', { className: 'onm-card-desc' }, '显示文件里的历史参考分和采样时间。'),
        h(ReferenceFileImport, { kind: 'scroll', onSaved: () => { setOffset(0); setRevision(value => value + 1) } }),
        h('div', { className: 'onm-form' },
          h('input', { className: 'onm-input', 'aria-label': '绘卷期次 ID', placeholder: '期次 ID',
            value: period, maxLength: 100, onChange: e => { setPeriod(e.target.value.trim()); setOffset(0) } }),
          h('input', { className: 'onm-input', 'aria-label': '绘卷区服 ID', placeholder: '区服 ID',
            value: server, maxLength: 15, onChange: e => { setServer(e.target.value.trim()); setOffset(0) } })),
        result?.error ? h('p', { role: 'alert', className: 'onm-notice fail' }, result.error) : null,
        !result ? h('p', { role: 'status' }, '读取中…') : null,
        view && !view.total ? h('p', { className: 'onm-card-desc' }, '暂无匹配的参考分资料。') : null,
        view?.items.map(scrollPacket),
        view?.total > 10 ? h('div', { className: 'onm-hstack' },
          h('button', { className: 'onm-btn small', disabled: offset === 0, onClick: () => setOffset(offset - 10) }, '上一页'),
          h('button', { className: 'onm-btn small', disabled: offset + 10 >= view.total, onClick: () => setOffset(offset + 10) }, '下一页')) : null)
    }

    function AccountReference({ onScrollReminder, role, snapshot }) {
      const [domain, setDomain] = useState('heroes')
      const [search, setSearch] = useState('')
      const [offset, setOffset] = useState(0)
      const [server, setServer] = useState('')
      const [standard, setStandard] = useState('')
      const [revision, setRevision] = useState(0)
      const [result, setResult] = useState(null)
      const query = new URLSearchParams({ domain, search, offset, server }).toString()
      const path = { heroes: 'catalog', soul_sets: 'catalog', activities: 'activities',
        creators: 'creators', standards: 'score-standards' }[domain] || 'reference'
      const pageSize = domain === 'activities' ? 20 : 30
      const current = result?.query === query && result.revision === revision ? result : null
      useEffect(() => {
        if (domain === 'lineups') return
        let active = true
        requestJSON(`${API}/task-records/${path}?${query}`).then(
          view => { if (active) setResult({ query, revision, view }) },
          error => { if (active) setResult({ query, revision, error: error.message }) })
        return () => { active = false }
      }, [domain, path, query, revision])
      function referenceCard(item) {
        return h('article', { className: 'onm-record', key: item.id },
          h('h3', null, item.name || item.title),
          domain === 'heroes' || domain === 'soul_sets'
            ? h('p', { className: 'onm-record-detail' }, [item.rarity, item.id].filter(Boolean).join(' · ')) : null,
          item.panel ? h('p', { className: 'onm-row-sub' }, Object.entries(item.panel)
            .map(([key, value]) => `${STAT_LABELS[key] || key} ${value}`).join(' · ')) : null,
          item.answer ? h('p', { className: 'onm-record-detail' }, item.answer) : null,
          domain === 'creators' ? h('div', null,
            h('p', { className: 'onm-row-sub' }, item.tags.join(' · ')),
            h('a', { href: item.profileUrl, target: '_blank', rel: 'noreferrer noopener' },
              item.platform === 'bilibili' ? '打开 B 站主页' : '打开抖音主页')) : null,
          domain === 'activities' ? h('div', null,
            h('p', { className: 'onm-record-detail' }, [
              item.server === 'test' ? '体验服' : '正式服',
              { active: '进行中', upcoming: '未开始', exchange: '兑换中', ended: '已结束', unknown: '时间待确认' }[item.state],
            ].join(' · ')),
            item.startsAt ? h('p', { className: 'onm-row-sub' }, '开始 ' + fmtTime(item.startsAt)) : null,
            item.endsAt ? h('p', { className: 'onm-row-sub' }, '截止 ' + fmtTime(item.endsAt)) : null,
            item.exchangeEndsAt ? h('p', { className: 'onm-row-sub' }, '兑换截止 ' + fmtTime(item.exchangeEndsAt)) : null,
            item.summary ? h('details', { className: 'onm-details' }, h('summary', null, '活动详情'),
              h('p', { className: 'onm-row-sub', style: { whiteSpace: 'pre-wrap' } }, item.summary),
              item.announcements.map(note => h('p', { className: 'onm-row-sub', key: note.id }, note.title))) : null,
            onScrollReminder && item.title.includes('绘卷') ? h('button', { type: 'button', className: 'onm-btn small',
              onClick: () => onScrollReminder(item.title) }, '记到绘卷助手') : null) : null,
          domain === 'standards' ? h('div', null,
            h('p', { className: 'onm-row-sub' }, `${item.version} · ${item.status === 'draft' ? '草案' : item.status} · ${item.rule_count} 条`),
            h('p', { className: 'onm-row-sub' }, `阈值 ${item.thresholds.jadeScore} / ${item.thresholds.goldScore} / ${item.thresholds.rainbowScore}`),
            h('button', { className: 'onm-btn small', type: 'button', 'aria-expanded': standard === item.id,
              onClick: () => setStandard(standard === item.id ? '' : item.id) }, standard === item.id ? '收起规则' : '查看规则'),
            standard === item.id ? h(ScoreRules, { key: item.id, standard: item.id }) : null) : null,
          item.drops ? item.drops.map(drop => h('p', { className: 'onm-row-sub', key: drop.name },
            [drop.name, ...drop.souls, drop.note].filter(Boolean).join(' · '))) : null,
          item.clues?.length ? h('p', { className: 'onm-record-detail' }, item.clues.join(' · ')) : null,
          item.locations?.length ? h('details', { className: 'onm-details' },
            h('summary', null, `分布地点（${item.locations.length}/${item.total_locations}）`),
            item.locations.map((entry, i) => h('p', { key: i, className: 'onm-row-sub' },
              [entry.category, entry.stage, entry.position, entry.difficulty, entry.count + ' 个'].filter(Boolean).join(' · ')))) : null)
      }
      return h('section', { className: 'onm-card' },
        h('div', { className: 'onm-form' },
          h('select', { className: 'onm-select', 'aria-label': '资料类型', value: domain,
            onChange: e => { setDomain(e.target.value); setOffset(0); setSearch('') } },
            Object.entries({ heroes: '式神图鉴', soul_sets: '御魂套装', bounty: '悬赏封印', answers: '答题百科',
              drops: '御魂掉落日历', activities: '活动日历', creators: '博主推荐', standards: '评分规则', lineups: '阵容资料' })
              .map(([key, label]) => h('option', { key, value: key }, label))),
          domain === 'activities' ? h('select', { className: 'onm-select', 'aria-label': '活动区服', value: server,
            onChange: e => { setServer(e.target.value); setOffset(0) } },
            h('option', { value: '' }, '全部区服'), h('option', { value: 'live' }, '正式服'), h('option', { value: 'test' }, '体验服')) : null,
          !['drops', 'standards', 'lineups'].includes(domain) ? h('input', { className: 'onm-input', type: 'search', 'aria-label': '搜索资料',
            placeholder: domain === 'bounty' ? '妖怪名称或线索' : domain === 'answers' ? '搜索题目或答案' : '搜索名称或编号',
            value: search, onChange: e => { setSearch(e.target.value); setOffset(0) } }) : null),
        current?.error ? h('p', { className: 'onm-notice fail' }, current.error) : null,
        domain === 'lineups' ? h(LineupReferences, { key: role || 'unbound', role, snapshot }) : null,
        domain === 'activities' ? h(ReferenceFileImport, { kind: 'activities',
          onSaved: () => { setOffset(0); setRevision(value => value + 1) } }) : null,
        !current && domain !== 'lineups' ? h('p', { role: 'status' }, '读取中…') : null,
        current?.view ? h('div', null,
          h('p', { className: 'onm-card-desc' }, `资料版本 ${String(current.view.version).slice(0, 32)} · ${current.view.total} 项`
            + (current.view.checked_at ? ` · ${current.view.source === 'imported' ? '已导入' : '随包'}缓存于 ${fmtTime(current.view.checked_at)}` : '')),
          domain === 'standards' ? h('p', { className: 'onm-card-desc' }, '内置规则供查阅。成长评分使用库存样本的本地模型。') : null,
          h('div', { className: 'onm-records-grid' }, current.view.items.map(referenceCard)),
          current.view.total > pageSize ? h('div', { className: 'onm-hstack' },
            h('button', { className: 'onm-btn small', disabled: !offset, onClick: () => setOffset(offset - pageSize) }, '上一页'),
            h('button', { className: 'onm-btn small', disabled: offset + pageSize >= current.view.total, onClick: () => setOffset(offset + pageSize) }, '下一页')) : null) : null)
    }

    function ScrollAssistant({ role, initialTitle }) {
      const [draft, setDraft] = useState(() => ({
        id: '', title: initialTitle || '', target: '', progress: '', remind_at: '', complete: false,
      }))
      const [items, setItems] = useState(null)
      const [revision, setRevision] = useState(0)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const query = new URLSearchParams({ role }).toString()
      useEffect(() => {
        if (!role) return
        let active = true
        const load = () => requestJSON(`${API}/task-records/scroll-reminders?${query}`).then(
          data => { if (active) setItems(data.items) },
          failure => { if (active) setError(failure.message) })
        load()
        const timer = setInterval(load, 30000)
        return () => { active = false; clearInterval(timer) }
      }, [role, query, revision])
      function edit(item = {}) {
        setDraft({
          id: item.id || '', title: item.title || '', target: item.target ?? '', progress: item.progress ?? '',
          remind_at: item.remind_at ? new Date(Date.parse(item.remind_at) + 8 * 3600000).toISOString().slice(0, 16) : '',
          complete: item.complete || false,
        })
      }
      async function save(event) {
        event.preventDefault()
        if (busy || !role) return
        setBusy(true)
        setError('')
        try {
          await postJSON('/task-records/scroll-reminders', {
            role, reminder_id: draft.id, title: draft.title, target: draft.target === '' ? null : Number(draft.target),
            progress: draft.progress === '' ? null : Number(draft.progress),
            remind_at: draft.remind_at ? draft.remind_at + ':00+08:00' : null, complete: draft.complete,
          })
          edit()
          setRevision(value => value + 1)
        } catch (failure) { setError(failure.message) }
        finally { setBusy(false) }
      }
      async function remove(item) {
        if (busy) return
        setBusy(true)
        setError('')
        try {
          await requestJSON(`${API}/task-records/scroll-reminders/${enc(item.id)}?${query}`, { method: 'DELETE' })
          if (draft.id === item.id) edit()
          setRevision(value => value + 1)
        } catch (failure) { setError(failure.message) }
        finally { setBusy(false) }
      }
      function field(label, key, attributes = {}) {
        return h(Field, { label }, h('input', {
          className: 'onm-input', value: draft[key], disabled: busy,
          onChange: e => setDraft({ ...draft, [key]: e.target.value }), ...attributes,
        }))
      }
      if (!role) return h('p', { className: 'onm-card-desc' }, '选择角色后可记录绘卷目标。')
      return h('section', { className: 'onm-card' },
        h('h3', { className: 'onm-card-title' }, '绘卷助手'),
        h('p', { className: 'onm-card-desc' }, '贡献由你填写，到期提醒显示在这里。'),
        h('form', { className: 'onm-form', onSubmit: save },
          field('绘卷名称', 'title', { required: true, maxLength: 120 }),
          field('目标贡献', 'target', { type: 'number', min: 1, max: 1000000000, step: 1 }),
          field('已记录贡献', 'progress', { type: 'number', min: 0, max: 1000000000, step: 1 }),
          field('提醒时间（北京时间）', 'remind_at', { type: 'datetime-local', step: 60 }),
          draft.id ? h('label', { className: 'onm-hstack' },
            h('input', { type: 'checkbox', checked: draft.complete, disabled: busy,
              onChange: e => setDraft({ ...draft, complete: e.target.checked }) }), '已完成') : null,
          h('button', { className: 'onm-btn primary small', type: 'submit', disabled: busy || !draft.title.trim() }, '保存'),
          draft.id ? h('button', { className: 'onm-btn small', type: 'button', disabled: busy, onClick: () => edit() }, '取消编辑') : null),
        error ? h('p', { className: 'onm-notice fail', role: 'alert' }, error) : null,
        items?.length ? h('div', { className: 'onm-records-grid' },
          items.map(item => h('article', { className: 'onm-record' + (item.complete ? ' done' : ''), key: item.id },
            h('h3', null, item.title),
            h('p', { className: 'onm-row-sub' }, `贡献 ${item.progress ?? '未填'} / ${item.target ?? '未填'}`),
            item.remind_at ? h('p', { className: 'onm-row-sub' }, fmtTime(item.remind_at)) : null,
            h('div', { className: 'onm-hstack' },
              h(Badge, { tone: item.state === 'due' ? 'warn' : 'ok' },
                { due: '提醒已到期', complete: '已完成', pending: '待跟进' }[item.state]),
              h('button', { className: 'onm-btn small', type: 'button', disabled: busy, onClick: () => edit(item) }, '编辑'),
              h('button', { className: 'onm-btn small', type: 'button', disabled: busy, onClick: () => remove(item) }, '删除')))))
          : h('p', { className: 'onm-card-desc', role: 'status' }, items ? '这个角色还没有绘卷记录。' : '读取中…'))
    }

    /**
     * PAZ 读取记录：每次读取一个 read_id，按当前设备筛选。
     * 成功显示实际角色/快照，失败显示停在哪一步和原因（docs/19 读取日志）。
     */
    function PazReads({ t, device, revision, monitorSupported, onSample, visible = true }) {
      const [rows, setRows] = useState([])
      const [monitor, setMonitor] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState('')
      const serial = device?.serial || ''
      const load = useCallback(async () => {
        if (!serial) return null
        return requestJSON(`${API}/task-records/reads?device=${enc(serial)}&limit=20`)
      }, [serial])
      const [refresh, setRefresh] = useState(0)
      const lastSample = useRef(null)
      useEffect(() => {
        let active = true
        async function poll() {
          try {
            const data = await load()
            if (!active || !data) return
            setRows(data.reads || [])
            setMonitor(data.monitor || null)
            const id = (data.reads || []).find(row => row.result === 'success')?.read_id || ''
            if (id && lastSample.current !== null && id !== lastSample.current) onSample()
            lastSample.current = id
          } catch (failure) {
            if (active) setError(failure.message)
          }
        }
        poll()
        const timer = monitorSupported || device.online ? setInterval(poll, 15000) : null
        return () => { active = false; if (timer !== null) clearInterval(timer) }
      }, [load, device?.online, monitorSupported, onSample, refresh, revision])
      async function configure(enabled, interval_minutes) {
        setBusy('monitor'); setError('')
        try {
          const data = await requestJSON(`${API}/task-records/reads`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ serial, enabled, interval_minutes }),
          })
          setMonitor(data.monitor)
          setRefresh(value => value + 1)
        } catch (failure) { setError(failure.message) } finally { setBusy('') }
      }
      async function readAll() {
        setBusy('all'); setError('')
        try {
          await postJSON('/task-records/reads', { serials: [], source: 'all' })
          setRefresh(value => value + 1)
        } catch (failure) { setError(failure.message) } finally { setBusy('') }
      }
      if (!visible) return null
      const tone = (row) => row.result === 'success' ? 'good' : 'bad'
      return h('div', { className: 'onm-card onm-reads' },
        h('div', { className: 'onm-reads-head' },
          h('strong', null, t('reads.title')),
          h('span', { className: 'onm-reads-sub' },
            tf(t, 'reads.sub', { name: (device && device.name) || serial || '-' })),
          h('button', { type: 'button', className: 'onm-btn small',
            onClick: () => { setError(''); setRefresh(value => value + 1) }, disabled: !serial }, t('reads.refresh')),
          h('button', { type: 'button', className: 'onm-btn small',
            onClick: readAll, disabled: busy === 'all' },
            t(busy === 'all' ? 'reads.reading' : 'reads.all'))),
        monitorSupported && monitor ? h('div', { className: 'onm-hstack' },
          h('label', null,
            h('input', { type: 'checkbox', checked: monitor.enabled, disabled: !!busy,
              onChange: event => configure(event.target.checked, monitor.interval_minutes) }),
            t('reads.monitor')),
          h('select', { className: 'onm-select', 'aria-label': t('reads.interval'),
            value: monitor.interval_minutes, disabled: !monitor.enabled || !!busy,
            onChange: event => configure(true, Number(event.target.value)) },
          [1, 2, 5, 10, 30, 60].map(minutes => h('option', { key: minutes, value: minutes },
            tf(t, 'reads.minutes', { n: minutes })))),
          monitor.enabled && monitor.state ? h('span', { className: 'onm-reads-sub', title: monitor.message || '' },
            t(`reads.monitor.${monitor.state}`) + (monitor.next_at ? ' · ' + fmtTime(monitor.next_at) : '')) : null) : null,
        error ? h('p', { className: 'onm-card-desc fail' }, error) : null,
        rows.length === 0
          ? h('p', { className: 'onm-card-desc' }, t('reads.empty'))
          : h('div', { className: 'onm-reads-list' },
            rows.map((row) => h('div', { className: 'onm-reads-row', key: row.read_id },
              h('span', { className: 'onm-reads-when' },
                fmtTime(Date.parse(row.ended_at || row.started_at) / 1000)),
              h('span', { className: 'onm-reads-src' }, row.source || '-'),
              h('span', { className: 'onm-reads-state ' + tone(row) },
                row.result === 'success' ? t('reads.ok')
                  : tf(t, 'reads.failAt', { step: row.step || '?' })),
              h('span', { className: 'onm-reads-role' }, row.account || row.role || '-'),
              h('span', { className: 'onm-reads-id', title: row.read_id },
                (row.read_id || '').slice(0, 8)),
              h('span', { className: 'onm-reads-msg' },
                row.result === 'success' ? t('reads.ok') : (row.reason || ''))))),
      )
    }

    // A PAZ field is not a task ID. Only offer a shortcut for the matching guardian
    // decision and reading; never infer an executable or count from a translated name.
    function recordTask(c, view, group, cycle, item, serial) {
      if (!c || !serial || c.offline || c.data.resourceErrors.guard || c.data.resourceErrors.catalog ||
          !group?.role || group.role !== view?.bindings?.[serial] || view.role_mismatch ||
          (view.device_role && view.device_role !== group.role) || !view.today || group.period !== view.today ||
          item.observed?.source !== 'snapshot' || item.observed.done !== false || item.observed.available === false ||
          recordStatus(item).done || !item.observed.at) return null
      const account = c.data.guard?.accounts?.find(row => row.serial === serial)
      const plan = account?.routine?.items?.find(row => row.cycle === cycle && row.record_id === item.id)
      if (!plan || plan.role !== group.role || plan.action !== 'run' || !plan.enabled ||
          Date.parse(plan.captured) !== Date.parse(item.observed.at)) return null
      const task = taskById(c.data, plan.task_id)
      return isRunnable(task) ? { task, count: plan.count ?? undefined } : null
    }

    function TaskRecords({ t, c, onOpenTask, device, features, warmDevice, warming = false, automation, onAccountRead,
      switchCharacter, switching = false, executions = [] }) {
      const [cycle, setCycle] = useState('daily')
      const [role, setRole] = useState('')
      const [snapshot, setSnapshot] = useState('')
      const [revision, setRevision] = useState(0)
      const refreshAfterSample = useCallback(() => setRevision(value => value + 1), [])
      const [pane, setPane] = useState('records')
      const [scrollTitle, setScrollTitle] = useState('')
      const showRecords = pane === 'records'
      const [result, setResult] = useState(null)
      const [error, setError] = useState('')
      const [upload, setUpload] = useState(null)
      const [busy, setBusy] = useState(false)
      const [notice, setNotice] = useState('')
      const writeBusy = useRef(false)
      const supportedDevice = canReadAccount(features, device?.serial) && device?.enabled !== false
      const canCapture = supportedDevice && device.online
      const params = new URLSearchParams({ cycle, role, snapshot })
      if (device?.serial) params.set('device', device.serial)
      const query = params.toString()
      const view = result?.query === query ? result.data : null
      const loadError = result?.query === query ? result.error : null
      const loading = result?.query !== query || result.revision !== revision
      const boundRole = device ? view?.bindings?.[device.serial] : ''
      const visibleRole = view?.role && (!device || [role, boundRole, view.device_role].includes(view.role)) ? view.role : ''
      const group = visibleRole ? view?.groups[0] : null
      const deviceBusy = executions.some(job => job.device === device?.serial && isActiveExecution(job))
      const switchJob = executions.find(job => job.device === device?.serial
        && job.task_id === '__character_switch__' && job.request?.role === visibleRole)
      const items = group?.items.filter(item => !group.hidden.includes(item.id)) || []
      const completed = items.filter(item => recordStatus(item).done === true).length

      async function bindCurrent() {
        if (!visibleRole || !device || device.enabled === false || writeBusy.current) return
        writeBusy.current = true
        setBusy('binding')
        setError('')
        try {
          await postJSON('/task-records/binding', { serial: device.serial, role: visibleRole })
          setNotice('当前角色已绑定到 ' + (device.name || device.serial))
          setRevision(value => value + 1)
        } catch (error) { setError(error.message) }
        finally { writeBusy.current = false; setBusy(false) }
      }

      useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller
        requestJSON(`${API}/task-records?${query}`, { signal }).then(
          data => { if (!signal.aborted) setResult({ query, revision, data }) },
          failure => {
            if (!signal.aborted) setResult(previous => ({
              query, revision, error: failure,
              data: previous?.query === query ? previous.data : null,
            }))
          },
        )
        return () => controller.abort()
      }, [query, revision])

      async function uploadSnapshot(file, preview) {
        if (writeBusy.current) return
        writeBusy.current = true
        setBusy(true)
        setError('')
        setNotice('')
        if (!preview) setUpload(null)
        try {
          const action = preview ? 'import' : 'preview'
          const data = await requestJSON(`${API}/task-records/${action}`, {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: file,
          })
          if (preview) {
            setRole(data.role)
            setSnapshot(preview.id)
            setUpload(null)
            setNotice(t('records.imported'))
            setRevision(value => value + 1)
          } else {
            setUpload({ file, preview: data })
          }
        } catch (failure) {
          setError(failure.message)
        } finally {
          writeBusy.current = false
          setBusy(false)
        }
      }

      async function captureAccount() {
        if (!canCapture || warming || writeBusy.current) return
        writeBusy.current = true
        setBusy('capture')
        setError('')
        setNotice('')
        try {
          const captured = await postJSON('/task-records/capture', { serial: device.serial })
          setRole(captured.role)
          setSnapshot('')
          setRevision(value => value + 1)
          setNotice(t('records.capturedNotice'))
          onAccountRead?.()
        } catch (failure) {
          setError(failure.status === 404 ? t('records.captureUnsupported') : failure.message)
        } finally {
          writeBusy.current = false
          setBusy(false)
        }
      }

      const [showReads, setShowReads] = useState(false)
      const [remaining, setRemaining] = useState(false)
      const visibleItems = remaining ? items.filter(item => !recordStatus(item).done) : items
      return h('section', { className: 'onm-records', 'aria-label': t('tab.records') },
        h('div', { className: 'onm-card onm-records-head' },
          h('div', { className: 'onm-records-title' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('records.progress')),
              group ? h('p', { className: 'onm-card-desc' }, [group.name, group.server, group.period].filter(Boolean).join(' · ')) : null),
            h('div', { className: 'onm-hstack' },
              h('button', { type: 'button', className: 'onm-btn small', disabled: loading || !!busy,
                onClick: () => setRevision(value => value + 1) }, t('actions.refresh')),
              supportedDevice && warmDevice ? h('button', { type: 'button', className: 'onm-btn small',
                disabled: !!busy || warming, onClick: () => warmDevice(device.serial) },
              t(warming ? 'common.loading' : 'actions.warm')) : null,
              h('button', { type: 'button', className: 'onm-btn primary small', disabled: !canCapture || !!busy || warming,
                title: canCapture ? device.name || device.serial : t('records.selectDevice'),
                onClick: captureAccount }, t(busy === 'capture' ? 'records.capturing' : 'records.capture')))),
          h('div', { className: 'onm-records-controls' },
            h('div', { className: 'onm-records-switch', role: 'group', 'aria-label': t('tab.records') },
              ['daily', 'weekly'].map(value => h('button', { key: value, type: 'button', className: 'onm-btn small',
                'aria-pressed': showRecords && cycle === value, onClick: () => { setPane('records'); setCycle(value) } }, t('records.' + value))),
              h('button', { type: 'button', className: 'onm-btn small', 'aria-pressed': pane === 'assets', onClick: () => setPane('assets') }, '账号资产'),
              h('button', { type: 'button', className: 'onm-btn small', 'aria-pressed': pane === 'scroll',
                onClick: () => { setScrollTitle(''); setPane('scroll') } }, '绘卷助手'),
              h('button', { type: 'button', className: 'onm-btn small', 'aria-pressed': pane === 'reference', onClick: () => setPane('reference') }, '资料')),
            view?.roles.length ? h('label', null, t('account.recordRole'), h('select', {
              className: 'onm-select', value: visibleRole,
              onChange: event => { setRole(event.target.value); setSnapshot('') },
            }, !visibleRole ? h('option', { value: '' }, t('account.recordRole')) : null,
            view.roles.map(item => h('option', { key: item.role, value: item.role }, [item.name, item.server].filter(Boolean).join(' · '))))) : null,
            features?.character_switch && supportedDevice && visibleRole && switchCharacter ? h('button', {
              className: 'onm-btn small', type: 'button',
              disabled: !canCapture || !!busy || warming || switching || deviceBusy,
              onClick: () => switchCharacter(device.serial, visibleRole),
            }, t(switching || (switchJob && isActiveExecution(switchJob))
              ? 'account.switchingCharacter' : 'account.logInCharacter')) : null,
            visibleRole && view?.snapshots.length ? h('label', null, t('records.snapshot'), h('select', {
              className: 'onm-select', value: snapshot, onChange: event => setSnapshot(event.target.value),
            }, h('option', { value: '' }, t('records.current')),
            view.snapshots.map(item => h('option', { key: item.id, value: item.id }, fmtTime(item.captured))))) : null,
            visibleRole && device && device.enabled !== false ? h('button', {
              className: 'onm-btn small', type: 'button',
              disabled: !!busy || view.bindings?.[device.serial] === view.role, onClick: bindCurrent,
            }, view.bindings?.[device.serial] === view.role ? '已绑定当前账号' : '绑定到当前账号') : null),
          switchJob?.result?.message ? h('p', { className: 'onm-row-sub', role: 'status' },
            switchJob.result.message) : null,
          view && device && !boundRole ? h('p', { className: 'onm-row-sub' },
            t(view.device_role ? 'account.bindingAvailable' : 'account.bindingHint')) : null,
          snapshot ? h('div', { className: 'onm-snapshot' }, t('records.snapshotHint'),
            h('button', { type: 'button', className: 'onm-duty-link', onClick: () => setSnapshot('') }, t('records.returnCurrent'))) : null,
          view?.role_mismatch ? h('p', { className: 'onm-snapshot', role: 'status' }, t('account.bindingChanged')) :
            boundRole && visibleRole && visibleRole !== boundRole ? h('p', { className: 'onm-snapshot', role: 'status' },
              t(visibleRole === view.device_role ? 'account.bindingChanged' : 'account.otherRecord')) : null,
          group && showRecords ? h('div', { className: 'onm-records-progress' },
            h('div', { className: 'onm-records-title' },
              h('strong', null, tf(t, 'records.summary', { done: completed, total: items.length })),
              h('span', null, group.captured ? tf(t, 'records.captured', { time: fmtTime(group.captured) }) : t('records.noCapture'))),
            items.length ? h('progress', { value: completed, max: items.length, 'aria-label': t('records.done') }) : null,
            items.length ? h('label', { className: 'onm-hstack' },
              h('input', { type: 'checkbox', checked: remaining, onChange: event => setRemaining(event.target.checked) }),
              t('records.remaining')) : null) : null),
        automation,
        loading ? h('p', { className: 'onm-card-desc', role: 'status' }, t('common.loading')) : null,
        busy === 'capture' ? h('p', { className: 'onm-card-desc', role: 'status' }, t('records.capturing')) : null,
        error ? h('p', { className: 'onm-notice fail', role: 'alert' }, error) : null,
        notice ? h('p', { className: 'onm-card-desc', role: 'status' }, notice) : null,
        loadError ? h('div', { className: 'onm-notice fail', role: 'alert' },
          loadError.status === 404 ? t('records.unsupported') : loadError.message) : null,
        showRecords && view && !group && !device ? h('div', { className: 'onm-card onm-empty' }, t('records.empty')) : null,
        showRecords && group && !items.length ? h('p', { className: 'onm-card-desc' }, t('records.hidden')) : null,
        pane === 'assets' && visibleRole ? h(AccountAssets, { key: visibleRole, role: visibleRole, snapshot, revision }) : null,
        pane === 'reference' ? h(AccountReference, {
          role: visibleRole, snapshot,
          onScrollReminder: visibleRole ? title => { setScrollTitle(title); setPane('scroll') } : null,
        }) : null,
        pane === 'scroll' && visibleRole ? h(ScrollAssistant, { key: visibleRole, role: visibleRole, initialTitle: scrollTitle }) : null,
        pane === 'scroll' ? h(ScrollReferences) : null,
        showRecords && items.length && !visibleItems.length ? h('div', { className: 'onm-empty', role: 'status' }, t('records.allDone')) : null,
        showRecords && visibleItems.length ? h('div', { className: 'onm-records-grid', 'data-cycle': cycle }, visibleItems.map(item => {
          const link = !snapshot && !loading && !loadError && onOpenTask && recordTask(c, view, group, cycle, item, device?.serial)
          const { status, source } = recordStatus(item)
          const count = item.observed?.current != null && item.observed?.target != null
            ? `${item.observed.current}/${item.observed.target}` : ''
          return h('article', { className: `onm-record ${status}`, key: item.id },
            h('h3', null, item.name),
            h('div', { className: 'onm-record-detail' },
              h('span', { className: 'onm-record-status' }, t('records.' + status)),
              count ? h('span', null, count) : null,
              source ? h('span', { title: item.observed?.at ? fmtTime(item.observed.at) : undefined }, t('records.' + source)) : null),
            link ? h('button', { type: 'button', className: 'onm-duty-link onm-record-run', disabled: !!busy || warming || switching,
              onClick: () => onOpenTask(link.task.id, { count: link.count }, device.serial) },
              t('records.openTask') + ' · ' + taskDisplayName(link.task, t) + (link.count ? ' × ' + link.count : '') + ' →') : null)
        })) : null,
        device ? h('details', { className: 'onm-card onm-details',
          onToggle: (event) => setShowReads(event.currentTarget.open) },
          h('summary', null, t('account.readDetails')),
          h(PazReads, { key: device.serial, t, device, revision, onSample: refreshAfterSample,
            monitorSupported: Boolean(features?.account_monitor && supportedDevice), visible: showReads })) : null,
        !loadError || loadError.status !== 404 ? h('details', { className: 'onm-card onm-details' },
          h('summary', null, t('records.import')),
          h('input', { type: 'file', accept: '.json,application/json', 'aria-label': t('records.file'), disabled: busy,
            onChange: event => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (file) uploadSnapshot(file)
            } }),
          busy === true ? h('p', { role: 'status' }, t('common.loading')) : null,
          upload ? h('div', { className: 'onm-records-preview' },
            h('p', null, [upload.preview.name, upload.preview.server, fmtTime(upload.preview.captured)].filter(Boolean).join(' · ')),
            h('button', { className: 'onm-btn primary small', type: 'button', disabled: busy,
              onClick: () => uploadSnapshot(upload.file, upload.preview) }, t('records.confirm'))) : null) : null)
    }

    function AccountCards({ t, c, dnd }) {
      const { data } = c
      const devices = data.devices.filter(item => item.enabled !== false)
      if (c.offline || devices.length < (dnd ? 1 : 2)) return null
      const jobs = executionRows(c).filter(isActiveExecution)
      const handing = Boolean(dnd && dnd.active)
      return h('section', { className: 'onm-accounts', 'aria-label': t('account.list') },
        h('h2', { className: 'onm-card-title' }, t('account.list')),
        h('div', { className: 'onm-account-grid' + (handing ? ' handing' : '') }, devices.map(device => {
          const selected = device.serial === data.device
          const active = jobs.find(job => job.device === device.serial)
          const next = data.schedules.filter(item => item.enabled && !item.managed_by && item.next_run && scheduleTarget(data, item) === device.serial)
            .sort((left, right) => left.next_run - right.next_run)[0]
          const waiting = data.queue?.items.filter(item => item.device === device.serial && ['queued', 'dispatching'].includes(item.state)).length
          const paused = data.queue?.paused.includes(device.serial)
          const hovered = handing && dnd.target === device.serial
          const offline = !device.online
          const handlers = !dnd ? null : {
            onDragEnter: (event) => { if (offline) return; event.preventDefault(); dnd.onEnter(device.serial) },
            onDragOver: (event) => {
              if (offline) return
              event.preventDefault()
              if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
              if (dnd.target !== device.serial) dnd.onEnter(device.serial)
            },
            onDragLeave: (event) => {
              // Moving across the card's own children must not clear the highlight.
              if (event.currentTarget && event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) return
              dnd.onLeave(device.serial)
            },
            onDrop: (event) => {
              event.preventDefault()
              const carried = event.dataTransfer && typeof event.dataTransfer.getData === 'function'
                ? event.dataTransfer.getData('text/plain') : ''
              dnd.onDrop(device.serial, carried || dnd.taskId || '')
            },
          }
          const tones = [selected ? 'selected' : '', handing ? (offline ? 'drop-blocked' : 'drop-ready') : '',
            hovered ? 'drop-hover' : ''].filter(Boolean).join(' ')
          return h('button', Object.assign({
            className: 'onm-account-card' + (tones ? ' ' + tones : ''), key: device.serial,
            type: 'button', 'aria-pressed': selected, onClick: () => c.selectDevice(device.serial),
          }, handlers || {}),
            h('span', { className: 'onm-account-card-head' }, h('strong', null, accountLabel(device)),
              selected ? h('span', { className: 'onm-account-selected' }, t('account.selected')) : null),
            hovered ? h('span', { className: 'onm-account-drop' },
              tf(t, 'queue.dropHint', { name: accountLabel(device) }))
              : handing && offline ? h('span', { className: 'onm-account-drop muted' }, t('queue.dropOffline')) : null,
            h('span', null, active ? `${t('execution.' + active.state)} · ${taskName(data, active.task_id, t)}`
              : t(device.online ? 'account.idle' : 'status.deviceOff')),
            waiting || paused ? h('span', null, [tf(t, 'account.waiting', { count: waiting || 0 }),
              paused ? t('queue.paused') : ''].filter(Boolean).join(' · ')) : null,
            h('span', null, next ? tf(t, 'account.next', { time: fmtTime(next.next_run), task: next.task_name || taskName(data, next.task_id, t) })
              : t('account.noNext')))
        })))
    }

    /**
     * The whole task library for the drag column, filtered by keyword and
     * ordered by usage. Non-runnable tasks stay listed but cannot be dragged.
     */
    function handoverTasks(data, query = '', t = key => ZH[key] || key) {
      const search = normalizeTaskSearch(query)
      return (data.catalog || [])
        .filter(task => taskMatchesSearch(task, t, search))
        .sort(taskSort(data))
    }

    function canShowWorkbench(c) {
      return !c.offline && Boolean(c.data.health?.features?.manual_queue)
        && c.data.devices.some(item => item.enabled !== false)
    }

    function AccountWorkbench({ t, c, onOpenTask }) {
      const data = c.data
      const [carried, setCarried] = useState('')
      const [target, setTarget] = useState('')
      const [query, setQuery] = useState('')
      if (!canShowWorkbench(c)) return h(AccountCards, { t, c })
      const tasks = handoverTasks(data, query, t)
      const clear = () => { setCarried(''); setTarget('') }
      const drop = (serial, taskId) => {
        const task = taskById(data, taskId || carried)
        clear()
        if (!task) return
        c.queueToAccount(serial, task.id,
          task.count?.supported ? (task.count.value ?? task.count.default) : undefined, taskDefaults(task))
      }
      return h('div', { className: 'onm-workbench' + (carried ? ' handing' : '') },
        h('section', { className: 'onm-card onm-handover', 'aria-label': t('queue.dragTitle') },
          h('h2', { className: 'onm-card-title' }, t('queue.dragTitle')),
          h('p', { className: 'onm-card-desc onm-handover-note' }, t('queue.dragHint')),
          h('input', {
            className: 'onm-input onm-handover-search', type: 'search', value: query,
            placeholder: t('queue.search'), 'aria-label': t('queue.search'),
            onChange: (event) => setQuery(event.target.value),
          }),
          h('p', { className: 'onm-card-desc' }, tf(t, 'queue.dragCount', { n: tasks.length })),
          tasks.length
            ? h('ul', { className: 'onm-handover-list' }, tasks.map(task => {
                const label = taskDisplayName(task, t)
                const runnable = isRunnable(task)
                const used = usageCount(data, task.id)
                const meta = [cycleLabel(t, task.cycle), used ? tf(t, 'queue.used', { n: used }) : '']
                  .filter(Boolean).join(' · ')
                return h('li', { key: task.id },
                  h('div', {
                    className: 'onm-handover-item' + (runnable ? '' : ' off'),
                    role: 'button', tabIndex: 0, draggable: runnable,
                    'aria-disabled': runnable ? undefined : 'true',
                    'aria-label': tf(t, 'queue.dragLabel', { task: label }),
                    title: runnable ? t('queue.dragHint') : taskState(t, task).label,
                    onDragStart: runnable ? (event) => {
                      if (event.dataTransfer) {
                        event.dataTransfer.setData('text/plain', task.id)
                        event.dataTransfer.effectAllowed = 'copy'
                      }
                      setCarried(task.id)
                    } : undefined,
                    onDragEnd: clear,
                    // Clicking opens the task sheet, which still carries the
                    // account picker — the keyboard/touch equivalent of a drop.
                    onClick: () => onOpenTask(task.id),
                    onKeyDown: (event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return
                      event.preventDefault()
                      onOpenTask(task.id)
                    },
                  },
                    h('strong', null, label),
                    h('span', { className: 'onm-handover-meta' }, meta)))
              }))
            : h('p', { className: 'onm-card-desc' }, t('queue.dragEmpty'))),
        h(AccountCards, { t, c, dnd: {
          active: Boolean(carried), taskId: carried, target,
          onEnter: setTarget,
          onLeave: (serial) => setTarget(prev => (prev === serial ? '' : prev)),
          onDrop: drop,
        } }),
      )
    }

    /**
     * 账号守护面板：每个托管账号的结论、下次检查，以及用户控制。
     * 数据来自 /api/guard，按钮走 /api/guard/control（docs/19 §6.4）。
     */
    function GuardPanel({ t, c }) {
      const data = c.data
      const accounts = (data.guard?.accounts || []).filter(account => account.serial === data.device)
      if (!data.device || c.offline || !data.guard || data.resourceErrors?.guard) return null
      const readerDevices = data.health?.features?.account_reader_devices
      const emptyHint = Array.isArray(readerDevices) && !readerDevices.includes(data.device)
        ? 'account.guardReaderUnsupported' : 'account.guardNotManaged'
      const tone = (action) => action === 'done' ? 'good'
        : action === 'mismatch' || action === 'review' ? 'warn'
          : action === 'wait' ? 'muted' : ''
      return h('section', { className: 'onm-card onm-guard', 'aria-label': t('account.automation') },
        h('h2', { className: 'onm-card-title' }, t('account.automation')),
        h('p', { className: 'onm-card-desc' }, t(accounts.length ? 'account.manualHint' : emptyHint)),
        h('div', { className: 'onm-guard-list' }, accounts.map((account) => {
          const device = (data.devices || []).find((item) => item.serial === account.serial)
          const label = device ? accountLabel(device) : (account.name || account.serial)
          const when = account.next_check ? fmtTime(account.next_check) : '—'
          const busy = c.isBusy('guard:' + account.serial)
          const items = account.routine?.items || []
          const switches = account.routine_switches || {}
          const button = (key, text, action, extra, disabled) => h('button', {
            key, type: 'button', className: 'onm-btn small', disabled: busy || disabled,
            onClick: () => c.guardControl(account.serial, action, extra),
          }, text)
          return h('div', { className: 'onm-guard-row', key: account.serial },
            h('div', { className: 'onm-guard-main' },
              h('strong', null, label),
              h('span', { className: 'onm-guard-state ' + tone(account.action) },
                t(account.takeover ? 'duty.takeover' : account.paused ? 'plans.paused' : 'guard.' + (account.action || 'idle'))),
              h('span', { className: 'onm-guard-msg' }, account.message || ''),
              h('span', { className: 'onm-guard-next' },
                tf(t, 'guard.next', { time: when, reason: account.next_reason || t('guard.noReason') }))),
            h('div', { className: 'onm-guard-actions' },
              account.takeover
                ? button('takeover', t('guard.release'), 'release')
                : button('takeover', t('guard.takeover'), 'takeover'),
              account.paused
                ? button('pause', t('guard.resume'), 'resume')
                : button('pause', t('guard.pause'), 'pause'),
              h('details', { className: 'onm-details onm-guard-more' },
                h('summary', null, t('account.moreControls')),
                button('check', t('guard.checkNow'), 'check_now'),
                button('defer', t('guard.defer'), 'defer', { minutes: 30 }),
                button('skip', t('guard.skip'), 'skip_period'),
                button('stop', t('guard.stop'), 'stop'))),
            items.length ? h('details', { className: 'onm-guard-config' },
              h('summary', null, t('records.guardItems')),
              ['daily', 'weekly'].map(cycle => {
              const rows = items.filter(item => item.cycle === cycle)
              if (!rows.length) return null
              return h('details', { key: cycle, className: 'onm-guard-items' },
                h('summary', null, t('guard.' + cycle)),
                rows.map(item => {
                  const enabled = switches[item.switch_id] ?? item.guard_enabled
                  return h('div', { key: item.switch_id, className: 'onm-guard-item' },
                    h('label', null,
                      h('input', {
                        type: 'checkbox', role: 'switch', checked: enabled, disabled: busy,
                        onChange: event => c.guardControl(account.serial, 'task_switch', {
                          task: item.switch_id, enabled: event.target.checked,
                        }),
                      }),
                      ' ', item.name),
                    h('span', null, enabled ? item.reason : t('guard.taskOff')))
                }))
            })) : null)
        })))
    }

    function OasCard(props) {
      const t = props.t
      const c = props.c
      const oas = c.data.oas || {}
      const check = c.updateCheck
      const preview = c.oasPreview
      const result = c.oasResult
      const confirmThen = (message, action) => {
        if (typeof window === 'undefined' || window.confirm(message)) action()
      }
      let checkText = ''
      if (check) {
        if (check.ok) {
          if (Number(check.behind) > 0) checkText = tf(t, 'overview.behind', { n: check.behind })
          else if (Number(check.ahead) > 0) checkText = tf(t, 'overview.ahead', { n: check.ahead })
          else checkText = t('overview.upToDate')
        } else {
          checkText = check.message || t('overview.checkFailed')
        }
      }
      const busy = c.busy
      return h('section', { className: 'onm-card' },
        h('div', { className: 'onm-card-head' },
          h('div', null,
            h('h2', { className: 'onm-card-title' }, t('overview.oasTitle')),
            h('p', { className: 'onm-card-desc' }, t('overview.oasBody')),
          ),
          h(Badge, { tone: oas.ok ? 'ok' : '' }, oas.ok ? t('common.online') : (oas.message || t('common.offline'))),
        ),
        h('dl', { className: 'onm-kv' },
          h('dt', null, t('common.branch')),
          h('dd', { className: 'onm-mono' }, oas.branch || '—'),
          h('dt', null, t('common.commit')),
          h('dd', { className: 'onm-mono' }, oas.head ? ((oas.head.short || '') + '  ' + (oas.head.subject || '')) : '—'),
          h('dt', null, t('common.dirty')),
          h('dd', null, String(oas.dirty_count === undefined ? '—' : oas.dirty_count)),
          h('dt', null, t('overview.oasTitle')),
          h('dd', { className: 'onm-mono' }, oas.remote || '—'),
        ),
        h('div', { className: 'onm-hstack', style: { marginTop: '14px' } },
          h('a', { className: 'onm-btn ghost small', href: OAS_DOCS, target: '_blank', rel: 'noreferrer' }, t('actions.docs') + ' ↗'),
          h('a', { className: 'onm-btn ghost small', href: OAS_REPO, target: '_blank', rel: 'noreferrer' }, t('actions.repo') + ' ↗'),
          h('button', {
            type: 'button', className: 'onm-btn small', onClick: c.checkOasUpdate,
            disabled: c.isBusy('oas:check') || c.offline,
          }, c.isBusy('oas:check') ? t('actions.checking') : t('actions.checkUpdate')),
          h('button', {
            type: 'button', className: 'onm-btn small', onClick: c.previewOasUpdate,
            disabled: c.isBusy('oas:preview') || c.offline,
          }, c.isBusy('oas:preview') ? t('overview.previewing') : t('overview.preview')),
          h('button', {
            type: 'button', className: 'onm-btn small',
            onClick: () => confirmThen(t('overview.rollbackConfirm'), c.rollbackOas),
            disabled: c.isBusy('oas:rollback') || c.offline,
          }, c.isBusy('oas:rollback') ? t('overview.rollingBack') : t('overview.rollback')),
        ),
        checkText ? h('div', { className: 'onm-notice ' + (check && check.ok ? '' : 'fail'), style: { marginTop: '12px' } }, checkText) : null,
        preview
          ? h('div', { className: 'onm-notice ' + (preview.ok ? '' : 'fail'), style: { marginTop: '12px' } },
              h('div', null, preview.ok
                ? (Number(preview.behind) > 0
                    ? tf(t, 'overview.previewSummary', {
                        n: preview.behind,
                        m: preview.file_changes_total === undefined ? (preview.file_changes || []).length : preview.file_changes_total,
                        d: preview.dirty_count === undefined ? 0 : preview.dirty_count,
                      })
                    : t('overview.upToDate'))
                : (preview.message || t('overview.checkFailed'))),
              preview.ok && preview.confirm_token && Number(preview.behind) > 0
                ? h('div', { className: 'onm-hstack', style: { marginTop: '10px' } },
                    h('button', {
                      type: 'button', className: 'onm-btn primary small',
                      onClick: () => confirmThen(t('overview.applyConfirm'), c.applyOasUpdate),
                      disabled: c.isBusy('oas:apply'),
                    }, c.isBusy('oas:apply') ? t('overview.applying') : t('overview.apply')),
                  )
                : null,
              preview.ok && preview.dirty_count
                ? h('div', { className: 'onm-row-sub', style: { marginTop: '6px' } }, t('overview.dirtyNote'))
                : null,
              preview.ok && Array.isArray(preview.planned_steps) && preview.planned_steps.length
                ? h('details', { className: 'onm-details', style: { marginTop: '8px' } },
                    h('summary', null, t('overview.steps')),
                    h('div', { style: { marginTop: '6px' } },
                      preview.planned_steps.map((step, index) => h('div', { key: String(index), className: 'onm-row-sub' }, String(index + 1) + '. ' + step))),
                  )
                : null,
            )
          : null,
        result
          ? h('div', { className: 'onm-notice ' + (result.ok ? 'ok' : 'fail'), style: { marginTop: '12px' } },
              h('div', null, result.message || (result.ok ? t('overview.updateDone') : t('overview.checkFailed'))),
              result.ok ? h('div', { className: 'onm-row-sub', style: { marginTop: '6px' } }, t('overview.restartNote')) : null,
              Array.isArray(result.steps) && result.steps.length
                ? h('details', { className: 'onm-details', style: { marginTop: '8px' } },
                    h('summary', null, t('overview.steps')),
                    h('div', { style: { marginTop: '6px' } },
                      result.steps.map((step, index) => h('div', { key: String(index), className: 'onm-row-sub' },
                        (step.ok ? '✓ ' : '✗ ') + (step.step || '') + (step.detail ? ' · ' + step.detail : '')))),
                  )
                : null,
            )
          : null,
      )
    }

    function Tasks(props) {
      const { t, c } = props
      const { search, filter, visible = 24 } = props.draft
      const selected = currentDevice(c.data)
      const query = normalizeTaskSearch(search)
      const sort = taskSort(c.data)
      const featured = ['orochi', 'awaken']
      const rank = task => featured.includes(task.id) ? featured.indexOf(task.id) : featured.length
      const list = c.data.catalog.filter((task) => {
        if (filter === 'ready' && !isRunnable(task)) return false
        if (filter === 'dailyDungeons' && !DAILY_DUNGEON_IDS.has(task.id)) return false
        if (['daily', 'weekly', 'event'].includes(filter) && task.cycle !== filter) return false
        return taskMatchesSearch(task, t, query)
      }).sort((left, right) => (filter === 'dailyDungeons' ? rank(left) - rank(right) : 0) || sort(left, right))
      const updateFilter = (patch) => props.onDraft({ ...patch, visible: 24 })
      return [
        h('div', { key: 'head' },
          h('div', { className: 'onm-card-head' },
            h('h2', { className: 'onm-page-title' }, t('tasks.title')),
            canShowWorkbench(c) && props.onOpenWorkbench ? h('button', { className: 'onm-btn small', type: 'button',
              onClick: props.onOpenWorkbench }, t('home.workbench')) : null),
          h('p', { className: 'onm-page-desc' }, selected
            ? tf(t, 'tasks.operatingOn', { account: accountLabel(selected) })
            : t('tasks.pickAccount'))),
        h('div', { key: 'filters', className: 'onm-toolbar' },
          h('input', { className: 'onm-input', type: 'search', value: search,
            placeholder: t('tasks.search'), 'aria-label': t('tasks.search'),
            onChange: (e) => updateFilter({ search: e.target.value }) }),
          h('div', { className: 'onm-segmented', role: 'group', 'aria-label': t('tasks.title') },
            ['all', 'dailyDungeons', 'daily', 'weekly', 'event', 'ready'].map((id) => h('button', {
              key: id, type: 'button', className: 'onm-seg' + (filter === id ? ' active' : ''),
              'aria-pressed': filter === id, onClick: () => updateFilter({ filter: id }),
            }, t('tasks.' + id))))),
        h('div', { key: 'count', className: 'onm-count', role: 'status' },
          tf(t, 'tasks.found', { n: list.length, m: Math.min(visible, list.length) })),
        c.data.resourceErrors.catalog && !c.data.catalog.length
          ? h('div', { key: 'error', className: 'onm-notice fail' }, t('data.catalogFailed'),
              h('button', { className: 'onm-btn small', onClick: c.refresh }, t('actions.retry')))
          : h('div', { key: 'list', className: 'onm-task-list' }, list.slice(0, visible).map((task) => {
              const serial = manualTarget(c.data, task)
              const device = c.data.devices.find((item) => item.serial === serial)
              const queue = shouldQueue(c, serial)
              const reason = taskRunReason(c, task, t, serial, queue)
              const action = t(queue ? 'queue.add' : 'actions.run')
              const state = taskState(t, task)
              const label = taskDisplayName(task, t)
              const summary = [device ? accountLabel(device) : serial || t('common.notSelected')]
              if (task.count?.supported) summary.push((task.count.value ?? task.count.default) + ' ' + t('common.count'))
              for (const meta of Object.values(task.options || {})) {
                const value = meta.value === undefined ? meta.default : meta.value
                summary.push((meta.choices || []).find(([id]) => id === value)?.[1] || value)
              }
              return h('article', { key: task.id, className: 'onm-task-row' + (isRunnable(task) ? '' : ' off') },
                h('div', { className: 'onm-row-main' },
                  h('h3', { className: 'onm-task-title' }, label),
                  h('p', { className: 'onm-row-sub' }, summary.filter(Boolean).join(' · ')),
                  reason ? h('p', { className: 'onm-row-sub' }, reason) : null),
                h('div', { className: 'onm-row-actions' },
                  h(Badge, { tone: state.tone }, state.label),
                  h('button', { type: 'button', className: 'onm-btn small',
                    onClick: () => props.onOpenTask(task.id),
                    'aria-label': label + ' · ' + t('tasks.details') }, t('tasks.details')),
                  h('button', { type: 'button', className: 'onm-btn primary small', disabled: !!reason,
                    title: reason || summary.join(' · '),
                    'aria-label': label + ' · ' + action,
                    onClick: () => c.runTask(task.id, serial,
                      task.count?.supported ? (task.count.value ?? task.count.default) : undefined, taskDefaults(task), false, queue),
                  }, action)))
            }), !list.length ? h('div', { className: 'onm-empty' }, t('tasks.noMatch'),
              query ? h('button', { type: 'button', className: 'onm-btn small',
                onClick: () => updateFilter({ search: '' }) }, t('tasks.clearSearch')) : null) : null),
        visible < list.length ? h('button', { key: 'more', type: 'button', className: 'onm-btn small',
          onClick: () => props.onDraft({ visible: visible + 24 }) }, t('actions.more')) : null,
      ]
    }

    function ExecutionReport({ recap }) {
      const [details, setDetails] = useState(null)
      const [error, setError] = useState('')
      const [loading, setLoading] = useState(false)
      async function load() {
        setLoading(true)
        setError('')
        try { setDetails(await requestJSON(`${API}/run-reports/${enc(recap.id)}`)) }
        catch (error) { setError(error.message) }
        finally { setLoading(false) }
      }
      function download() {
        const url = URL.createObjectURL(new Blob([JSON.stringify(details, null, 2)], { type: 'application/json' }))
        const link = document.createElement('a')
        link.href = url
        link.download = `oas-${recap.id}.json`
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      return h('div', { className: 'onm-details' },
        h('p', { className: 'onm-row-sub' }, recap.summary),
        !details ? h('button', { type: 'button', className: 'onm-btn small', disabled: loading, onClick: load },
          loading ? '读取中…' : '查看逐轮证据') : h('div', null,
          h('button', { type: 'button', className: 'onm-btn small', onClick: download }, '导出执行记录'),
          h('pre', { className: 'onm-code' }, JSON.stringify(details, null, 2))),
        error ? h('p', { className: 'onm-notice fail', role: 'alert' }, error) : null)
    }

    function ReportHistory({ t, c, scope }) {
      const [open, setOpen] = useState(false)
      const [all, setAll] = useState(false)
      const [revision, setRevision] = useState(0)
      const [result, setResult] = useState(null)
      const device = scope ?? (all ? '' : currentDevice(c.data)?.serial || '')
      const query = new URLSearchParams({ device }).toString()
      useEffect(() => {
        if (!open) return
        let active = true
        requestJSON(`${API}/run-reports?${query}`).then(
          data => { if (active) setResult({ query, revision, items: data.items }) },
          error => { if (active) setResult({ query, revision, error: error.message }) })
        return () => { active = false }
      }, [open, query, revision])
      const current = result?.query === query && result.revision === revision ? result : null
      return h('details', { className: 'onm-result-history', onToggle: e => setOpen(e.currentTarget.open) },
        h('summary', null, '已保存的执行复盘'),
        open ? h('div', null,
          h('div', { className: 'onm-hstack' },
            scope === undefined ? h('label', { className: 'onm-hstack' },
              h('input', { type: 'checkbox', checked: all, onChange: e => setAll(e.target.checked) }), '全部设备') : null,
            h('button', { className: 'onm-btn small', type: 'button', onClick: () => setRevision(value => value + 1) }, '刷新')),
          current?.error ? h('p', { role: 'alert' }, current.error) : null,
          !current ? h('p', { role: 'status' }, '读取中…') : null,
          current?.items?.length === 0 ? h('p', { className: 'onm-row-sub' }, '暂无已保存的复盘。') : null,
          current?.items?.map(recap => h('article', { className: 'onm-execution', key: recap.id },
            h('strong', null, taskName(c.data, recap.task, t)),
            h('p', { className: 'onm-row-sub' }, [recap.device, fmtTime(recap.started_at), !recap.ended_at && '结束未确认'].filter(Boolean).join(' · ')),
            h(ExecutionReport, { recap })))) : null)
    }

    /** 一键日常跑完后按账号给出「已完成 / 已跳过 / 待核对」。 */
    function BucketSummary({ t, c, buckets }) {
      const order = ['done', 'skipped', 'review']
      const items = (buckets && buckets.buckets) || {}
      if (!order.some(key => (items[key] || []).length)) return null
      return h('div', { className: 'onm-buckets' },
        order.map(key => {
          const rows = items[key] || []
          if (!rows.length) return null
          return h('div', { key, className: 'onm-bucket ' + key },
            h('strong', null, (buckets.labels?.[key] || t('plan.' + key)) + ' · ' + rows.length),
            h('ul', null, rows.map(row => h('li', { key: row.task_id },
              taskName(c.data, row.task_id, t),
              row.note || row.message || row.planned
                ? h('span', { className: 'onm-bucket-note' }, ' · ' + (row.note || row.message || row.planned))
                : null))))
        }))
    }

    function ExecutionPanel({ t, c, onOpenTask, activeOnly = false, scope = c.data.device, filter = 'all', onAccount }) {
      const rows = executionRows(c).filter(job => !scope || job.device === scope).filter(job => {
        if (filter === 'active') return isActiveExecution(job)
        if (filter !== 'review') return true
        return !isActiveExecution(job) && ['warn', 'bad'].includes(resultTone(jobResult(job)))
      })
      const active = rows.filter(isActiveExecution)
      const latest = rows.filter((job) => !isActiveExecution(job))
      if (activeOnly && !active.length) return null
      const renderJob = (job) => {
        const device = c.data.devices.find((item) => item.serial === job.device)
        const result = job.result || {}
        const displayed = jobResult(job)
        const active = isActiveExecution(job)
        const controllable = canControlExecution(job.id)
        const steps = result.business?.steps || []
        const buckets = result.business?.result_buckets
        return h('div', { key: job.id, className: 'onm-execution' },
          h('div', { className: 'onm-row' },
            h('div', { className: 'onm-row-main' },
              h('div', { className: 'onm-row-title' }, taskName(c.data, job.task_id, t)),
              h('div', { className: 'onm-row-sub' },
                device && onAccount ? h('button', { className: 'onm-duty-link', type: 'button',
                  onClick: () => onAccount(device.serial) }, instanceLabel(device)) : device?.name || job.device,
                ' · ' + fmtTime(job.created_at)),
              result.message ? h('div', { className: 'onm-row-sub' }, result.message) : null,
              active && !controllable ? h('div', { className: 'onm-row-sub' }, t('execution.controlsUnavailable')) : null),
            h('div', { className: 'onm-row-actions' },
              // ⚠️ D05：能力缺失不是普通失败，用独立展示态 + 专用文案 + 提醒色，
              // 绝不调用 t('execution.failed')。
              h(Badge, { tone: active ? 'info' : resultTone(displayed) }, resultLabel(job, displayed, t)),
              active && controllable ? h(ExecutionPlaybackButton, { t, c, job }) : null,
              active && controllable ? h('button', {
                type: 'button', className: 'onm-btn danger small',
                disabled: c.offline || job.state === 'stopping' || c.isBusy('stop:' + job.device),
                onClick: () => c.stopDevice(job.device, job.id),
              }, job.state === 'stopping' ? t('execution.stopping') : t('actions.stopTask'))
                : !active && taskById(c.data, job.task_id) ? h('button', { type: 'button', className: 'onm-btn small',
                    onClick: () => onOpenTask(job.task_id, job.request, job.device) }, t('tasks.details')) : null)),
          buckets ? h(BucketSummary, { t, c, buckets }) : null,
          result.business?.run_report ? h(ExecutionReport, { recap: result.business.run_report }) : null,
          result.business && Object.keys(result.business).length ? h('details', { className: 'onm-details' },
            h('summary', null, t('execution.details')),
            steps.length ? steps.map((step, i) => h('div', { key: i, className: 'onm-row-sub' },
              (step.skipped ? '— ' : step.ok ? '✓ ' : '✗ ') + taskName(c.data, step.task_id, t) + ' · ' + (step.message || '')))
              : h('pre', { className: 'onm-code' }, JSON.stringify(result.business, null, 2))) : null)
      }
      return h('section', { className: 'onm-card onm-executions', 'aria-label': t('execution.title') },
        h('h2', { className: 'onm-card-title' }, t('execution.title')),
        active.map(renderJob),
        !activeOnly && latest.length ? h('details', { className: 'onm-result-history', open: true },
          h('summary', null, t('rail.recent') + ' · ' + latest.length), latest.map(renderJob)) : null,
        !activeOnly && c.data.health?.features?.report_history ? h(ReportHistory, { t, c, scope }) : null,
        !rows.length ? h(ResourceEmpty, { t, c, resource: 'executions', label: 'duty.history' }, t('execution.empty')) : null)
    }

    function AccountPlan({ c }) {
      const [minimum, setMinimum] = useState('100')
      const [jadeLimit, setJadeLimit] = useState('0')
      const [plan, setPlan] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const device = currentDevice(c.data)
      const serial = device?.serial || ''
      const enabled = canReadAccount(c.data.health?.features, serial) && device?.enabled !== false && !c.offline
      const queue = shouldQueue(c, serial)
      const intIn = (value, max) => value !== '' && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= max
      const valid = intIn(minimum, 1000000) && intIn(jadeLimit, 1000000000)
      const visible = plan?.serial === serial && plan.minimum_stamina === Number(minimum)
        && plan.maximum_jade_spend === Number(jadeLimit) ? plan : null

      async function preview() {
        setError('')
        setBusy(true)
        try {
          setPlan(await postJSON('/account-plans/preview', {
            serial, minimum_stamina: Number(minimum), maximum_jade: Number(jadeLimit),
          }))
        }
        catch (error) { setError(error.message) }
        finally { setBusy(false) }
      }
      async function execute() {
        setError('')
        setBusy(true)
        try {
          await postJSON('/account-plans/execute', {
            serial, minimum_stamina: Number(minimum), maximum_jade: Number(jadeLimit),
            role: visible.role, snapshot: visible.snapshot, binding: visible.binding,
          })
          setPlan(null)
          c.notify('计划已提交，可在执行与结果查看进度')
          await c.refresh()
        } catch (error) { setError(error.message) }
        finally { setBusy(false) }
      }
      const cost = visible?.estimated_cost
      return h('section', { className: 'onm-card' },
        h('h2', { className: 'onm-card-title' }, '按账号状态安排'),
        h('div', { className: 'onm-form onm-records-controls' },
          h(Field, { label: '至少保留体力' },
            h('input', { className: 'onm-input', type: 'number', min: 0, max: 1000000, value: minimum,
              onChange: e => { setMinimum(e.target.value); setPlan(null) } })),
          h(Field, { label: '勾玉支出上限' },
            h('input', { className: 'onm-input', type: 'number', min: 0, max: 1000000000, value: jadeLimit,
              onChange: e => { setJadeLimit(e.target.value); setPlan(null) } })),
          h('button', { className: 'onm-btn small', disabled: !enabled || !valid || busy, onClick: preview }, '预览'),
          enabled ? h('button', { className: 'onm-btn small', disabled: busy || !device.online || c.isBusy('run:' + serial),
            onClick: () => c.runTask('kekkai_inspection', serial, undefined, undefined, false, queue) },
            queue ? '排队巡检' : '巡检结界卡') : null),
        h('p', { className: 'onm-card-desc' },
          '当前可提交的任务是零消耗巡检。御魂轮数供预算参考。'),
        !enabled ? h('p', { className: 'onm-card-desc' }, '请选择已启用且支持账号读取的设备。') : null,
        error ? h('p', { role: 'alert', className: 'onm-notice fail' }, error) : null,
        visible ? h('div', null,
          h('p', { className: 'onm-card-desc' }, [
            visible.account_name || '角色待确认', '已记录体力 ' + (visible.available_stamina ?? '待确认'),
          ].join(' · ')),
          visible.rows.map(row => h('div', { key: row.task, className: 'onm-row' },
            h('div', null, h('strong', null, row.name), h('p', { className: 'onm-row-sub' }, row.reason)),
            h(Badge, { tone: row.state === 'ready' ? 'ok' : 'warn' },
              { ready: '可执行', skipped: '跳过', review: '待核对', estimate: '仅估算' }[row.state]))),
          visible.ready && cost ? h('p', { className: 'onm-row-sub' }, '本次巡检预计消耗 · 体力 ' + cost.stamina + ' · 勾玉 ' + cost.jade + ' · 门票 ' + cost.tickets) : null,
          visible.ready ? h('button', { className: 'onm-btn primary small', disabled: busy || queue, onClick: execute }, '确认执行巡检') : null) : null)
    }

    function scheduleTime(schedule, t) {
      if (!schedule.enabled) return t('common.none')
      if (schedule.managed_by === 'manual_takeover') return t('plans.takeoverHeld')
      if (schedule.managed_by === 'guardian') return schedule.guardian_next_check
        ? tf(t, 'plans.guardianNext', { time: fmtTime(schedule.guardian_next_check) }) : t('common.nextRun') + ' · —'
      return schedule.next_run_str || (schedule.next_run ? fmtTime(schedule.next_run) : t('common.none'))
    }

    function Plans({ t, c, draft, onDraft }) {
      const { text, device, preview, editId, allAccounts, creating } = draft
      const previewAvailable = Boolean(c.data.health?.features?.schedule_preview)
      const createReason = c.offline ? t('diag.healthOffline') : !previewAvailable ? t('plans.upgradeBackend') : ''
      const ruleInput = useRef(null)
      useEffect(() => {
        if (creating || editId) ruleInput.current?.focus()
      }, [creating, editId])
      const rank = item => !item.enabled ? 3 : item.status === 'running' ? 0 : item.managed_by ? 2 : 1
      const schedules = c.data.schedules.filter(item => allAccounts || !c.data.device || scheduleTarget(c.data, item) === c.data.device)
        .sort((a, b) => rank(a) - rank(b) || (a.next_run || Infinity) - (b.next_run || Infinity))
      const accountName = serial => {
        const target = c.data.devices.find(item => item.serial === serial)
        return target ? accountLabel(target) : serial || t('plans.backendDefault')
      }
      const change = (patch) => onDraft({ ...patch, preview: null })
      const submit = async (event) => {
        event.preventDefault()
        if (!text.trim() || createReason) return
        const result = await c.previewSchedule(text.trim(), device || c.data.device)
        if (result) onDraft({ preview: result, __expected: draft._revision || 0 })
      }
      const confirm = async () => {
        if (!preview || createReason) return
        const ok = await c.createSchedule(preview.text, preview.device_serial, editId)
        if (ok) onDraft({ text: '', device: '', preview: null, editId: null, creating: false, __expected: draft._revision || 0 })
      }
      return [
        h('div', { key: 'head', className: 'onm-plan-bar' },
          h('div', { className: 'onm-records-switch' },
            [true, false].map(all => h('button', { type: 'button', key: String(all), className: 'onm-btn small',
              'aria-pressed': Boolean(allAccounts) === all, onClick: () => onDraft({ allAccounts: all }) },
              t(all ? 'account.all' : 'account.current')))),
          h('span', { className: 'onm-count' }, tf(t, 'duty.matches', { count: schedules.length })),
          !creating && !editId ? h('button', { type: 'button', className: 'onm-btn primary',
            disabled: Boolean(createReason), 'aria-describedby': createReason ? 'onm-plan-unavailable' : undefined, onClick: () => onDraft({ creating: true }) }, t('plans.create')) : null),
        createReason ? h('p', { key: 'unavailable', id: 'onm-plan-unavailable', className: 'onm-row-sub' }, createReason) : null,
        creating || editId ? h('section', { key: 'form', className: 'onm-card' },
          h('h2', { className: 'onm-card-title' }, editId ? t('plans.edit') : t('plans.addTitle')),
          h('p', { className: 'onm-card-desc' }, t('plans.reviewHint')),
          h('form', { className: 'onm-form', onSubmit: submit, style: { marginTop: '12px' } },
            h(Field, { label: t('plans.rule'), grow: true }, h('input', {
              className: 'onm-input', value: text, required: true, maxLength: 1000, ref: ruleInput,
              placeholder: t('plans.placeholder'), onChange: (e) => change({ text: e.target.value }),
            })),
            h(Field, { label: t('common.device') }, h('select', {
              className: 'onm-select', value: device || c.data.device,
              onChange: (e) => change({ device: e.target.value }),
            }, !c.data.devices.length ? h('option', { value: '' }, t('common.notSelected')) : null,
              c.data.devices.map((item) => h('option', { key: item.serial, value: item.serial }, accountLabel(item))))),
            h('button', { type: 'submit', className: 'onm-btn',
              disabled: !text.trim() || c.isBusy('schedule:preview') || c.isBusy('schedule:create') || Boolean(createReason),
            }, c.isBusy('schedule:preview') ? t('common.loading') : t('plans.preview'))),
          preview ? h('div', { className: 'onm-notice', style: { marginTop: '14px' } },
            h('div', null,
              h('strong', null, preview.task_name),
              h('p', null, preview.description + ' · ' + (preview.device_serial ? accountName(preview.device_serial) : preview.device_name)),
              h('p', null, preview.count != null ? tf(t, 'plans.fixedCount', {n:preview.count}) : t('plans.defaultCount')),
              h('p', null, t('common.nextRun') + ': ' + preview.next_run_str),
              (preview.warnings || []).map((warning, i) => h('p', { key: i }, warning))),
            h('button', { type: 'button', className: 'onm-btn primary', onClick: confirm,
              disabled: Boolean(createReason) || c.isBusy('schedule:create') }, c.isBusy('schedule:create') ? t('actions.saving') : t('plans.confirm')))
            : null,
          h('button', { type: 'button', className: 'onm-btn small', style: { marginTop: '10px' },
            onClick: () => onDraft({ text: '', device: '', preview: null, editId: null, creating: false }) }, t('actions.close'))) : null,
        h('section', { key: 'list', className: 'onm-card onm-plans', 'aria-label': t('plans.existing') },
          schedules.map(schedule => {
            const serial = scheduleTarget(c.data, schedule)
            const last = schedule.last_result && { result: schedule.last_result }
            const managed = schedule.managed_by
            const busy = ['toggle', 'run', 'delete'].some(action => c.isBusy('schedule:' + action + ':' + schedule.id))
            return h('article', { key: schedule.id, className: 'onm-schedule' },
            h('div', { className: 'onm-row-main' },
              h('div', { className: 'onm-hstack' },
                h('h3', { className: 'onm-task-title' }, schedule.task_name || taskName(c.data, schedule.task_id, t)),
                h(Badge, { tone: schedule.status === 'error' ? 'bad' : schedule.enabled ? 'ok' : '' },
                  schedule.status === 'running' ? t('execution.running') : schedule.enabled ? t('plans.enabled') : t('plans.paused'))),
              h('div', { className: 'onm-row-sub' }, accountName(serial) + ' · ' +
                (schedule.count != null ? tf(t, 'plans.fixedCount', { n: schedule.count }) : t('plans.shortDefault')))),
            h('div', { className: 'onm-plan-next' },
              h('strong', null, scheduleTime(schedule, t)),
              h('span', { className: 'onm-row-sub' }, t(managed === 'guardian' ? 'plans.guardianManaged' :
                managed === 'manual_takeover' ? 'duty.takeover' : schedule.enabled ? 'plans.timed' : 'common.nextRun'))),
            h('div', { className: 'onm-row-actions' },
              h('button', { type: 'button', className: 'onm-btn small',
                disabled: c.offline || busy,
                onClick: () => c.toggleSchedule(schedule.id, !schedule.enabled) }, t(schedule.enabled ? 'plans.pause' : 'plans.resume')),
              h('button', { type: 'button', className: 'onm-btn small',
                disabled: c.offline || busy || schedule.status === 'running',
                onClick: () => c.runSchedule(schedule.id) }, c.isBusy('schedule:run:' + schedule.id) ? t('actions.running') : t('plans.runOnce')),
              c.data.health?.features?.schedule_preview ? h('button', { type: 'button', className: 'onm-btn small',
                disabled: c.offline || busy || schedule.status === 'running' || creating || !!editId, onClick: () => onDraft({ text: schedule.text || '',
                  device: scheduleTarget(c.data, schedule) || c.data.device, preview: null, editId: schedule.id, creating: false }),
              }, t('plans.edit')) : null),
            h('details', { className: 'onm-plan-rule' },
              h('summary', null, t('plans.more')),
              h('p', null, schedule.text),
              !schedule.device_serial ? h('p', null, t('plans.backendDefault')) : null,
              h('p', null, t('plans.lastResult') + ' · ' + (last
                ? [fmtTime(schedule.last_run), resultLabel(last, jobResult(last), t), last.result.message].filter(Boolean).join(' · ')
                : t('plans.noResult'))),
              h('button', { type: 'button', className: 'onm-btn danger small',
                disabled: c.offline || busy || schedule.status === 'running',
                onClick: () => { if (window.confirm(t('plans.deleteConfirm'))) c.deleteSchedule(schedule.id) },
              }, t('actions.delete'))))
          }),
          !schedules.length ? h(ResourceEmpty, { t, c, resource: 'schedules', label: 'tab.plans' }, t('plans.noPlans')) : null),
        c.data.health?.features?.account_plans ? h(AccountPlan, { key: 'account-plan', c }) : null,
      ]
    }

    function DeviceDisplayName({ t, c, device }) {
      const [draft, setDraft] = useState(null)
      const [error, setError] = useState('')
      const busy = c.isBusy('device:rename:' + device.serial)
      const name = instanceLabel(device)
      const value = draft?.trim() || ''
      const canSave = !c.offline && !busy && value && value !== name

      if (draft === null) {
        return h('div', { className: 'onm-hstack' },
          h('h2', { className: 'onm-card-title' }, name),
          h('button', { type: 'button', className: 'onm-btn small', disabled: c.offline,
            'aria-label': t('devices.rename') + ' · ' + name,
            onClick: () => { setError(''); setDraft(name) } }, t('devices.rename')))
      }
      return h('form', { className: 'onm-form', onSubmit: async event => {
        event.preventDefault()
        if (!canSave) return
        setError('')
        if (await c.renameDevice(device.serial, value, setError)) setDraft(null)
      } },
        h(Field, { label: t('devices.name'), grow: true },
          h('input', { className: 'onm-input', value: draft, required: true, maxLength: 120,
            autoFocus: true, disabled: busy, onChange: event => { setDraft(event.target.value); setError('') } })),
        h('button', { type: 'submit', className: 'onm-btn primary small', disabled: !canSave },
          t(busy ? 'actions.saving' : 'devices.renameSave')),
        h('button', { type: 'button', className: 'onm-btn small', disabled: busy,
          onClick: () => setDraft(null) }, t('devices.renameCancel')),
        error ? h('p', { className: 'onm-field-error', role: 'alert' }, error) : null)
    }

    function Devices(props) {
      const t = props.t
      const c = props.c
      const { serial, name } = props.draft
      const setSerial = (serial) => props.onDraft({ serial })
      const setName = (name) => props.onDraft({ name })
      const adding = c.isBusy('device:add')
      const submit = async (event) => {
        event.preventDefault()
        if (c.offline || !serial.trim()) return
        const ok = await c.addDevice(serial.trim(), name.trim())
        if (ok) {
          setSerial('')
          setName('')
        }
      }
      const devices = c.data.devices || []
      return [
        h('div', { key: 'head' },
          h('h2', { className: 'onm-card-title' }, t('devices.manageTitle')),
          h('p', { className: 'onm-page-desc' }, t('devices.subtitle')),
        ),
        devices.length
          ? h('section', { key: 'grid', className: 'onm-grid two' },
              devices.map((device) => {
                const run = c.data.executions?.find(job => job.device === device.serial && isActiveExecution(job))
                  || c.data.running[device.serial]
                const controlId = run?.id || run?.execution_id
                return h('article', { key: device.serial, className: 'onm-card onm-device', 'data-selected': device.serial === c.data.device },
                  h('div', { className: 'onm-card-head' },
                    c.data.health?.features?.device_rename
                      ? h(DeviceDisplayName, { t, c, device })
                      : h('h2', { className: 'onm-card-title' }, instanceLabel(device)),
                    h(Badge, { tone: !c.offline && device.online ? 'ok' : 'bad', online: c.offline ? undefined : Boolean(device.online) }, t(c.offline ? 'status.off' : device.online ? 'common.online' : 'common.offline')),
                  ),
                  h('dl', { className: 'onm-kv' },
                    h('dt', null, t('devices.observedCharacter')),
                    h('dd', null, device.observed_character || t('account.noReading'),
                      props.onAccount ? h('button', { type: 'button', className: 'onm-duty-link', onClick: () => props.onAccount(device.serial) },
                        t('devices.progress') + ' →') : null),
                    h('dt', null, t('devices.running')),
                    h('dd', null, run ? taskName(c.data, run.task_id, t) : t(c.offline || c.data.resourceErrors?.running ? 'execution.statusUnavailable' : 'common.none')),
                  ),
                  c.data.autostart?.config?.frozen_devices?.includes(device.serial)
                    ? h('p', { className: 'onm-row-sub' }, t('devices.autoFrozen')) : null,
                  c.data.guard?.accounts?.some(account => account.serial === device.serial && account.takeover)
                    ? h('p', { className: 'onm-row-sub' }, t('devices.manualMode')) : null,
                  h('div', { className: 'onm-hstack', style: { marginTop: '14px' } },
                    device.serial === c.data.device ? h(Badge, { tone: 'info' }, t('devices.current'))
                      : h('button', { type: 'button', className: 'onm-btn small', onClick: () => c.selectDevice(device.serial) }, t('actions.setCurrent')),
                    h('button', {
                      type: 'button', className: 'onm-btn small' + (device.online ? '' : ' primary'), onClick: () => c.connectDevice(device.serial),
                      disabled: c.offline || c.isBusy('connect:' + device.serial),
                    }, c.isBusy('connect:' + device.serial) ? t('common.loading')
                      : t(device.online ? 'devices.reconnect' : 'actions.connect')),
                    h('button', {
                      type: 'button', className: 'onm-btn small', onClick: () => c.warmDevice(device.serial),
                      disabled: c.offline || c.isBusy('warm:' + device.serial),
                    }, c.isBusy('warm:' + device.serial) ? t('common.loading') : t('actions.warm')),
                    canControlExecution(controlId) ? h(ExecutionPlaybackButton, {
                      t, c, job: { ...run, id: controlId, device: device.serial },
                    }) : null,
                    canControlExecution(controlId) ? h('button', {
                      type: 'button', className: 'onm-btn danger small', onClick: () => c.stopDevice(device.serial, controlId),
                      disabled: c.offline || run.state === 'stopping' || run.stopping || c.isBusy('stop:' + device.serial),
                    }, t('actions.stopTask')) : null,
                  ),
                  h('details', { className: 'onm-details' },
                    h('summary', null, t('devices.details')),
                    h('dl', { className: 'onm-kv' },
                      h('dt', null, t('devices.serial')),
                      h('dd', { className: 'onm-mono' }, device.serial),
                      h('dt', null, t('common.device')),
                      h('dd', null, device.emulator && device.emulator !== 'auto' ? device.emulator : t('devices.guess')))),
                )
              }),
            )
          : h(ResourceEmpty, { key: 'empty', t, c, resource: 'devices', label: 'tab.devices' }, t('devices.noDevices')),
        h('details', { key: 'add', className: 'onm-card onm-details', open: devices.length ? undefined : true },
          h('summary', null, t('devices.addTitle')),
          h('p', { className: 'onm-card-desc' }, t('devices.offlineHint')),
          h('form', { className: 'onm-form', onSubmit: submit },
            h(Field, { label: t('devices.serial'), grow: true },
              h('input', {
                className: 'onm-input', value: serial, required: true,
                placeholder: t('devices.serialPlaceholder'),
                onChange: (event) => setSerial(event.target.value),
              }),
            ),
            h(Field, { label: t('devices.name'), grow: true },
              h('input', {
                className: 'onm-input', value: name,
                placeholder: t('devices.namePlaceholder'),
                onChange: (event) => setName(event.target.value),
              }),
            ),
            h('button', { type: 'submit', className: 'onm-btn primary', disabled: c.offline || adding || !serial.trim() },
              adding ? t('actions.adding') : t('actions.add')),
          ),
        ),
        h('details', { key: 'manage', className: 'onm-card onm-details' },
          h('summary', null, t('devices.manage')),
          h('div', { style: { marginTop: '10px' } },
            devices.map((device) => h('div', { key: device.serial, className: 'onm-row' },
              h('div', { className: 'onm-row-main' },
                h('div', { className: 'onm-row-title' }, device.name || device.serial),
                h('div', { className: 'onm-row-sub onm-mono' }, device.serial),
              ),
              h('div', { className: 'onm-row-actions' },
                h('button', {
                  type: 'button', className: 'onm-btn small',
                  onClick: () => c.toggleDevice(device.serial, device.enabled === false),
                  disabled: c.offline || c.isBusy('device:toggle:' + device.serial),
                }, device.enabled === false ? t('actions.enable') : t('actions.disable')),
                h('button', {
                  type: 'button', className: 'onm-btn danger small',
                  onClick: () => { if (window.confirm(tf(t, 'device.deleteConfirm', { name: device.name || device.serial }))) c.deleteDevice(device.serial) },
                  disabled: c.offline || c.isBusy('device:delete:' + device.serial),
                }, t('actions.delete')),
              ),
            )),
            devices.length ? null : h('div', { className: 'onm-empty' }, t('common.empty')),
          ),
        ),
      ]
    }

    function VisionApiPanel({ t }) {
      const labels = { deepseek: 'DeepSeek', mimo: t('vision.mimo'), qwen: t('vision.qwen'), compatible: t('vision.compatible') }
      const [open, setOpen] = useState(false)
      const [data, setData] = useState(null)
      const [provider, setProvider] = useState('deepseek')
      const [period, setPeriod] = useState('today')
      const [rows, setRows] = useState([])
      const [message, setMessage] = useState('')
      const [busy, setBusy] = useState(false)
      useEffect(() => {
        if (!open) return
        let active = true
        requestJSON(API + '/vision/config').then(result => {
          if (!active) return
          setData(result)
          if (labels[result.active]) setProvider(result.active)
        }).catch(error => { if (active) setMessage(error.message) })
        return () => { active = false }
      }, [open])
      const refreshUsage = () => requestJSON(API + '/vision/usage?period=' + period).then(result => setRows(result.rows))
      useEffect(() => {
        if (!open) return
        let active = true
        setRows([])
        requestJSON(API + '/vision/usage?period=' + period).then(result => {
          if (active) setRows(result.rows)
        }).catch(error => { if (active) setMessage(error.message) })
        return () => { active = false }
      }, [open, period])
      const profile = data?.profiles[provider]
      const preset = data?.presets[provider]
      const submit = async body => {
        setBusy(true)
        setMessage('')
        try {
          setData(await postJSON('/vision/config', body))
          setMessage(t('vision.saved'))
          return true
        } catch (error) { setMessage(error.message); return false }
        finally { setBusy(false) }
      }
      const input = (label, attrs) => h('label', { key: attrs.name }, t(label), h('input', attrs))
      return h('details', { key: 'vision-api', className: 'onm-card onm-details', onToggle: e => {
        setOpen(e.currentTarget.open)
        if (!e.currentTarget.open) { setData(null); setMessage('') }
      } }, h('summary', null, t('vision.title')), !open ? null : h('div', { className: 'onm-stack' },
        message ? h('p', { role: 'status' }, message) : null,
        !data ? null : [
          h('p', { key: 'active', className: 'onm-card-desc' }, t('vision.active') + ' · ' +
            (labels[data.active] || (data.active === 'legacy' && data.legacy_has_key ? t('vision.legacy') : t('vision.off')))),
          h('div', { key: 'select', className: 'onm-hstack' },
            h('label', null, t('vision.provider'), h('select', { value: provider, disabled: busy, onChange: e => setProvider(e.target.value) },
              Object.entries(labels).map(([id, label]) => h('option', { key: id, value: id }, label)))),
            h('button', { type: 'button', className: 'onm-btn small', disabled: busy || !profile?.has_key || provider === data.active,
              onClick: () => submit({ active: provider }) }, t('vision.enable')),
            h('button', { type: 'button', className: 'onm-btn small', disabled: busy || data.active === 'off',
              onClick: () => submit({ active: 'off' }) }, t('vision.disable')),
            data.legacy_has_key && data.active !== 'legacy' ? h('button', { type: 'button', className: 'onm-btn small',
              disabled: busy, onClick: () => submit({ active: 'legacy' }) }, t('vision.useLegacy')) : null),
          h('form', { key: 'form-' + provider, className: 'onm-vision-form', onSubmit: async event => {
            event.preventDefault()
            const form = event.currentTarget
            const body = Object.fromEntries(new FormData(form))
            for (const name of ['input_rate', 'cached_rate', 'output_rate']) body[name] = body[name] === '' ? null : Number(body[name])
            if (await submit({ ...body, provider })) form.elements.api_key.value = ''
          } },
          input('vision.model', { name: 'model', required: true, defaultValue: profile?.model || preset.model, maxLength: 128 }),
          input('vision.endpoint', { name: 'base_url', type: 'url', required: !preset.base_url, readOnly: !!preset.base_url,
            defaultValue: profile?.base_url || preset.base_url, placeholder: provider === 'qwen'
              ? 'https://<workspace>.cn-beijing.maas.aliyuncs.com/compatible-mode/v1' : 'https://api.example.com/v1' }),
          input('vision.key', { name: 'api_key', type: 'password', autoComplete: 'new-password', required: !profile?.has_key,
            placeholder: profile?.has_key ? t('vision.keepKey') : '', maxLength: 1024 }),
          provider === 'compatible' ? h('label', null, t('vision.tokenField'),
            h('select', { name: 'token_field', defaultValue: profile?.token_field || 'max_tokens' },
              ['max_tokens', 'max_completion_tokens'].map(value => h('option', { key: value, value }, value)))) : null,
          h('label', null, t('vision.currency'), h('select', { name: 'currency', defaultValue: profile?.currency || (provider === 'mimo' ? 'CNY' : 'USD') },
            ['USD', 'CNY'].map(value => h('option', { key: value, value }, value)))),
          ...[['input_rate', 'vision.inRate'], ['cached_rate', 'vision.cacheRate'], ['output_rate', 'vision.outRate']]
            .map(([name, label]) => input(label, { name, type: 'number', min: 0, max: 1000000, step: 'any', defaultValue: profile?.[name] ?? '' })),
          h('div', null, h('button', { type: 'submit', className: 'onm-btn primary small', disabled: busy }, t('vision.save')))),
        ],
        h('p', { className: 'onm-card-desc' }, t('vision.note')),
        h('div', { className: 'onm-hstack' },
          h('label', null, t('vision.usage'), h('select', { value: period, onChange: e => setPeriod(e.target.value) },
            h('option', { value: 'today' }, t('vision.today')), h('option', { value: 'all' }, t('vision.all')))),
          h('button', { type: 'button', className: 'onm-btn small',
            onClick: () => refreshUsage().catch(error => setMessage(error.message)) }, t('diag.recheck'))),
        !rows.length ? h('p', { className: 'onm-card-desc' }, t('vision.empty')) :
          h('div', { className: 'onm-vision-table' }, h('table', null,
            h('thead', null, h('tr', null, ['model', 'calls', 'input', 'cached', 'output', 'total', 'cost', 'unpriced']
              .map(key => h('th', { key, scope: 'col' }, t('vision.' + key))))),
            h('tbody', null, rows.map(row => h('tr', { key: [row.provider, row.model, row.currency].join(':') },
              h('td', null, (labels[row.provider] || row.provider) + ' · ' + row.model),
              ...[row.calls, row.input_tokens, row.cached_tokens, row.output_tokens, row.total_tokens,
                row.estimated_cost == null ? null : row.currency + ' ' + row.estimated_cost.toFixed(6), row.unpriced]
                .map((v, i) => h('td', { key: i }, v ?? '—')))))))))
    }

    function Diagnostics(props) {
      const t = props.t
      const c = props.c
      const [group, setGroup] = useState('summary')
      const [expanded, setExpanded] = useState('')
      const [showService, setShowService] = useState(false)
      const health = c.data.health || {}
      const scheduler = c.data.scheduler || {}
      const oas = c.data.oas || {}
      const backend = c.data.backend || {}
      const baseline = c.data.baseline || {}
      const baselines = baseline.baselines || []
      const canBaseline = baseline.canBaseline === true
      const runtime = c.data.oasRuntime || {}
      const runtimeExists = runtime.exists === true
      const runtimeMirror = runtime.mirrorUrl || ''
      const runtimeCheck = c.oasRuntimeCheck
      const runtimeResult = c.oasRuntimeResult
      const portable = c.data.backendRuntime || {}
      const portableInstalled = portable.installed === true
      const portableRunning = portable.running === true
      const portableCanInstall = portable.canInstall === true
      const portableInstalling = portable.installing === true
      const portableError = portable.installError || ''
      const productMode = !backend.root
      const modulesState = c.data.modules || {}
      const modules = modulesState.modules || []
      const autostart = (c.data.autostart && c.data.autostart.config) || {}
      const kind = health.instance?.kind || (portableRunning ? 'portable' : null)
      const maintenanceBusy = c.pendingKeys.some(key => /^(backend|module:|baseline:|oas-runtime:|oas:apply|oas:rollback)/.test(key)) || portableInstalling || modules.some(item => item.installing)
      const sections = [
        c.offline ? h('div', { key: 'offline', className: 'onm-notice fail' }, t('diag.healthOffline') + ' · ' + (c.error || t('status.off'))) : null,
        c.maintenanceResult ? h('section', { key: 'maintenance-result', className: 'onm-card' },
          h('h2', { className: 'onm-card-title' }, t('diag.result')),
          h('div', { className: 'onm-notice ' + (c.maintenanceResult.ok && !c.maintenanceResult.warnings?.length ? 'ok' : 'fail') }, c.maintenanceResult.message),
          (c.maintenanceResult.warnings || []).map((warning,i) => h('p', {key:i, className:'onm-row-sub'}, warning))) : null,
        h('section', { key: 'actions', className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('diag.actions')),
              h('p', { className: 'onm-card-desc' }, t('diag.advancedHint')),
            ),
          ),
          h('div', { className: 'onm-hstack' },
            h('button', {
              type: 'button', className: 'onm-btn small', onClick: c.tickNow,
              disabled: c.offline || c.isBusy('tick'),
            }, c.isBusy('tick') ? t('common.loading') : t('actions.tick')),
            h('button', {
              type: 'button', className: 'onm-btn small', onClick: c.warmAll,
              disabled: c.offline || c.isBusy('warm:all'),
            }, c.isBusy('warm:all') ? t('common.loading') : t('actions.warmAll')),
            h('button', {
              type: 'button', className: 'onm-btn small', onClick: c.exportDiagnose,
              disabled: c.offline || c.isBusy('export'),
            }, c.isBusy('export') ? t('actions.exporting') : t('actions.export')),
          ),
          c.exportResult
            ? h('div', { className: 'onm-notice ok', style: { marginTop: '12px' } },
                t('diag.exported') + ' · ' + t('diag.exportPath') + '：' + (c.exportResult.path || ''))
            : null,
        ),
        h(OasCard, { key: 'source-update', t, c }),
        h('section', { key: 'oas-runtime', className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('diag.oasRuntime')),
              h('p', { className: 'onm-card-desc' }, t('diag.oasRuntimeDesc')),
            ),
            h(Badge, { tone: runtimeExists ? 'ok' : '' }, runtimeExists ? t('diag.available') : t('diag.notDetected')),
          ),
          h('dl', { className: 'onm-kv' },
            h('dt', null, t('diag.oasMirror')),
            h('dd', { className: 'onm-mono' }, runtimeMirror || '—'),
            h('dt', null, t('diag.oasLocal')),
            h('dd', { className: 'onm-mono' }, runtime.oasRoot || '—'),
            runtimeExists
              ? h('dt', null, t('common.commit'))
              : null,
            runtimeExists
              ? h('dd', { className: 'onm-mono' }, runtime.head
                  ? ((runtime.head.short || '') + ' · ' + (runtime.head.branch || '') + ' · ' + (runtime.head.subject || ''))
                  : '—')
              : null,
            runtimeExists
              ? h('dt', null, t('diag.baselineDirtyLabel'))
              : null,
            runtimeExists
              ? h('dd', null, tf(t, 'diag.baselineDirty', { n: runtime.dirty_count || 0 }))
              : null,
          ),
          !runtimeMirror
            ? h('div', { className: 'onm-notice fail', style: { marginTop: '12px' } },
                t('diag.oasNoMirror') + ' · ' + t('diag.oasMirrorHint') + '：' + ((c.data.backend && c.data.backend.configPath) || '~/.dsh/onmyoji-oas.json'))
            : null,
          !runtimeExists && runtime.canInstall
            ? h('div', { className: 'onm-hstack', style: { marginTop: '12px' } },
                h('button', {
                  type: 'button', className: 'onm-btn primary small', onClick: c.installOasRuntime,
                  disabled: c.isBusy('oas-runtime:install'),
                }, c.isBusy('oas-runtime:install') ? t('diag.oasInstalling') : t('diag.oasInstall')),
                h('span', { className: 'onm-row-sub' }, tf(t, 'diag.oasInstallHint', { path: runtime.oasRoot || '' })),
              )
            : null,
          runtimeExists
            ? h('div', { className: 'onm-hstack', style: { marginTop: '12px' } },
                h('button', {
                  type: 'button', className: 'onm-btn small', onClick: c.checkOasRuntime,
                  disabled: !runtime.canUpdate || c.isBusy('oas-runtime:check'),
                }, c.isBusy('oas-runtime:check') ? t('actions.checking') : t('actions.checkUpdate')),
                h('button', {
                  type: 'button', className: 'onm-btn small', onClick: c.updateOasRuntime,
                  disabled: !runtime.canUpdate || c.isBusy('oas-runtime:update') || runtime.tracked_dirty > 0,
                }, c.isBusy('oas-runtime:update') ? t('diag.oasUpdating') : t('diag.oasUpdateNow')),
              )
            : null,
          runtimeExists && runtime.tracked_dirty > 0
            ? h('div', { className: 'onm-notice', style: { marginTop: '10px' } }, t('diag.oasTrackedDirty'))
            : null,
          runtimeCheck
            ? h('div', { className: 'onm-notice ' + (runtimeCheck.ok ? '' : 'fail'), style: { marginTop: '10px' } },
                runtimeCheck.ok
                  ? (Number(runtimeCheck.behind) > 0
                      ? tf(t, 'diag.oasBehind', { n: runtimeCheck.behind })
                      : t('diag.oasUpToDate'))
                    + (Number(runtimeCheck.ahead) > 0 ? ' · ' + tf(t, 'diag.oasAhead', { n: runtimeCheck.ahead }) : '')
                  : (runtimeCheck.message || t('overview.checkFailed')))
            : null,
          runtimeResult
            ? h('div', { className: 'onm-notice ' + (runtimeResult.ok && !runtimeResult.warnings?.length ? 'ok' : 'fail'), style: { marginTop: '10px' } },
                runtimeResult.message || (runtimeResult.ok ? t('diag.oasUpdated') : t('toast.failed')))
            : null,
          h('div', { className: 'onm-row-sub', style: { marginTop: '8px' } }, t('diag.oasUpdateHint')),
        ),
        h('section', { key: 'backend-runtime', className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('diag.backendRuntime')),
              h('p', { className: 'onm-card-desc' }, t('diag.backendRuntimeDesc')),
            ),
            h(Badge, {
              tone: portableRunning ? 'ok' : portableError ? 'bad' : (portableInstalled || portableInstalling) ? 'warn' : '',
            }, portableRunning
              ? t('diag.backendRunning')
              : portableInstalling
                ? t('diag.backendInstallingShort')
                : portableInstalled
                  ? t('diag.backendStopped')
                  : t('diag.backendNotInstalled')),
          ),
          h('dl', { className: 'onm-kv' },
            h('dt', null, t('diag.coreVersion')),
            h('dd', { className: 'onm-mono' }, portable.coreVersion || '—'),
            h('dt', null, t('diag.oasVersion')),
            h('dd', { className: 'onm-mono' },
              (portable.oasVersion || '—') + (portable.oasUpstreamVersion ? ' · ' + t('diag.oasUpstream') + ' ' + String(portable.oasUpstreamVersion).slice(0, 8) : '')),
            h('dt', null, t('diag.backendOas')),
            h('dd', null, portable.oasInstalled ? t('diag.backendOasReady') : t('diag.backendOasMissing')),
            !productMode ? h('dt', null, t('diag.backendPlatform')) : null,
            !productMode ? h('dd', { className: 'onm-mono' }, portable.platform || '—') : null,
            !productMode ? h('dt', null, t('diag.backendDir')) : null,
            !productMode ? h('dd', { className: 'onm-mono' }, portable.backendDir || '—') : null,
            !productMode ? h('dt', null, t('diag.backendBundle')) : null,
            !productMode ? h('dd', { className: 'onm-mono' }, portable.consoleBundleUrl || '—') : null,
          ),
          productMode
            ? h('div', { className: 'onm-row-sub', style: { marginTop: '8px' } }, t('diag.coreUpdateHint'))
            : null,
          c.coreCheck
            ? h('div', { className: 'onm-notice ' + (c.coreCheck.compatible === false ? 'fail' : (c.coreCheck.updateAvailable ? 'ok' : '')), style: { marginTop: '10px' }, role: 'status' },
                c.coreCheck.compatible === false
                  ? c.coreCheck.message
                  : (c.coreCheck.updateAvailable
                      ? tf(t, 'diag.coreUpdateAvailable', { version: c.coreCheck.latest })
                      : t('diag.coreUpToDate')))
            : null,
          productMode && portable.installed && !c.coreCheck
            ? h('div', { className: 'onm-row-sub', style: { marginTop: '8px' } }, t('diag.coreCheckHint'))
            : null,
          !portable.consoleBundleUrl
            ? h('div', { className: 'onm-notice fail', style: { marginTop: '12px' } }, t('diag.backendNoBundle'))
            : null,
          portableError
            ? h('div', { className: 'onm-notice fail', style: { marginTop: '12px' } }, portableError)
            : null,
          h('div', { className: 'onm-hstack', style: { marginTop: '12px' } },
            h('button', {
              type: 'button', className: 'onm-btn small', onClick: c.checkCoreUpdate,
              disabled: c.isBusy('backend-runtime:check') || portableInstalling,
            }, c.isBusy('backend-runtime:check') ? t('diag.coreChecking') : t('diag.checkCore')),
            (!portableInstalled && (portableCanInstall || portableInstalling || c.isBusy('backend-runtime:install')))
              ? h('button', {
                  type: 'button', className: 'onm-btn primary small',
                  onClick: () => {
                    if (typeof window === 'undefined' || window.confirm(tf(t, 'diag.backendConfirmInstall', { dir: portable.backendDir || '' }))) {
                      c.installBackendRuntime()
                    }
                  },
                  disabled: c.isBusy('backend-runtime:install') || portableInstalling,
                }, (c.isBusy('backend-runtime:install') || portableInstalling) ? t('diag.backendInstalling') : t('diag.backendInstall'))
              : null,
            (portableInstalled && c.coreCheck?.updateAvailable && c.coreCheck?.compatible !== false && !portableInstalling)
              ? h('button', {
                  type: 'button', className: 'onm-btn primary small', onClick: c.installBackendRuntime,
                  disabled: c.isBusy('backend-runtime:install') || portableInstalling || c.isBusy('backend-runtime:check'),
                }, tf(t, 'diag.coreUpdate', { version: c.coreCheck.latest }))
              : null,
            (portableInstalled && !portableRunning && c.offline)
              ? h('button', {
                  type: 'button', className: 'onm-btn primary small', onClick: c.startBackendRuntime,
                  disabled: maintenanceBusy,
                }, c.isBusy('backend-runtime:start') ? t('diag.backendStarting') : t('diag.backendStart'))
              : null,
            portableRunning
              ? h('button', {
                  type: 'button', className: 'onm-btn small', onClick: c.restartBackendRuntime,
                  disabled: maintenanceBusy,
                }, c.isBusy('backend-runtime:restart') ? t('diag.moduleRestarting') : t('diag.moduleRestart'))
              : null,
            portableRunning
              ? h('button', {
                  type: 'button', className: 'onm-btn danger small',
                  onClick: () => {
                    if (typeof window === 'undefined' || window.confirm(t('diag.backendConfirmStop'))) c.stopBackendRuntime()
                  },
                  disabled: maintenanceBusy,
                }, c.isBusy('backend-runtime:stop') ? t('diag.backendStopping') : t('diag.backendStop'))
              : null,
          ),
          portable.log
            ? h('details', { className: 'onm-details', style: { marginTop: '10px' } },
                h('summary', null, t('diag.backendLog')),
                h('pre', { className: 'onm-code' }, portable.log),
              )
            : null,
          h('div', { className: 'onm-row-sub', style: { marginTop: '8px' } }, t('diag.backendUpdateHint')),
        ),
        h('section', { key: 'modules', className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('diag.modules')),
              h('p', { className: 'onm-card-desc' }, t('diag.modulesDesc')),
            ),
          ),
          modules.length === 0
            ? h('div', { className: 'onm-hint' }, t('diag.moduleUnsupported'))
            : modules.map((def) => {
              const installing = def.installing === true
              return h('div', { key: def.id, className: 'onm-module' },
                h('div', { className: 'onm-module-head' },
                  h('div', null,
                    h('h3', null, def.name),
                    h('p', { className: 'onm-card-desc' }, def.id === 'local-llm' ? t('diag.moduleDescription') : def.description),
                  ),
                  h(Badge, {
                    tone: def.installed ? 'ok' : def.error ? 'bad' : installing ? 'warn' : '',
                  }, def.installed
                    ? t('diag.moduleInstalled')
                    : installing
                      ? t('diag.moduleInstalling')
                      : t('diag.moduleNotInstalled')),
                ),
                h('div', { className: 'onm-hstack', style: { marginTop: '8px' } },
                  h('span', { className: 'onm-row-sub' }, `${t('diag.moduleSize')} ${fmtBytes(def.size)}`),
                  h('span', { className: 'onm-row-sub' }, `${t('diag.moduleRequiresCore')} ${def.requiresCore}`),
                  !def.supported ? h('span', { className: 'onm-row-sub' }, t('diag.moduleUnsupported')) : null,
                ),
                def.installed ? h('p', {className:'onm-row-sub'},
                  portableRunning && (health.instance?.modules || []).includes(def.id + '@' + def.version)
                    ? t('diag.moduleMounted') : t('diag.modulePending')) : null,
                def.installed && portableRunning ? h('p', {className:'onm-row-sub'}, t('diag.moduleStopFirst')) : null,
                (!def.installed && def.supported && !def.coreReady && !def.installing)
                  ? h('p', { className: 'onm-row-sub' }, def.coreVersion
                      ? tf(t, 'diag.moduleCoreVersion', { current: def.coreVersion, required: def.requiresCore })
                      : t('diag.moduleCoreMissing'))
                  : null,
                def.error
                  ? h('div', { className: 'onm-notice fail', style: { marginTop: '8px' } }, def.error)
                  : null,
                h('div', { className: 'onm-hstack', style: { marginTop: '8px' } },
                  (!def.installed && def.canInstall)
                    ? h('button', {
                        type: 'button', className: 'onm-btn primary small',
                        onClick: () => {
                          if (typeof window === 'undefined' || window.confirm(tf(t, 'diag.moduleInstallConfirm', { name: def.name, size: fmtBytes(def.size) }))) {
                            c.installModule(def.id)
                          }
                        },
                        disabled: maintenanceBusy || !portableInstalled,
                      }, (c.isBusy('module:install') || installing) ? t('diag.moduleInstalling') : t('diag.moduleInstall'))
                    : null,
                  def.installed
                    ? h('button', {
                        type: 'button', className: 'onm-btn danger small',
                        onClick: () => {
                          if (typeof window === 'undefined' || window.confirm(tf(t, 'diag.moduleRemoveConfirm', { name: def.name }))) {
                            c.removeModule(def.id)
                          }
                        },
                        disabled: maintenanceBusy || portableRunning,
                      }, c.isBusy('module:remove') ? t('diag.moduleInstalling') : t('diag.moduleRemove'))
                    : null,
                  (portableInstalled || portableRunning)
                    ? h('button', {
                        type: 'button', className: 'onm-btn ghost small',
                        onClick: c.restartBackendRuntime,
                        disabled: maintenanceBusy || (!c.offline && !portableRunning),
                      }, (c.isBusy('backend-runtime:restart') || c.isBusy('backend-runtime:start'))
                        ? t('diag.moduleRestarting')
                        : t('diag.moduleRestart'))
                    : null,
                ),
                (def.installed && def.model)
                  ? h('div', { className: 'onm-row-sub', style: { marginTop: '6px' } }, tf(t, 'diag.moduleModelHint', { path: def.model.path }))
                  : null,
              )
            }),
          h('div', { className: 'onm-row-sub', style: { marginTop: '8px' } }, t('diag.moduleRestartHint')),
        ),
        h('section', { key: 'baseline', className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('diag.baseline')),
              h('p', { className: 'onm-card-desc' }, t('diag.baselineDesc')),
            ),
            h(Badge, { tone: canBaseline ? 'ok' : '' }, canBaseline ? t('diag.available') : t('diag.notDetected')),
          ),
          canBaseline
            ? h('dl', { className: 'onm-kv' },
                h('dt', null, t('diag.baselineHead')),
                h('dd', { className: 'onm-mono' }, baseline.head
                  ? ((baseline.head.short || '') + ' · ' + (baseline.head.branch || '') + ' · ' + (baseline.head.subject || ''))
                  : '—'),
                h('dt', null, t('diag.baselineDirtyLabel')),
                h('dd', null, tf(t, 'diag.baselineDirty', { n: baseline.dirty_count || 0 })),
                h('dt', null, t('diag.baselineDir')),
                h('dd', { className: 'onm-mono' }, baseline.baselineDir || '—'),
              )
            : h('div', { className: 'onm-notice fail' }, baseline.message || t('diag.baselineUnavailable')),
          canBaseline
            ? h('div', { className: 'onm-hstack', style: { marginTop: '12px' } },
                h('button', {
                  type: 'button', className: 'onm-btn small', onClick: c.createBaseline,
                  disabled: c.isBusy('baseline:create'),
                }, c.isBusy('baseline:create') ? t('diag.baselineCreating') : t('diag.baselineCreate')),
              )
            : null,
          baselines.length
            ? h('div', { className: 'onm-stack', style: { marginTop: '10px' } },
                baselines.map((item) => h('div', { key: item.name, className: 'onm-row' },
                  h('div', { className: 'onm-row-main' },
                    h('div', { className: 'onm-row-title' }, item.name),
                    h('div', { className: 'onm-row-sub' },
                      (item.commit || '—') + ' · ' + fmtTime(item.created_at) + ' · ' + fmtBytes(item.bundle_size)
                        + (item.untracked_count ? ' · ' + tf(t, 'diag.baselineUntracked', { n: item.untracked_count }) : ''),
                    ),
                  ),
                  h('div', { className: 'onm-row-actions' },
                    h('button', {
                      type: 'button', className: 'onm-btn small',
                      onClick: () => {
                        if (typeof window === 'undefined' || window.confirm(t('diag.baselineConfirmRestore'))) c.restoreBaseline(item.name)
                      },
                      disabled: c.isBusy('baseline:restore:' + item.name),
                    }, c.isBusy('baseline:restore:' + item.name) ? t('diag.baselineRestoring') : t('diag.baselineRestore')),
                  ),
                )),
              )
            : h('div', { className: 'onm-empty' }, t('diag.baselineEmpty')),
          h('div', { className: 'onm-row-sub', style: { marginTop: '8px' } }, t('diag.baselineNote')),
        ),
        h('section', { key: 'paths', className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('h2', { className: 'onm-card-title' }, t('diag.pathsTitle')),
              h('p', { className: 'onm-card-desc' }, autostart.enabled ? t('diag.autostartOn') : t('diag.autostartOff')),
            ),
          ),
          h('dl', { className: 'onm-kv' },
            h('dt', null, t('diag.consoleUrl')),
            h('dd', { className: 'onm-mono' }, backend.url || '—'),
            h('dt', null, t('diag.configPath')),
            h('dd', { className: 'onm-mono' }, backend.configPath || '—'),
            h('dt', null, t('diag.evidence')),
            h('dd', { className: 'onm-mono' }, 'data/evidence.db'),
            h('dt', null, t('diag.screenshots')),
            h('dd', { className: 'onm-mono' }, 'data/device_capture/'),
            h('dt', null, t('diag.exportDir')),
            h('dd', { className: 'onm-mono' }, 'data/diagnose/'),
          ),
        ),

      ]
      const byKey = Object.fromEntries(sections.filter(Boolean).map(section => [section.key, section]))
      const service = c.offline ? byKey['backend-runtime']
        : h('details', { key: 'service', className: 'onm-card onm-details',
          onToggle: event => setShowService(event.currentTarget.open) },
          h('summary', null, t('diag.serviceActions')), showService ? byKey['backend-runtime'] : null)
      const healthy = !c.offline && health.ok === true
      const partial = Object.keys(c.data.resourceErrors || {}).length > 0
      const status = h('section', { key: 'connection', className: 'onm-card onm-diagnostic-status', role: 'status' },
        h(Badge, { tone: healthy ? 'ok' : 'bad', online: healthy }, t(healthy ? 'common.online' : 'diag.healthOffline')),
        h('span', null, t(kind === 'source' ? 'diag.sourceInstance' : kind === 'portable' ? 'diag.portableInstance' : 'diag.unknownInstance')),
        h('span', null, t('diag.scheduler') + ' · ' + (!healthy || c.data.resourceErrors?.scheduler || scheduler.running == null
          ? '—' : t(scheduler.running ? 'diag.running' : 'diag.stopped'))),
        h('span', null, t('diag.devicesReady') + ' · ' + (!healthy || c.data.resourceErrors?.scheduler ? '—' :
          (scheduler.device_ready ?? '—') + ' / ' + (scheduler.device_total ?? '—'))))
      const help = h('section', { key: 'help', className: 'onm-card' },
        h('h3', { className: 'onm-card-title' }, t(!healthy ? 'diag.healthOffline' : partial ? 'diag.readError' : 'diag.healthy')),
        h('p', { className: 'onm-card-desc' }, t(healthy ? 'diag.troubleshootHint' : 'diag.recover')),
        h('div', { className: 'onm-hstack', style: { marginTop: '12px' } },
          h('button', { type: 'button', className: 'onm-btn small primary', onClick: c.refresh,
            disabled: c.isBusy('refresh') }, t(c.isBusy('refresh') ? 'common.loading' : 'diag.recheck')),
          h('button', { type: 'button', className: 'onm-btn small', onClick: c.exportDiagnose,
            disabled: c.offline || c.isBusy('export') }, t(c.isBusy('export') ? 'actions.exporting' : 'diag.exportSupport'))),
        c.exportResult ? h('p', { className: 'onm-row-sub', role: 'status' }, c.exportResult.message || t('diag.exported'),
          c.exportResult.path ? ' · ' + c.exportResult.path : null) : null,
        !productMode && Number(oas.dirty_count || runtime.dirty_count) > 0
          ? h('p', { className: 'onm-row-sub', style: { marginTop: '14px' } }, t('diag.localChangesHint')) : null)
      if (productMode) {
        return [
          status,
          byKey.offline, byKey['maintenance-result'],
          maintenanceBusy ? h('p', { key: 'maintenance-progress', className: 'onm-notice', role: 'status' }, t('diag.maintenanceBusy')) : null,
          portableError ? h('div', { key: 'install-error', className: 'onm-notice fail', role: 'status' }, portableError) : null,
          c.offline ? service : null, help, !c.offline ? service : null, !c.offline ? h(VisionApiPanel, { key: "vision-api", t }) : null,
        ]
      }
      const groups = { summary: 'diag.summary', oas: 'diag.maintainOas', environment: 'diag.environment', advanced: 'diag.advanced' }
      const items = {
        oas: [['source-update', 'diag.maintainOas'], ['baseline', 'diag.baseline'], ['oas-runtime', 'diag.mirrorTitle']],
        environment: [['modules', 'diag.modules']],
        advanced: [['actions', 'diag.actions'], ['paths', 'diag.pathsTitle']],
      }
      // Mount a maintenance panel only after an explicit choice. This also avoids
      // host details styles exposing every closed card at once.
      const disclosure = ([key, title]) => h('section', { key, className: 'onm-diagnostic-section' },
        h('button', { type: 'button', className: 'onm-disclosure',
          'aria-expanded': expanded === key, 'aria-controls': 'onm-diagnostic-' + key,
          onClick: () => setExpanded(expanded === key ? '' : key) },
          h('span', null, t(title)), h('span', { 'aria-hidden': true }, expanded === key ? '−' : '+')),
        expanded === key ? h('div', { id: 'onm-diagnostic-' + key },
          key === 'oas-runtime' ? h('p', { className: 'onm-row-sub' }, t('diag.mirrorHint')) : null,
          byKey[key]) : null)
      return [
        status,
        byKey.offline, byKey['maintenance-result'],
        c.offline ? service : null,
        maintenanceBusy ? h('p', { key: 'maintenance-progress', className: 'onm-notice', role: 'status' }, t('diag.maintenanceBusy')) : null,
        portableError ? h('div', { key: 'install-error', className: 'onm-notice fail', role: 'status' }, portableError) : null,
        h('nav', { key: 'navigation', className: 'onm-diagnostic-nav', 'aria-label': t('diag.title') },
          Object.entries(groups).map(([key, title]) => h('button', { key, type: 'button',
            className: 'onm-btn small' + (group === key ? ' primary' : ''), 'aria-pressed': group === key,
            onClick: () => { setGroup(key); setExpanded('') } }, t(title)))),
        group === 'summary' ? help : null,
        group === 'summary' && !c.offline ? h(VisionApiPanel, { key: 'vision-api', t }) : null,
        !c.offline ? service : null,
        group === 'advanced' ? h('p', { key: 'advanced-hint', className: 'onm-notice' }, t('diag.advancedHint')) : null,
        ...(items[group] || []).map(disclosure),
      ]
    }

    function Rail(props) {
      const [expanded, setExpanded] = useState(false)
      const t = props.t
      const c = props.c
      const device = currentDevice(c.data)
      const valid = !!(device && c.shot.serial === device.serial && c.shot.data)
      const recent = (c.data.recent || [])
        .slice()
        .sort((left, right) => Number(right.ts || right.started_at || 0) - Number(left.ts || left.started_at || 0))
        .slice(0, 7)
      return h('section', { className: 'onm-observe' },
        h('button', { type: 'button', className: 'onm-disclosure', 'aria-expanded': expanded,
          'aria-controls': 'onm-observation-content', onClick: () => setExpanded(!expanded) },
          t('observe.title'), h('span', { 'aria-hidden': true }, expanded ? '−' : '+')),
        expanded ? h('div', { className: 'onm-rail', id: 'onm-observation-content' },
        h('section', { className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('span', { className: 'onm-eyebrow' }, t('rail.live')),
              h('h2', { className: 'onm-card-title' }, t('rail.screen')),
            ),
            h('span', { className: 'onm-chip ' + (device && device.online ? 'ok' : 'warn') }, h(Dot, null), device ? (device.online ? t('common.online') : t('common.offline')) : t('common.notSelected')),
          ),
          h('div', { className: 'onm-shot' },
            valid
              ? h('img', { src: c.shot.data, alt: t('rail.screen') })
              : h('div', { className: 'onm-shot-empty' },
                  c.shot.error && c.shot.serial === (device && device.serial)
                    ? c.shot.error
                    : device ? t('rail.noShot') : t('rail.needDevice')),
          ),
          h('div', { className: 'onm-hstack', style: { marginTop: '10px', justifyContent: 'space-between' } },
            h('span', { className: 'onm-row-sub onm-mono' },
              valid && c.shot.at ? tf(t, 'rail.captured', { time: fmtTime(c.shot.at, true) }) : '—'),
            h('button', {
              type: 'button', className: 'onm-btn small',
              onClick: () => c.refreshScreenshot(device ? device.serial : ''),
              disabled: !device,
            }, t('rail.refresh')),
          ),
        ),
        h('section', { className: 'onm-card' },
          h('div', { className: 'onm-card-head' },
            h('div', null,
              h('span', { className: 'onm-eyebrow' }, t('rail.live')),
              h('h2', { className: 'onm-card-title' }, t('rail.recent')),
            ),
          ),
          recent.length
            ? h('div', { className: 'onm-recent' },
                recent.map((record, index) => h('div', { key: String(record.ts || index), className: 'onm-recent-item' },
                  h('div', { className: 'onm-recent-time' }, fmtTime(record.ts || record.started_at)),
                  h('div', { className: 'onm-recent-title' }, record.task_id ? taskName(c.data, record.task_id, t) : (record.intent || t('rail.recent'))),
                  h('p', { className: 'onm-recent-body' }, String(record.message || record.result || '').slice(0, 140) || '—'),
                )),
              )
            : h('div', { className: 'onm-empty' }, t('rail.noRecent')),
        ),
      ) : null)
    }

    function TaskDetail(props) {
      const t = props.t
      const c = props.c
      const task = props.task
      const label = taskDisplayName(task, t)
      const note = task.id === 'orochi' ? t('tasks.orochiDescription')
        : task.id === 'soul_dungeon' ? t('tasks.legacySoulsDescription') : task.note
      const closeRef = useRef(null)
      const [device, setDevice] = useState(props.draft?.device ?? task.device?.assigned ?? '')
      const [initialTarget] = useState(() => manualTarget(c.data, task))
      const [runDevice, setRunDevice] = useState(props.runDevice || '')
      const [count, setCount] = useState(props.draft?.count !== undefined ? String(props.draft.count) : task.count?.supported ? String(task.count.value ?? task.count.default) : '')
      const [options, setOptions] = useState(() => {
        if (props.draft?.options) return props.draft.options
        const initial = {}
        for (const [key, meta] of Object.entries(task.options || {})) {
          initial[key] = meta.value === undefined ? meta.default : meta.value
        }
        return initial
      })
      const [saving, setSaving] = useState(false)
      const [submitting, setSubmitting] = useState(false)
      const [actionError, setActionError] = useState('')
      const [reportAccount, setReportAccount] = useState(false)
      const alive = useRef(true)

      useEffect(() => {
        alive.current = true
        const previous = document.activeElement
        const background = closeRef.current?.closest('.onm-root')?.querySelector('.onm-shell')
        const wasInert = background?.inert
        if (background) background.inert = true
        closeRef.current?.focus()
        const onKey = (event) => {
          if (event.key === 'Escape') { event.preventDefault(); props.onClose() }
          if (event.key === 'Tab') {
            const dialog = closeRef.current?.closest('[role="dialog"]')
            const items = [...(dialog?.querySelectorAll('button:enabled, input:enabled, select:enabled, summary, a[href], [tabindex="0"]') || [])]
              .filter((item) => item.getClientRects().length)
            const first = items[0], last = items[items.length - 1]
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
          }
        }
        window.addEventListener('keydown', onKey)
        return () => {
          alive.current = false
          window.removeEventListener('keydown', onKey)
          if (background) background.inert = wasInert
          if (previous?.isConnected) previous.focus()
          else document.querySelector('.onm-duty-nav [aria-current="page"]')?.focus()
        }
      }, [props.onClose])

      const target = runDevice || initialTarget
      const selected = (c.data.devices || []).find((item) => item.serial === target) || null
      const state = taskState(t, task)

      const validCount = !task.count?.supported || (Number.isInteger(Number(count))
        && Number(count) >= 1 && Number(count) <= Number(task.count.max))
      const queue = shouldQueue(c, target)
      const reason = taskRunReason(c, task, t, target, queue) || (!validCount ? tf(t, 'task.invalidCount', { max: task.count.max }) : '')
      const canRun = !reason && !submitting && !saving && !c.isBusy('save:' + task.id)

      const deviceOptions = [h('option', { key: 'follow', value: '' }, t('common.followDevice'))].concat(
        (c.data.devices || []).map((item) => h('option', {
          key: item.serial, value: item.serial,
        }, (item.name || item.serial) + (item.online ? '' : ' · ' + t('common.offline')))),
      )

      const showError = message => {
        if (alive.current) setActionError(message)
        else c.notify(message, 'fail')
      }
      const runNow = async () => {
        if (!canRun || !target) return
        setActionError('')
        // The legacy endpoint waits for the whole run. Its result is displayed in history.
        const waitsForSubmission = queue || c.data.health?.features?.executions
        if (waitsForSubmission) setSubmitting(true)
        else props.onClose()
        const ok = await c.runTask(task.id, target, count === '' ? undefined : Number(count), options,
          reportAccount && canReadAccount(c.data.health?.features, target) && ['orochi', 'soul_dungeon'].includes(task.id),
          queue, waitsForSubmission ? showError : undefined)
        if (waitsForSubmission && alive.current) {
          setSubmitting(false)
          if (ok) props.onClose()
        }
      }

      const saveNow = async () => {
        if (!validCount || saving || submitting || c.offline) return
        setActionError('')
        setSaving(true)
        const ok = await c.saveTaskDefaults(task.id, device, count === '' ? undefined : Number(count), options, showError)
        if (alive.current) {
          setSaving(false)
          if (ok) { props.onSaved(); props.onClose() }
        }
      }

      const toggleNow = () => c.toggleTask(task.id, task.enabled === false)

      return h('div', {
        className: 'onm-overlay',
        onMouseDown: (event) => { if (event.target === event.currentTarget) props.onClose() },
      },
        h('div', {
          className: 'onm-modal', role: 'dialog', 'aria-modal': 'true',
          'aria-label': label,
          onMouseDown: (event) => event.stopPropagation(),
        },
          h('div', { className: 'onm-modal-head' },
            h('div', null,
              h('span', { className: 'onm-eyebrow' }, cycleLabel(t, task.cycle)),
              h('h2', { className: 'onm-modal-title' }, label),
            ),
            h('button', { type: 'button', className: 'onm-icon-btn', ref: closeRef,
              onClick: props.onClose, 'aria-label': t('actions.close') }, '×')),
          h('div', { className: 'onm-modal-body', role: 'region', 'aria-label': t('settings.options'), tabIndex: 0 },
          h('fieldset', { className: 'onm-modal-fields', disabled: submitting || saving, onChange: () => setActionError('') },
          note ? h('p', { className: 'onm-page-desc' }, note) : null,
          h('div', { className: 'onm-hstack', style: { marginTop: '10px' } },
            h(Badge, { tone: state.tone }, state.label),
            h(Badge, { tone: 'info' }, kindLabel(t, task.task_kind)),
            task.energy_cost ? h(Badge, { tone: 'warn' }, t('task.energy') + ' ' + task.energy_cost) : null,
          ),
          h('div', { className: 'onm-form', style: { marginTop: '16px', flexDirection: 'column', alignItems: 'stretch' } },
            h(Field, { label: t('account.execute') },
              h('select', { className: 'onm-select', value: runDevice, onChange: event => setRunDevice(event.target.value) },
                !selected || selected.enabled === false ? h('option', { value: runDevice, disabled: true },
                  t(target ? 'duty.missingTarget' : 'task.chooseAccount')) : null,
                !runDevice && selected && selected.enabled !== false ? h('option', { value: '' }, accountLabel(selected)) : null,
                c.data.devices.filter(item => item.enabled !== false && (runDevice || item.serial !== initialTarget)).map(item => h('option', { key: item.serial, value: item.serial },
                  accountLabel(item) + (item.online ? '' : ' · ' + t('common.offline'))))),
            ),
            task.count && task.count.supported
              ? h(Field, { label: t('task.count') + ' · 1–' + task.count.max },
                  h('div', { className: 'onm-count-row' },
                    // 左侧：自由输入，保留上下步进
                    h('input', {
                      className: 'onm-input onm-count-input', type: 'number', min: 1, max: task.count.max,
                      value: count, 'aria-invalid': !validCount, 'aria-describedby': !validCount ? 'onm-count-error' : undefined,
                      onChange: (event) => { setCount(event.target.value); props.onDraft({ count: event.target.value }) },
                    }),
                    !validCount ? h('span', { id: 'onm-count-error', className: 'onm-field-error' },
                      tf(t, 'task.invalidCount', { max: task.count.max })) : null,
                    // 右侧：快捷次数，超过上限的档位不出现
                    h('div', { className: 'onm-count-quick' },
                      [10, 30, 50, 100, 200, 500].filter(n => n <= Number(task.count.max)).map(n =>
                        h('button', {
                          key: n, type: 'button',
                          className: 'onm-count-chip' + (String(count) === String(n) ? ' on' : ''),
                          'aria-pressed': String(count) === String(n),
                          onClick: () => { setCount(String(n)); props.onDraft({ count: String(n) }) },
                        }, String(n))),
                    ),
                  ),
                )
              : null,
            (() => {
              // 选项按 tier 分级：core 直接展示；more / advanced 收进折叠区，
              // 避免几十个下拉把弹窗撑爆。缺省 tier 视为 more。
              const entries = Object.entries(task.options || {})
              const pick = (t) => entries.filter(([, meta]) => (meta.tier || 'more') === t)
              const field = ([key, meta]) => h(Field, { key, label: meta.label || key },
                h('select', {
                  className: 'onm-select', value: options[key] === undefined ? '' : options[key],
                  onChange: (event) => { const next = { ...options, [key]: event.target.value }; setOptions(next); props.onDraft({ options: next }) },
                }, (meta.choices || []).map(([value, label]) => h('option', { key: value, value }, label))),
              )
              const core = pick('core'), more = pick('more'), advanced = pick('advanced')
              const section = (titleKey, list) => list.length ? h('details', {
                className: 'onm-details', style: { marginTop: '10px' },
              },
                h('summary', null, t(titleKey) + ' · ' + list.length + ' ' + t('task.options.count')),
                h('div', { className: 'onm-form', style: { flexDirection: 'column', alignItems: 'stretch', marginTop: '8px' } },
                  list.map(field)),
              ) : null
              // 没标 core 的任务（多为单一开关类）也直接展示 more 项，避免一进来全空
              const direct = core.length ? core : more
              const folded = core.length ? more : []
              return [direct.map(field), section('task.options.more', folded), section('task.options.advanced', advanced)]
            })(),
            c.data.health?.features?.run_reports && canReadAccount(c.data.health.features, target)
              && ['orochi', 'soul_dungeon'].includes(task.id)
              ? h('label', { className: 'onm-hstack' },
                  h('input', { type: 'checkbox', checked: reportAccount, onChange: event => setReportAccount(event.target.checked) }),
                  '记录任务前后的体力和御魂数量') : null,
          ),
          h('details', { className: 'onm-details', style: { marginTop: '14px' } },
            h('summary', null, t('task.advanced')),
            h('button', { type: 'button', className: 'onm-btn small', onClick: toggleNow,
              disabled: c.offline || c.isBusy('toggle:' + task.id) }, t(task.enabled === false ? 'actions.enable' : 'actions.disable')),
            h(Field, { label: t('task.device') },
              h('select', { className: 'onm-select', value: device, onChange: event => { setDevice(event.target.value); props.onDraft({ device: event.target.value }) } }, deviceOptions)),
            h('dl', { className: 'onm-kv', style: { marginTop: '8px' } },
              h('dt', null, t('task.taskId')),
              h('dd', { className: 'onm-mono' }, task.id),
              h('dt', null, t('task.source')),
              h('dd', { className: 'onm-mono' }, task.source || '—'),
              h('dt', null, t('task.entry')),
              h('dd', null, task.entry_state || '—'),
            ),
          ))),
          h('div', { className: 'onm-task-footer' },
            actionError ? h('p', { className: 'onm-field-error', role: 'alert' }, actionError) : null,
            h('p', { id: 'onm-run-context', className: 'onm-row-sub', role: 'status' },
              [selected && accountLabel(selected), validCount && task.count?.supported && '× ' + count,
                submitting ? t('task.submitting') : reason || (dutyTakeover(c, target) ? t(queue ? 'duty.manualWait' : 'duty.manualRun') :
                  queue && c.data.queue?.paused.includes(target) ? t('duty.pausedWait') : '')].filter(Boolean).join(' · ')),
            h('div', { className: 'onm-hstack' },
              h('button', { type: 'button', className: 'onm-btn small', onClick: saveNow,
                disabled: c.offline || !validCount || submitting || saving || task.entry_state !== 'ready' || c.isBusy('save:' + task.id),
              }, t(saving ? 'actions.saving' : 'actions.save')),
              h('button', { type: 'button', className: 'onm-btn primary', onClick: runNow, disabled: !canRun,
                'aria-describedby': 'onm-run-context' }, t(submitting ? 'task.submitting' : queue ? 'queue.add' : 'actions.run')))),
        ),
      )
    }

    const CSS = `
.onm-root{
  color-scheme:light dark;
  --onm-color-bg-base:light-dark(#fafafa,#191919);
  --onm-color-bg-layer-1:light-dark(#fff,#222);
  --onm-color-bg-layer-2:light-dark(#f3f3f4,#303030);
  --onm-color-bg-overlay:light-dark(#fff,#262626);
  --onm-color-border-l1:light-dark(#e6e6e7,#383838);
  --onm-color-border-l2:light-dark(#cccdd0,#515151);
  --onm-color-brand-primary:light-dark(#365dbd,#97b7ff);
  --onm-color-label-primary:light-dark(#202124,#ececec);
  --onm-color-label-secondary:light-dark(#57595e,#c1c1c5);
  --onm-color-label-tertiary:light-dark(#666970,#aaaab0);
  --onm-color-label-warn:light-dark(#955309,#efb965);
  --onm-color-state-error-primary:light-dark(#b33442,#ff959c);
  --onm-color-state-idle-primary:light-dark(#85878d,#909096);
  --onm-color-state-success-primary:light-dark(#097653,#74deb5);
  --onm-color-state-warn-primary:var(--onm-color-label-warn);
  --onm-on-accent:light-dark(#fff,#122445);
  --onm-side:light-dark(#f4f4f5,#151515);
  --onm-side-hover:light-dark(#ebebed,#252525);
  --onm-side-active:light-dark(#e2e2e5,#333);
  accent-color:var(--onm-color-brand-primary);
}

.onm-root[data-theme=light]{color-scheme:only light}
.onm-root[data-theme=dark]{color-scheme:only dark}
.onm-root :is(button,input,select,textarea,dialog){color-scheme:inherit}
.onm-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;overflow:auto;background:var(--onm-color-bg-base);color:var(--onm-color-label-primary);font-size:13px;line-height:1.55}
.onm-root *{box-sizing:border-box}
.onm-root :is(button,a,input,select,summary):focus-visible{outline:2px solid var(--onm-color-brand-primary);outline-offset:3px}
.onm-inline-action{align-self:flex-start;padding:0;border:0;background:transparent;color:var(--onm-color-brand-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer}
.onm-root .onm-records>.onm-guard{margin:0}
.onm-workbench-panel{min-width:0}
.onm-workbench-panel .onm-workbench{margin-bottom:0}
.onm-root details.onm-guard-more[open]{flex-basis:100%;text-align:right}
.onm-root .onm-guard-more .onm-btn{margin:6px 0 0 6px}
.onm-task-list{border:1px solid var(--onm-color-border-l1);border-radius:12px;background:var(--onm-color-bg-layer-1)}
.onm-task-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 18px;border-top:1px solid var(--onm-color-border-l1)}
.onm-task-row:first-child{border-top:0}.onm-task-row.off .onm-row-main{opacity:.65}
.onm-executions{margin:0 0 18px}.onm-execution+.onm-execution{border-top:1px solid var(--onm-color-border-l1)}
.onm-result-history{margin-top:8px}.onm-result-history>summary,.onm-observe>summary{cursor:pointer;color:var(--onm-color-label-secondary);padding:6px 0}
.onm-observe{width:100%;border:1px solid var(--duty-line);border-radius:12px;overflow:hidden}.onm-observe .onm-rail{position:static;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));margin-top:10px}
.onm-main{width:100%}@media(max-width:600px){.onm-task-row{align-items:flex-start;flex-direction:column;gap:8px}.onm-task-row .onm-row-actions{width:100%;justify-content:flex-start}.onm-page{padding:18px 16px 32px}}
.onm-page{width:100%;max-width:1240px;margin:0 auto;padding:26px 30px 56px}
.onm-head{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-bottom:18px}
.onm-brand{display:flex;gap:14px;align-items:center;min-width:0}
.onm-brand-mark{width:44px;height:44px;border-radius:12px;background:var(--onm-color-brand-primary);color:var(--onm-color-bg-base);display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:600;font-family:ui-serif,Georgia,serif;flex:none}
.onm-title{font-size:22px;line-height:1.2;margin:2px 0 2px;font-weight:650;letter-spacing:-0.01em}
.onm-subtitle{margin:0;color:var(--onm-color-label-secondary);font-size:12px}
.onm-eyebrow{display:block;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--onm-color-label-secondary);font-weight:600}
.onm-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.onm-account-select{display:flex;align-items:center;gap:8px;color:var(--onm-color-label-secondary);max-width:100%;min-width:0}
.onm-account-select span{flex:none}
.onm-account-select select{max-width:min(240px,65vw)}
.onm-reads{margin:0 0 14px}.onm-reads-head{align-items:center;display:flex;gap:8px;margin:0 0 8px}
.onm-reads-sub{color:var(--onm-color-label-tertiary);font-size:12px;margin-right:auto}
.onm-reads-list{display:grid;gap:4px}
.onm-reads-row{display:grid;gap:8px;grid-template-columns:78px 110px 120px 1fr 64px 2fr;font-size:12px;color:var(--onm-color-label-secondary)}
.onm-reads-state.good{color:var(--onm-color-brand-primary)}.onm-reads-state.bad{color:var(--onm-color-label-warn)}
.onm-reads-msg,.onm-reads-role{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.onm-reads-id{font-family:ui-monospace,monospace;color:var(--onm-color-label-tertiary)}
.onm-guard{margin:18px 0 0}.onm-guard-list{display:grid;gap:8px}
.onm-guard-row{align-items:center;display:flex;flex-wrap:wrap;gap:8px 14px;justify-content:space-between;padding-top:10px}
.onm-guard-config{flex-basis:100%;padding-top:8px;min-width:0;border-top:1px solid var(--duty-line);font-size:12px}
.onm-guard-config summary{cursor:pointer;color:var(--duty-accent);font-weight:600}
.onm-guard-config .onm-guard-items{padding:10px;margin-top:8px;background:var(--duty-soft);border-radius:8px}
.onm-guard-item label{display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.onm-guard-item input{margin:0;appearance:none;width:30px;height:17px;border-radius:12px;padding:3px;background:var(--onm-color-state-idle-primary);cursor:pointer}
.onm-guard-item input:checked{background:var(--duty-accent)}
.onm-guard-item input:disabled{opacity:.55;cursor:wait}
.onm-guard-item input::before{content:"";display:block;width:11px;height:11px;border-radius:50%;background:white;transition:transform .16s ease}
.onm-guard-item input:checked::before{transform:translateX(13px)}
.onm-guard-actions .onm-details{padding:6px}
.onm-guard-actions .onm-btn:first-child{color:var(--duty-accent);background:var(--duty-tint)}
.onm-guard-items{flex-basis:100%;padding-top:6px}
.onm-guard-item{align-items:baseline;display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px}
.onm-guard-item span{color:var(--onm-color-label-secondary);font-size:12px}
.onm-guard-main{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;min-width:0;flex:1 1 250px;overflow-wrap:anywhere}
.onm-guard-next{flex-basis:100%}
.onm-guard-state{color:var(--onm-color-label-secondary);font-size:12px}
.onm-guard-state.good{color:var(--onm-color-brand-primary)}.onm-guard-state.warn{color:var(--onm-color-label-warn)}
.onm-guard-msg,.onm-guard-next{color:var(--onm-color-label-tertiary);font-size:12px;overflow-wrap:anywhere}
.onm-guard-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.onm-accounts{margin:0 0 18px}.onm-accounts h2{margin:0 0 9px}
.onm-workbench{display:grid;grid-template-columns:minmax(0,298px) minmax(0,1fr);gap:14px;align-items:start;margin:0 0 18px}
.onm-workbench>.onm-accounts{margin:0}
.onm-handover{display:grid;gap:6px;position:sticky;top:0}
.onm-handover-search{width:100%;margin-top:4px}
.onm-handover-list{list-style:none;margin:0;padding:0 4px 0 0;display:grid;gap:5px;max-height:min(58vh,520px);overflow:auto;scrollbar-gutter:stable}
.onm-handover-item{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--onm-color-border-l1);border-radius:9px;background:var(--onm-color-bg-base);padding:7px 10px;font-size:12px;color:var(--onm-color-label-primary);cursor:grab;transition:border-color .15s ease,background .15s ease}
.onm-handover-item:hover{border-color:var(--onm-color-border-l2);background:var(--onm-color-bg-layer-2)}
.onm-handover-item:active{cursor:grabbing}
.onm-handover-item.off{opacity:.55;cursor:default}
.onm-handover-item>strong{font-weight:550;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.onm-workbench.handing .onm-handover-item{opacity:.7}
.onm-handover-meta{color:var(--onm-color-label-secondary);font-size:10.5px;white-space:nowrap;flex:none}
.onm-handover-note{font-size:10.5px;line-height:1.5;margin:2px 0 0}
.onm-plan-list{max-height:340px;overflow:auto}
.onm-buckets{display:grid;gap:8px;margin:8px 0 4px}
.onm-bucket{border:1px solid var(--onm-color-border-l1);border-radius:10px;padding:8px 11px;font-size:11.5px;background:var(--onm-color-bg-base)}
.onm-bucket>strong{display:block;font-size:11.5px;font-weight:600}
.onm-bucket ul{margin:4px 0 0;padding-left:16px;color:var(--onm-color-label-secondary)}
.onm-bucket li{margin-top:2px}
.onm-bucket.done{border-color:color-mix(in srgb,var(--onm-color-state-success-primary) 40%,var(--onm-color-border-l1))}
.onm-bucket.done>strong{color:var(--onm-color-state-success-primary)}
.onm-bucket.review{border-color:color-mix(in srgb,var(--onm-color-state-warn-primary) 40%,var(--onm-color-border-l1))}
.onm-bucket.review>strong{color:var(--onm-color-state-warn-primary)}
.onm-bucket-note{color:var(--onm-color-label-secondary)}
.onm-account-grid.handing .onm-account-card.drop-ready{border-style:dashed;border-color:var(--onm-color-border-l2)}
.onm-account-card.drop-hover{border-color:var(--onm-color-brand-primary);border-style:solid;background:color-mix(in srgb,var(--onm-color-brand-primary) 10%,var(--onm-color-bg-base));box-shadow:0 0 0 2px color-mix(in srgb,var(--onm-color-brand-primary) 24%,transparent)}
.onm-account-card.drop-blocked{opacity:.6;cursor:not-allowed}
.onm-account-drop{font-size:11.5px;font-weight:600;color:var(--onm-color-brand-primary)}
.onm-account-drop.muted{font-weight:500;color:var(--onm-color-label-secondary)}
.onm-account-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
.onm-account-card{background:var(--onm-color-bg-base);border:1px solid var(--onm-color-border-l1);border-radius:12px;color:var(--onm-color-label-secondary);cursor:pointer;display:grid;gap:4px;min-width:0;padding:13px;text-align:left}
.onm-account-card:hover,.onm-account-card.selected{border-color:var(--onm-color-label-primary)}
.onm-account-card-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;color:var(--onm-color-label-primary)}
.onm-account-selected{font-size:11px;flex:none}
.onm-queue{margin-bottom:16px}.onm-queue-list{margin:0;padding:0 0 0 24px}.onm-queue-list li{display:list-item;border-top:1px solid var(--onm-color-border-l1);padding:10px 0}.onm-queue-list li .onm-row-actions{margin-top:6px}
.onm-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--onm-color-border-l1);border-radius:999px;background:var(--onm-color-bg-layer-1);font-size:11.5px;color:var(--onm-color-label-secondary);white-space:nowrap}
.onm-dot{width:7px;height:7px;border-radius:50%;background:var(--onm-color-state-idle-primary);flex:none}
.onm-chip.ok .onm-dot{background:var(--onm-color-state-success-primary)}
.onm-chip.bad .onm-dot{background:var(--onm-color-state-error-primary)}
.onm-chip.warn .onm-dot{background:var(--onm-color-state-warn-primary)}
.onm-select,.onm-input{font:inherit;font-size:12.5px;color:var(--onm-color-label-primary);background:var(--onm-color-bg-layer-1);border:1px solid var(--onm-color-border-l1);border-radius:8px;padding:7px 10px;outline:none;min-width:0}
.onm-select:focus-visible,.onm-input:focus-visible,.onm-btn:focus-visible,.onm-tab:focus-visible,.onm-icon-btn:focus-visible,.onm-task:focus-visible,.onm-handover-item:focus-visible{outline:2px solid var(--onm-color-brand-primary);outline-offset:1px}
.onm-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:12.5px;font-weight:500;padding:7px 14px;border-radius:8px;border:1px solid var(--onm-color-border-l1);background:var(--onm-color-bg-layer-1);color:var(--onm-color-label-primary);cursor:pointer;text-decoration:none;white-space:nowrap;transition:background .15s ease,border-color .15s ease,opacity .15s ease}
.onm-btn:hover:not(:disabled){background:var(--onm-color-bg-layer-2);border-color:var(--onm-color-border-l2)}
.onm-btn.primary{background:var(--onm-color-brand-primary);border-color:var(--onm-color-brand-primary);color:var(--onm-on-accent)}
.onm-btn.primary:hover:not(:disabled){background:var(--onm-color-brand-primary);opacity:.9}
.onm-btn.danger{color:var(--onm-color-state-error-primary);border-color:var(--onm-color-state-error-primary)}
.onm-btn.ghost{background:transparent}
.onm-btn.small{font-size:11.5px;padding:5px 10px}
.onm-btn:disabled{opacity:.45;cursor:not-allowed}
.onm-tabs{display:flex;gap:2px;min-height:43px;overflow-y:hidden;border-bottom:1px solid var(--onm-color-border-l1);margin-bottom:20px;overflow-x:auto}
.onm-tab{appearance:none;background:none;border:0;border-bottom:2px solid transparent;color:var(--onm-color-label-secondary);font:inherit;font-size:13px;padding:9px 14px;margin-bottom:-1px;cursor:pointer;white-space:nowrap}
.onm-tab:hover{color:var(--onm-color-label-primary)}
.onm-tab.active{color:var(--onm-color-label-primary);border-bottom-color:var(--onm-color-brand-primary);font-weight:600}
.onm-layout{display:flex;flex-direction:column;gap:20px;align-items:start}
.onm-main{width:100%;display:flex;flex-direction:column;gap:16px;min-width:0}
.onm-rail{display:flex;flex-direction:column;gap:14px;min-width:0;position:sticky;top:0}
@media (max-width:1060px){.onm-layout{grid-template-columns:minmax(0,1fr)}.onm-rail{position:static}}
.onm-card{background:var(--onm-color-bg-layer-1);border:1px solid var(--onm-color-border-l1);border-radius:12px;padding:16px 18px;min-width:0}
.onm-plan-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.onm-plan-bar>.onm-btn{margin-left:auto}
.onm-duty .onm-plans{padding:0}
.onm-schedule{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) auto;gap:8px 18px;align-items:center;padding:15px 18px;overflow-wrap:anywhere}
.onm-schedule+.onm-schedule{border-top:1px solid var(--duty-line)}
.onm-plan-next{display:grid}
.onm-plan-rule{grid-column:1/-1;color:var(--onm-color-label-secondary);font-size:12px}
.onm-plan-rule summary{cursor:pointer;width:fit-content}
.onm-plan-rule[open]{background:var(--duty-soft);border-radius:8px;padding:10px}
.onm-plan-rule p{margin:6px 0}
.onm-duty .onm-device[data-selected=true]{border-color:var(--duty-accent);box-shadow:inset 3px 0 var(--duty-accent)}
.onm-device .onm-duty-link{margin-left:10px}
.onm-device .onm-details{border-top:1px solid var(--duty-line);margin-top:14px;padding:10px 0 0}
.onm-device .onm-details[open] summary{margin-bottom:10px}
.onm-duty .onm-diagnostic-status{gap:12px 20px}
.onm-duty .onm-toolbar select{max-width:min(100%,300px)}
.onm-execution .onm-row{padding-block:12px}
.onm-execution .onm-row-title{font-size:14px}
.onm-execution .onm-row-sub{margin-top:4px}
.onm-execution .onm-row-actions{flex:0 1 auto}
.onm-device .onm-kv{font-size:12.5px}
.onm-page>.onm-notice{margin-bottom:12px}
.onm-duty .onm-vision-form label{min-width:0}
.onm-duty .onm-vision-form :is(input,select){border:1px solid var(--duty-line);border-radius:7px;padding:8px;background:var(--duty-soft);color:inherit}
@container onm-page (max-width:740px){
  .onm-schedule{grid-template-columns:minmax(0,1fr) minmax(0,.85fr);padding:12px;gap:10px}
  .onm-schedule .onm-row-actions{grid-column:1/-1;justify-content:flex-start}
  .onm-execution .onm-row{align-items:flex-start;flex-direction:column;gap:8px}
  .onm-execution .onm-row-actions{justify-content:flex-start}
}
.onm-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}
.onm-card-title{font-size:14px;font-weight:600;margin:0}
.onm-card-desc{margin:2px 0 0;color:var(--onm-color-label-secondary);font-size:11.5px}
.onm-hero{position:relative;overflow:hidden;background:var(--onm-color-bg-layer-1);border:1px solid var(--onm-color-border-l1);border-radius:16px;padding:22px 24px}
.onm-hero::after{content:'';position:absolute;inset:-40% -20% auto auto;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,var(--onm-color-bg-layer-2),transparent 68%);pointer-events:none}
.onm-hero h2{position:relative;font-size:20px;margin:6px 0 8px;font-weight:650}
.onm-hero p{position:relative;margin:0;max-width:640px;color:var(--onm-color-label-secondary);font-size:12.5px}
.onm-hero-actions{position:relative;display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.onm-hint{position:relative;display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px;font-size:11.5px;color:var(--onm-color-label-secondary)}
.onm-hint code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;padding:2px 7px;border-radius:6px;border:1px solid var(--onm-color-border-l1);background:var(--onm-color-bg-layer-2);color:var(--onm-color-label-primary)}
.onm-grid{display:grid;gap:12px}
.onm-grid.metrics{grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr))}
.onm-grid.two{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.onm-grid.tasks{grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.onm-records{width:100%;display:grid;grid-template-columns:minmax(0,1fr);gap:12px;container-type:inline-size}
.onm-records-head .onm-records-switch{flex-basis:100%;width:fit-content;margin-right:auto;background:none;padding:0;gap:5px}
.onm-snapshot{grid-column:1/-1;margin:0;padding:8px 10px;background:var(--duty-soft);color:var(--onm-color-label-warn);border-radius:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.onm-record-run{margin-top:10px;font-size:12px}
.onm-record.pending .onm-record-status{color:var(--onm-color-state-warn-primary);background:color-mix(in srgb,currentColor 9%,transparent)}
.onm-records-progress label{cursor:pointer}
.onm-records-progress input{margin:0}
.onm-records-controls .onm-btn{align-self:end}
.onm-records-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(200px,30%);align-items:center;gap:12px 20px;padding:18px 20px}
.onm-records-head>.onm-records-title{grid-column:1/-1}
.onm-records-head h2{font-size:18px}
.onm-records-title,.onm-records-controls,.onm-records-preview{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.onm-records-controls{justify-content:flex-start;align-items:end}
.onm-records-controls label{display:grid;gap:4px;font-size:11.5px;color:var(--onm-color-label-secondary);min-width:0}
.onm-records-controls select{max-width:100%}
.onm-records-switch{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:14px;background:var(--onm-color-bg-layer-2)}
.onm-records-switch button{border-radius:999px;border-color:transparent;background:transparent}
.onm-records-switch button[aria-pressed="true"]{background:var(--onm-color-bg-layer-1);border-color:var(--onm-color-border-l1);font-weight:600}
.onm-records-progress{display:grid;gap:7px;font-size:12px}
.onm-records-progress span{color:var(--onm-color-label-secondary)}
.onm-records-progress progress{width:100%;height:10px;accent-color:var(--onm-color-brand-primary)}
.onm-records-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,180px),1fr));gap:10px}
.onm-records-grid[data-cycle="weekly"]{grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}
.onm-record{min-width:0;padding:12px 14px;border:1px solid var(--onm-color-border-l1);border-radius:11px;background:var(--onm-color-bg-layer-1)}
.onm-record.done{background:color-mix(in srgb,var(--onm-color-state-success-primary) 6%,var(--onm-color-bg-layer-1))}
.onm-record h3{font-size:13px;font-weight:600;margin:0 0 8px;overflow-wrap:anywhere}
.onm-record-detail{display:flex;gap:6px 9px;align-items:center;flex-wrap:wrap;color:var(--onm-color-label-secondary);font-size:11px}
.onm-record-status{border-radius:6px;background:var(--onm-color-bg-layer-2);padding:2px 6px;font-weight:500}
.onm-record.done .onm-record-status{color:var(--onm-color-state-success-primary)}

.onm-records input[type="file"]{margin-top:12px;max-width:100%;font:inherit;font-size:12px}
@container (max-width:680px){.onm-records-head{grid-template-columns:minmax(0,1fr);padding:14px}.onm-records-controls label{max-width:100%}}
.onm-metric span{display:block;color:var(--onm-color-label-secondary);font-size:11px;letter-spacing:.04em}
.onm-metric strong{display:block;font-size:19px;line-height:1.3;margin-top:4px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.onm-metric em{display:block;font-style:normal;color:var(--onm-color-label-secondary);font-size:11px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.onm-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid var(--onm-color-border-l1)}
.onm-row:first-child{border-top:0;padding-top:2px}
.onm-row-main{min-width:0}
.onm-row-title{font-weight:550;font-size:12.5px}
.onm-row-sub{color:var(--onm-color-label-secondary);font-size:11px;margin-top:1px;overflow-wrap:anywhere}
.onm-row-actions{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:none}
.onm-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;border:1px solid var(--onm-color-border-l1);font-size:10.5px;color:var(--onm-color-label-secondary);background:var(--onm-color-bg-layer-2);white-space:nowrap}
.onm-badge.ok{color:var(--onm-color-state-success-primary)}
.onm-badge.warn{color:var(--onm-color-state-warn-primary)}
.onm-badge.bad{color:var(--onm-color-state-error-primary)}
.onm-badge.info{color:var(--onm-color-brand-primary)}
.onm-task{display:flex;flex-direction:column;gap:8px;text-align:left;background:var(--onm-color-bg-layer-1);border:1px solid var(--onm-color-border-l1);border-radius:12px;padding:14px 15px;color:inherit;font:inherit;cursor:pointer}
.onm-task:hover{border-color:var(--onm-color-border-l2);background:var(--onm-color-bg-layer-2)}
.onm-task.off{opacity:.62}
.onm-task-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.onm-task-title{font-size:13.5px;font-weight:600;margin:2px 0 0}
.onm-task-note{color:var(--onm-color-label-secondary);font-size:11.5px;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.4em}
.onm-task-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--onm-color-label-secondary);font-size:11px}
.onm-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}
.onm-notice{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;border:1px solid var(--onm-color-border-l1);background:var(--onm-color-bg-layer-2);border-radius:10px;padding:11px 13px;font-size:12px;color:var(--onm-color-label-secondary)}
.onm-notice.fail{border-color:var(--onm-color-state-error-primary);color:var(--onm-color-state-error-primary)}
.onm-notice.ok{border-color:var(--onm-color-state-success-primary)}
.onm-shot{aspect-ratio:16/10;border-radius:10px;border:1px solid var(--onm-color-border-l1);background:var(--onm-color-bg-layer-2);display:flex;align-items:center;justify-content:center;overflow:hidden}
.onm-shot img{width:100%;height:100%;object-fit:contain;display:block}
.onm-shot-empty{color:var(--onm-color-label-secondary);font-size:11.5px;text-align:center;padding:18px;line-height:1.6}
.onm-recent{display:flex;flex-direction:column;gap:0}
.onm-recent-item{padding:9px 0;border-top:1px solid var(--onm-color-border-l1)}
.onm-recent-item:first-child{border-top:0;padding-top:2px}
.onm-recent-time{color:var(--onm-color-label-secondary);font-size:10px}
.onm-recent-title{font-size:12px;font-weight:550;margin-top:1px}
.onm-recent-body{color:var(--onm-color-label-secondary);font-size:11px;margin:2px 0 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.onm-vision-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.onm-vision-form label{display:grid;gap:5px}.onm-vision-form input,.onm-vision-form select{width:100%;min-width:0;box-sizing:border-box}
.onm-vision-table{overflow-x:auto}.onm-vision-table table{border-collapse:collapse;width:100%;white-space:nowrap;font-size:12px}
.onm-vision-table th,.onm-vision-table td{text-align:left;padding:8px;border-bottom:1px solid var(--onm-color-border-l1)}
@media(max-width:600px){.onm-vision-form{grid-template-columns:1fr}}
.onm-diagnostic-status{display:flex;gap:12px;flex-wrap:wrap;align-items:center;color:var(--onm-color-label-secondary);font-size:12px}
.onm-diagnostic-nav{display:flex;gap:8px;flex-wrap:wrap}
.onm-diagnostic-section{border:1px solid var(--onm-color-border-l1);border-radius:12px;overflow:hidden}
.onm-disclosure{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:16px 18px;border:0;background:var(--onm-color-bg-layer-1);color:var(--onm-color-label-primary);font:inherit;text-align:left;cursor:pointer}
.onm-disclosure:focus-visible{outline:2px solid var(--onm-color-brand-primary);outline-offset:-3px}
.onm-diagnostic-section>div{padding:0 16px 16px}.onm-diagnostic-section .onm-card{border:0;padding:12px 0 0}
.onm-form{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}
.onm-maintenance>summary{cursor:pointer;font-weight:600;padding:16px;border:1px solid var(--onm-color-border-l1);border-radius:12px}.onm-maintenance[open]>summary{margin-bottom:10px}.onm-modal .onm-field{flex:none}
.onm-field{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1 1 160px}
.onm-field.grow{flex:1 1 240px}
.onm-field > span{font-size:10.5px;color:var(--onm-color-label-secondary);letter-spacing:.03em}
.onm-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.onm-toolbar .onm-input{flex:1 1 240px}
.onm-segmented{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--onm-color-border-l1);border-radius:9px;background:var(--onm-color-bg-layer-1)}
.onm-seg{appearance:none;border:0;background:none;color:var(--onm-color-label-secondary);font:inherit;font-size:11.5px;padding:5px 10px;border-radius:7px;cursor:pointer}
.onm-seg:hover{color:var(--onm-color-label-primary)}
.onm-seg.active{background:var(--onm-color-bg-layer-2);color:var(--onm-color-label-primary);font-weight:600}
.onm-count{color:var(--onm-color-label-secondary);font-size:11px}
.onm-center{display:flex;justify-content:center;margin-top:4px}
.onm-page-title{font-size:20px;font-weight:650;margin:4px 0 4px;letter-spacing:-0.01em}
.onm-page-desc{margin:0;color:var(--onm-color-label-secondary);font-size:12px;max-width:760px}
.onm-kv{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:6px 16px;font-size:11.5px;margin:0}
.onm-kv dt{color:var(--onm-color-label-secondary)}
.onm-kv dd{margin:0;overflow-wrap:anywhere}
.onm-empty{color:var(--onm-color-label-secondary);font-size:12px;padding:16px;text-align:center}
.onm-details{padding:14px 18px}
.onm-module{padding:14px 0;border-top:1px solid var(--onm-color-border-l1)}
.onm-module:first-of-type{border-top:none;padding-top:4px}
.onm-module-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.onm-module h3{margin:0 0 4px;font-size:13px;font-weight:600;color:var(--onm-color-label-primary)}
.onm-code{margin:8px 0 0;padding:10px;border:1px solid var(--onm-color-border-l1);border-radius:8px;background:var(--onm-color-bg-layer-2);color:var(--onm-color-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word;max-height:240px;overflow:auto}
.onm-details summary{cursor:pointer;color:var(--onm-color-label-secondary);font-size:11.5px}
.onm-details[open] summary{color:var(--onm-color-label-primary)}
.onm-hstack{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.onm-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.onm-overlay{position:absolute;inset:0;z-index:80;background:#0004;display:flex;justify-content:flex-end}
.onm-modal{display:flex;flex-direction:column;width:min(480px,100%);height:100%;overflow:hidden;background:var(--onm-color-bg-overlay);border:1px solid var(--onm-color-border-l2);padding:18px;box-shadow:-12px 0 44px #0002}
.onm-modal-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid var(--duty-line);padding-bottom:14px}
.onm-modal-title{font-size:17px;font-weight:650;margin:2px 0 0}
.onm-icon-btn{appearance:none;border:1px solid var(--onm-color-border-l1);background:var(--onm-color-bg-layer-1);color:var(--onm-color-label-secondary);width:28px;height:28px;border-radius:8px;font-size:16px;line-height:1;cursor:pointer;flex:none}
.onm-icon-btn:hover{color:var(--onm-color-label-primary);border-color:var(--onm-color-border-l2)}
.onm-count-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.onm-count-input{flex:1 1 96px;min-width:88px}
.onm-count-quick{display:flex;gap:6px;flex-wrap:wrap}
.onm-count-chip{padding:5px 10px;border:1px solid var(--onm-color-border-l2);border-radius:8px;background:transparent;color:var(--onm-color-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.onm-count-chip:hover{border-color:var(--onm-color-brand-primary);color:var(--onm-color-brand-primary)}
.onm-count-chip.on{border-color:var(--onm-color-brand-primary);background:var(--onm-color-brand-primary);color:var(--onm-on-accent)}
.onm-modal-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid var(--onm-color-border-l1)}
.onm-toast{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);z-index:75;pointer-events:none;width:max-content;overflow-wrap:anywhere;max-width:min(520px,90%);padding:10px 16px;border-radius:10px;background:var(--onm-color-bg-overlay);border:1px solid var(--onm-color-border-l2);color:var(--onm-color-label-primary);font-size:12px;box-shadow:0 12px 30px rgba(0,0,0,.25)}
.onm-toast.fail{border-color:var(--onm-color-state-error-primary);color:var(--onm-color-state-error-primary)}
.onm-root{container-type:inline-size}
@container (max-width:680px){
  .onm-page{padding:18px 14px 32px}
  .onm-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
  .onm-grid.two{grid-template-columns:minmax(0,1fr)}
  .onm-workbench{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .onm-handover{position:static}
  .onm-handover-list{max-height:min(36vh,300px)}
  .onm-schedule,.onm-task-row{align-items:flex-start;flex-direction:column;gap:8px}
  .onm-task-row .onm-row-actions,.onm-schedule .onm-row-actions{width:100%;justify-content:flex-start}
  .onm-main :is(.onm-row-sub,.onm-kv dd,.onm-page-desc){overflow-wrap:anywhere}
  .onm-reads-row{display:flex;flex-wrap:wrap}
}
@container (max-width:480px){.onm-workbench{grid-template-columns:minmax(0,1fr)}}
.onm-duty{
  --duty-paper:var(--onm-color-bg-base);
  --duty-soft:light-dark(#f7f7f8,#2a2a2a);
  --duty-line:var(--onm-color-border-l1);
  --duty-accent:var(--onm-color-brand-primary);
  --duty-tint:color-mix(in srgb,var(--duty-accent) 9%,var(--onm-color-bg-layer-1));
  background:var(--duty-paper);overflow:hidden;font-variant-numeric:tabular-nums;
}
.onm-duty svg{flex:none}
.onm-duty button{touch-action:manipulation}
.onm-shell{--rail:164px;display:grid;grid-template-columns:var(--rail) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);height:100%;min-height:0}
.onm-duty-mast{display:contents}
.onm-side{grid-row:1/-1;display:flex;flex-direction:column;background:var(--onm-side);color:var(--onm-color-label-primary);border-right:1px solid var(--duty-line);overflow:auto;padding:0 10px 10px;gap:16px}
.onm-side button{appearance:none;display:flex;align-items:center;gap:11px;min-height:40px;flex:none;padding:0 12px;text-align:left;border:none;border-radius:8px;background:none;color:inherit;font:inherit;cursor:pointer}
.onm-side .onm-duty-brand{color:var(--onm-color-label-primary);line-height:1.18;padding:18px 5px 14px;font-size:16px;font-weight:700;gap:9px}
.onm-duty-brand small{display:block;font-size:10px;margin-top:4px;font-weight:500;letter-spacing:.04em;color:var(--onm-color-label-secondary)}
.onm-duty-seal{display:grid;place-items:center;border-radius:10px;background:#e06a50;color:#fff7eb;width:36px;height:36px;flex:none;box-shadow:inset 0 1px 0 #ffffff54}
.onm-duty-nav{display:grid;gap:5px}
.onm-duty-nav button{width:100%;white-space:nowrap}
.onm-duty-nav svg{order:-1}
.onm-duty-nav button:nth-child(5){margin-top:16px;position:relative}
.onm-duty-nav button:nth-child(5)::before{content:"";position:absolute;top:-11px;left:6px;right:6px;border-top:1px solid var(--duty-line)}
.onm-side button:hover{background:var(--onm-side-hover)}
.onm-side .onm-duty-nav [aria-current]{background:var(--onm-side-active);font-weight:600}
.onm-duty .onm-side button:focus-visible{outline-color:var(--duty-accent);outline-offset:-2px}
.onm-side .onm-collapse{margin-top:auto;font-size:12px;color:var(--onm-color-label-secondary)}
.onm-bar{display:flex;align-items:center;gap:16px;padding:12px 20px;background:var(--onm-color-bg-layer-1);border-bottom:1px solid var(--duty-line);min-width:0}
.onm-bar h1{margin:0 auto 0 0;font-size:17px;letter-spacing:.02em;flex:none}
.onm-target,.onm-service{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--onm-color-label-secondary)}
.onm-service{white-space:nowrap}
.onm-target{min-width:0;padding:0 8px 0 10px;border:1px solid var(--duty-line);border-radius:8px;background:var(--duty-soft)}
.onm-target span{white-space:nowrap}
.onm-target select{min-width:0;max-width:240px;padding:7px 0;border:0;background:transparent;color:var(--onm-color-label-primary);font:inherit;font-weight:600;cursor:pointer;text-overflow:ellipsis}
.onm-target option{background:var(--onm-color-bg-overlay)}
.onm-bar .onm-refresh,.onm-bar .onm-appearance{width:32px;height:32px;padding:0;flex:none;border-color:transparent;background:transparent}
.onm-appearance-wrap{position:relative;flex:none;margin-left:-8px}
.onm-appearance-menu{position:absolute;right:0;top:calc(100% + 6px);width:168px;padding:5px;border:1px solid var(--duty-line);border-radius:12px;background:var(--onm-color-bg-overlay);box-shadow:0 5px 22px #0002;z-index:35}
.onm-appearance-menu button{display:flex;gap:10px;align-items:center;border:0;border-radius:7px;padding:8px 10px;width:100%;cursor:pointer;font:inherit;background:none;color:inherit}
.onm-appearance-menu button:hover,.onm-appearance-menu button:focus-visible{background:var(--onm-color-bg-layer-2)}
.onm-appearance-menu button[aria-pressed=true] svg:last-child{margin-left:auto}
.onm-appearance-menu strong{display:block;font-size:12px;font-weight:500;padding:6px 10px;color:var(--onm-color-label-secondary)}
.onm-duty .onm-page{width:100%;max-width:none;min-height:0;min-width:0;margin:0;padding:18px;overflow:auto;overscroll-behavior:contain;container:onm-page / size}
.onm-main{gap:14px}
.onm-duty .onm-card{box-shadow:0 2px 4px #152b4e05}
.onm-duty .onm-card-title{font-size:15px}
.onm-duty .onm-card-desc,.onm-duty .onm-row-sub,.onm-duty .onm-btn.small,.onm-duty .onm-field>span,.onm-duty .onm-details summary{font-size:12px}
.onm-duty :is(.onm-card-head,.onm-row-actions,.onm-hstack,.onm-records-title){max-width:100%;flex-wrap:wrap}
.onm-duty :is(.onm-card-head,.onm-hstack,.onm-row-actions,.onm-records-title)>*{min-width:0;max-width:100%;overflow-wrap:anywhere}
.onm-duty :is(.onm-btn,.onm-select,.onm-input,.onm-badge){max-width:100%;white-space:normal;overflow-wrap:anywhere}
.onm-duty .onm-badge{border:0;font-size:11.5px;font-weight:550;border-radius:6px;padding:3px 8px}
.onm-badge:is(.ok,.bad,.warn,.info){background:color-mix(in srgb,currentColor 10%,var(--onm-color-bg-layer-1))}
.onm-duty .onm-btn.danger{border-color:color-mix(in srgb,currentColor 22%,var(--duty-line))}
.onm-duty .onm-btn.danger:hover:not(:disabled){background:color-mix(in srgb,currentColor 9%,var(--onm-color-bg-layer-1));border-color:currentColor}
.onm-duty .onm-btn[aria-pressed=true]:not(.primary){background:var(--duty-tint);color:var(--duty-accent);border-color:color-mix(in srgb,var(--duty-accent) 30%,var(--duty-line));font-weight:600}
@container (min-width:1101px){
  .onm-shell.is-compact{--rail:64px}
  .is-compact .onm-side button{font-size:0;gap:0;justify-content:center;padding-inline:0}
  .is-compact .onm-side :is(.onm-duty-brand span:last-child,.onm-collapse span){display:none}
}
@container (max-width:1100px){
  .onm-shell{--rail:64px}
  .onm-side button{font-size:0;gap:0;justify-content:center;padding-inline:0}
  .onm-side .onm-duty-brand{padding-inline:0}
  .onm-side :is(.onm-duty-brand span:last-child,.onm-collapse){display:none}
  .onm-duty .onm-page{padding:12px}
}
@container (max-width:799px){
  .onm-shell{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}
  .onm-side{grid-row:1;padding:6px;display:block;border-width:0 0 1px}
  .onm-side .onm-duty-brand,.onm-duty-nav button:nth-child(5)::before,.onm-bar h1{display:none}
  .onm-duty-nav{grid-template-columns:repeat(6,minmax(0,1fr));gap:2px}
  .onm-duty-nav button,.onm-duty-nav button:nth-child(5){margin:0;font-size:12px;gap:6px;min-height:36px;white-space:normal}
  .onm-duty-nav [aria-current]{box-shadow:none}
  .onm-bar{padding:8px 12px;gap:10px;justify-content:flex-end}
  .onm-target{margin-right:auto}
}
@container (max-width:565px){
  .onm-duty-nav button,.onm-duty-nav button:nth-child(5){flex-direction:column;gap:2px;font-size:11px;padding:5px 0}
  .onm-target span,.onm-target svg{display:none}
  .onm-duty .onm-page{padding:8px}
}
.onm-duty .onm-connection-badge{display:inline-flex;gap:5px;align-items:center}
.onm-duty .onm-dot-online{background:#259453}
.onm-duty .onm-dot-offline{background:#d65353}
.onm-duty-workspace{display:grid;grid-template-columns:minmax(0,1fr) clamp(276px,29%,390px);gap:14px;align-items:start;width:100%}
.onm-duty-track-column{min-width:0;width:100%;display:grid;gap:14px}
.onm-duty .onm-card{border-color:var(--duty-line)}
.onm-duty .onm-duty-tracks,.onm-duty .onm-duty-recent{padding:0;overflow:hidden}
.onm-duty-section{min-height:52px;padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:space-between}
.onm-duty-section .onm-card-title,.onm-duty-team-link,.onm-add{display:inline-flex;align-items:center;gap:6px}
.onm-duty-section svg,.onm-search svg{color:var(--duty-accent)}
.onm-duty-section .onm-count{font-size:12px}
.onm-duty-track[data-selected=true]{background:var(--duty-soft);box-shadow:inset 3px 0 var(--duty-accent)}
.onm-duty-track[data-selected=true] .onm-duty-avatar{background:var(--duty-accent);color:var(--onm-on-accent)}
.onm-duty-track .onm-duty-person .onm-duty-link{font-size:14px;color:var(--onm-color-label-primary)}
.onm-duty-person>div,.onm-duty-person button{min-width:0;max-width:100%;overflow-wrap:anywhere}
.onm-duty-track .onm-duty-actions{gap:6px}
.onm-duty-track .onm-duty-actions .onm-btn{font-size:11.5px;min-height:28px}
.onm-duty-track .onm-duty-next strong{font-size:14px}
.onm-duty-next small{margin-top:4px}
.onm-duty-track{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.25fr) minmax(0,.8fr);gap:12px;padding:16px;border-top:1px solid var(--duty-line)}
.onm-duty-track>div{min-width:0;overflow-wrap:anywhere}
.onm-duty-track-labels{background:var(--duty-soft);padding-block:8px;color:var(--onm-color-label-secondary);font-size:12px}
.onm-duty-cell-label{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
.onm-duty-person{display:flex;align-items:center;gap:8px;min-width:0;overflow-wrap:anywhere;line-height:1.4}
.onm-duty-person small,.onm-duty-next small,.onm-duty-queue-item small,.onm-duty-issue{display:block;color:var(--onm-color-label-secondary);font-size:11px}
.onm-duty-avatar{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:8px;background:var(--duty-soft);color:var(--duty-accent);font:600 17px/1 serif}
.onm-duty-link,.onm-duty-icon{appearance:none;border:0;background:transparent;color:var(--duty-accent);padding:0;text-align:left;cursor:pointer;font:inherit;font-weight:650}
.onm-duty-link:hover{text-decoration:underline;text-underline-offset:2px}
.onm-duty-icon{padding:2px 4px;border-radius:4px}
.onm-duty-icon:hover{background:var(--duty-soft)}
.onm-duty :is(.onm-duty-link,.onm-duty-icon):disabled{opacity:.45;cursor:not-allowed}
.onm-duty-actions{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:6px}
.onm-duty-actions .onm-btn{white-space:normal;padding:4px 6px;font-size:11px}
.onm-duty-running{overflow-wrap:anywhere}
.onm-duty-running .onm-row-sub{margin:1px 0}
.onm-duty-queue{position:relative;display:grid;gap:4px;border:1px dashed var(--onm-color-border-l2);border-radius:8px;padding:5px;min-height:44px}
.onm-duty-queue.is-off{border-color:var(--duty-line);border-style:solid;background:var(--duty-soft)}
.onm-duty-queue.is-hover{border-color:var(--duty-accent);box-shadow:0 0 0 3px var(--duty-tint)}
.onm-drop-hint{position:absolute;inset:0;border-radius:7px;background:var(--duty-tint);color:var(--duty-accent);display:grid;place-items:center;text-align:center;font-size:12px;pointer-events:none}
.onm-queue-tools{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px;align-items:center;font-size:11.5px}
.onm-queue-tools:empty{display:none}
.onm-queue-tools .onm-add{justify-content:center;gap:2px;min-height:26px}
.onm-queue-tools .onm-add:only-child{width:100%}
.onm-queue-tools button+button{color:var(--onm-color-label-secondary);font-weight:500}
.onm-duty-queue ol{padding:0;margin:0;list-style:none;display:grid;gap:4px}
.onm-duty-queue-item{display:flex;align-items:flex-start;gap:3px;justify-content:space-between;background:var(--onm-color-bg-layer-1);border-radius:5px;padding:3px 4px;font-size:12px}
.onm-duty-queue-item>span{min-width:0;overflow-wrap:anywhere}
.onm-duty-queue-item .onm-duty-actions{flex-wrap:nowrap;margin:0}
.onm-duty-queue>.onm-duty-link,.onm-duty-empty{font-size:11px}
.onm-duty-empty{display:grid;place-items:center;color:var(--onm-color-label-secondary);text-align:center}
.onm-duty-role{display:inline-block;border-radius:4px;background:#3d3d3d;color:#fff;padding:1px 4px;margin-left:4px;white-space:nowrap;font-size:10px;font-weight:700}
.onm-duty-role.member{background:#e4e4e4;color:#414141}
.onm-duty-result{display:grid;grid-template-columns:42px minmax(0,1fr) minmax(0,1fr) minmax(75px,auto);align-items:center;gap:10px;padding:12px 16px;border-top:1px solid var(--duty-line);overflow-wrap:anywhere;font-size:12px;margin:0}
.onm-duty-result .onm-badge{justify-self:end}
.onm-duty .onm-duty-bank{position:sticky;top:0;display:flex;flex-direction:column;max-height:max(410px,100cqh);padding:0 14px 10px}
.onm-duty-bank .onm-duty-section{padding-inline:0}
.onm-bank-context{display:flex;gap:10px;align-items:center;background:var(--duty-soft);border-radius:7px;padding:8px 10px;color:var(--onm-color-label-secondary);font-size:12px}
.onm-bank-context strong{color:var(--duty-accent);overflow-wrap:anywhere}
.onm-bank-context span{flex:none}
.onm-search{position:relative;display:flex;align-items:center;margin-top:12px}
.onm-search svg,.onm-search button{position:absolute;left:10px;color:var(--onm-color-label-tertiary)}
.onm-search button{left:auto;right:6px;font-size:17px}
.onm-search input{width:100%;padding-inline:32px}
.onm-search input::-webkit-search-cancel-button{display:none}
.onm-duty-filters{display:flex;gap:3px;flex-wrap:wrap;margin:9px 0}
.onm-duty .onm-duty-filters button{padding:4px 5px;font-size:11.5px;border-color:transparent;background:var(--duty-soft);color:var(--onm-color-label-secondary)}
.onm-duty-bank .onm-card-desc{font-size:11.5px;margin:0 0 8px}
.onm-duty-task-list{display:grid;overflow:auto;min-height:80px;overscroll-behavior:contain;scroll-padding:5px;grid-auto-rows:max-content;border-top:1px solid var(--duty-line)}
.onm-duty-task{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;border-bottom:1px solid var(--duty-line);min-width:0;min-height:42px}
.onm-duty-task-main,.onm-duty-team-link{appearance:none;border:0;background:transparent;color:var(--onm-color-label-primary);font:inherit;cursor:pointer;padding:8px 4px;min-width:0}
.onm-duty-task-main{align-self:stretch;display:flex;align-items:center;gap:8px;text-align:left;overflow-wrap:anywhere}
.onm-duty-task-main[draggable=true]{cursor:grab}
.onm-duty-task-main>span{color:var(--onm-color-label-tertiary)}
.onm-duty-task-main strong{flex:1;min-width:0;font-size:13px;font-weight:550}
.onm-duty-task-main small,.onm-duty-task[data-runnable=false] strong{color:var(--onm-color-label-secondary)}
.onm-duty-team-link{background:var(--duty-tint);padding:4px 7px;border-radius:6px;color:var(--duty-accent);font-size:11.5px;gap:4px;font-weight:600}
.onm-duty-task:hover{background:var(--duty-soft)}
.onm-duty-team-link:hover{color:var(--onm-on-accent);background:var(--duty-accent)}
.onm-duty .onm-duty-task button:focus-visible{outline-offset:-2px}
.onm-duty .onm-duty-account-switcher{padding:0;border:none;background:none;box-shadow:none}
.onm-duty-account-tabs{display:flex;gap:6px;overflow-x:auto;padding:4px}
.onm-duty-account-tabs .onm-btn{flex:none;min-height:38px;text-align:left}
.onm-duty-account-tabs small{display:block;opacity:.85}
.onm-duty-account-overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin-top:8px}
.onm-duty-account-detail{width:100%;min-width:0}
.onm-duty-meters{display:grid;gap:5px;width:100%}
.onm-duty-meter{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:7px;align-items:center;font-size:11px}
.onm-duty-meter progress{width:100%;min-width:0;height:9px;accent-color:var(--duty-accent)}
.onm-paz-strip{display:grid;align-items:center;gap:18px;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) auto}
.onm-paz-strip .onm-duty-meter{font-size:12px}
.onm-paz-strip .onm-btn{color:var(--duty-accent)}
.onm-paz-strip .onm-duty-meter strong{min-width:34px;text-align:right}
.onm-duty .onm-duty-account-tabs{scrollbar-width:thin}
.onm-duty-meter strong{grid-column:3}
.onm-duty-dialog{width:min(470px,calc(100% - 26px));max-height:calc(100% - 26px);border:1px solid var(--duty-line);border-radius:14px;padding:16px;background:var(--onm-color-bg-overlay);color:var(--onm-color-label-primary)}
.onm-duty-dialog::backdrop{background:#171717a6}
.onm-duty-dialog .onm-duty-section{min-height:0;padding:0;margin-bottom:12px}
.onm-duty-team-fields{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;gap:8px;margin:12px 0}
.onm-duty-team-field{min-width:0;display:grid;gap:5px}
.onm-duty-team-field .onm-duty-role{justify-self:start;margin:0;padding:3px 6px}
.onm-duty-preset-toggle{display:flex;align-items:center;gap:8px;margin:10px 0}
.onm-duty-team-preview{background:var(--duty-soft);border-left:3px solid #888;padding:8px 10px;margin:12px 0;border-radius:0 5px 5px 0}
.onm-duty-dialog-actions{justify-content:flex-end}
@container onm-page (max-width:790px){
  .onm-duty-workspace{grid-template-columns:minmax(0,1fr)}
  .onm-duty-track-column{display:contents}
  .onm-duty-recent{grid-row:4}
  .onm-paz-strip{grid-row:2}
  .onm-duty .onm-duty-bank{position:static;grid-row:3;max-height:none}
  .onm-duty-task-list{grid-template-columns:repeat(2,minmax(0,1fr));max-height:280px}
  .onm-duty-task-list{column-gap:16px}
}
@container onm-page (max-width:560px){
  .onm-paz-strip{grid-template-columns:minmax(0,1fr) auto;gap:8px}
  .onm-paz-strip .onm-duty-meters{grid-row:2;grid-column:1/-1}
  .onm-duty-result{grid-template-columns:auto minmax(0,1fr) auto;gap:2px 8px;padding:10px 12px}
  .onm-duty-result span:nth-child(3){grid-column:2}
  .onm-duty-result .onm-badge{grid-column:3;grid-row:1/3;max-width:100px}
  .onm-duty-track{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:10px}
  .onm-duty-track-labels{display:none}
  .onm-duty-cell-label{position:static;display:block;width:auto;height:auto;clip-path:none;color:var(--onm-color-label-secondary);font-size:10px;margin-bottom:3px}
  .onm-duty-task-list{grid-template-columns:minmax(0,1fr)}
  .onm-duty .onm-duty-account-tabs{flex-wrap:wrap}
  .onm-duty-account-tabs .onm-btn{flex:1 1 auto}
  .onm-duty-account-tabs small{display:none}
  .onm-duty .onm-card:not(.onm-plans,.onm-duty-tracks,.onm-duty-recent,.onm-duty-account-switcher){padding:12px}
  .onm-duty .onm-guard-actions{justify-content:flex-start}
  .onm-duty .onm-guard-actions .onm-btn{min-height:34px}
  .onm-duty .onm-records-head{gap:10px}
  .onm-duty .onm-records-switch{gap:3px}
  .onm-duty .onm-records-switch button{padding:5px 7px}
  .onm-duty .onm-records-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .onm-duty-task-main,.onm-duty-team-link,.onm-duty-icon,.onm-duty-track .onm-btn{min-height:40px}
  .onm-duty-icon{min-width:32px}
  .onm-vision-form{grid-template-columns:minmax(0,1fr)}
  .onm-duty-team-fields{grid-template-columns:minmax(0,1fr)}
  .onm-duty-team-fields>button{justify-self:start}
}
.onm-duty .onm-modal-body>.onm-modal-fields>.onm-details{padding:12px 0;border-top:1px solid var(--duty-line)}
.onm-modal .onm-field>span{font-size:12px}
.onm-modal .onm-form .onm-field{gap:6px}
.onm-duty .onm-modal .onm-form{gap:14px}
.onm-duty .onm-task-footer{padding-top:14px}
.onm-duty .onm-task-footer p{font-size:13px;font-weight:550;margin-bottom:10px}
.onm-task-footer .primary{min-width:110px}
.onm-modal-body{flex:1 1 auto;min-width:0;min-height:0;overflow-y:auto;overscroll-behavior-y:contain;padding:4px 3px}
.onm-modal-fields{min-width:0;border:0;margin:0;padding:0}
.onm-modal-head,.onm-task-footer{flex:none}
.onm-task-footer{border-top:1px solid var(--duty-line);padding-top:8px}
.onm-task-footer .onm-hstack{justify-content:flex-end}
.onm-task-footer p{margin:0 0 6px;overflow-wrap:anywhere}
.onm-field-error{color:var(--onm-color-state-error-primary);overflow-wrap:anywhere}
.onm-empty>.onm-btn{display:block;margin:8px auto 0}
.onm-duty .onm-notice details{overflow-wrap:anywhere}
@keyframes onm-in{from{opacity:0;transform:translateY(4px)}}
@keyframes onm-slide{from{transform:translateX(100%)}}
@keyframes onm-fade{from{opacity:0}}
@keyframes onm-spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:no-preference){
  .onm-shell{transition:grid-template-columns .21s ease}
  .onm-side button,.onm-duty-queue,.onm-duty-track,.onm-duty-task,.onm-duty-avatar,.onm-record{transition:background-color .16s ease,box-shadow .16s ease,border-color .16s ease}
  .onm-duty button:active:not(:disabled){transform:translateY(1px)}
  .onm-main,.onm-appearance-menu,.onm-duty-dialog[open],.onm-duty-queue-item,.onm-duty details[open]>:not(summary),.onm-records-grid{animation:onm-in .18s ease-out}
  .onm-overlay,.onm-toast,.onm-drop-hint{animation:onm-fade .15s ease-out}
  .onm-modal{animation:onm-slide .22s cubic-bezier(.18,.75,.28,1)}
  .onm-refresh:disabled svg{animation:onm-spin 1s linear infinite}
}
@media(prefers-reduced-motion:reduce){.onm-duty *{transition:none!important;animation:none!important}}

`

    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { failed: false }
      }
      static getDerivedStateFromError() {
        return { failed: true }
      }
      componentDidCatch(error) {
        if (typeof console !== 'undefined' && console.error) console.error('onmyoji-console slot failed', error)
      }
      render() {
        if (this.state.failed) {
          return h('div', { className: 'onm-root' },
            h('div', { className: 'onm-page' },
              h('div', { className: 'onm-notice fail' }, 'Onmyoji 页面渲染失败，请刷新后重试。'),
            ),
          )
        }
        return this.props.children
      }
    }

    function dutyTeamTask(task) {
      const choices = task?.options?.team?.choices || []
      return ['leader', 'member'].every(role => choices.some(([value]) => value === role))
    }

    function dutyTakeover(c, serial) {
      return (c.data.guard?.accounts || []).some(item => item.serial === serial && item.takeover)
    }

    const resourceLabels = {
      health: 'data.health', catalog: 'data.catalog', running: 'data.running', devices: 'data.devices',
      schedules: 'data.schedules', executions: 'data.executions', recent: 'duty.history',
      queue: 'queue.title', guard: 'guard.title', scheduler: 'tab.plans',
    }

    const icons = {
      light: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
      dark: 'M20.8 14.2a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z',
      check: 'M5 12l5 5L20 7',
      overview: 'M3 4h7v7H3z M14 4h7v4h-7z M3 15h7v5H3z M14 12h7v8h-7z',
      records: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
      plans: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
      history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
      devices: 'M5 4h14q2 0 2 2v10H3V6q0-2 2-2M12 16v4m-5 0h10',
      diagnostics: 'M2 12h5l3-8 4 16 3-8h5',
      refresh: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6',
      sidebar: 'M3 4h18v16H3z M9 4v16',
      search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
      bank: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
      plus: 'M5 12h14M12 5v14',
      team: 'M13 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M3 20a7 6 0 0 1 14 0M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6',
    }

    function Icon({ name, size = 17 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: icons[name] }))
    }

    const themes = ['system', 'light', 'dark']
    function savedTheme() {
      try {
        const value = localStorage.getItem('onmyoji.theme')
        if (themes.includes(value)) return value
      } catch { /* storage is optional */ }
      return 'system'
    }

    function Appearance({ t, theme, onChange }) {
      const [open, setOpen] = useState(false)
      const trigger = useRef(null)
      const menu = useRef(null)
      useEffect(() => {
        if (!open) return
        const dismiss = event => {
          if (!menu.current?.contains(event.target)) setOpen(false)
        }
        document.addEventListener('pointerdown', dismiss)
        return () => document.removeEventListener('pointerdown', dismiss)
      }, [open])
      const close = () => { setOpen(false); trigger.current?.focus() }
      const label = t('theme.title') + ' · ' + t('theme.' + theme)
      return h('div', { className: 'onm-appearance-wrap', ref: menu,
        onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) },
        onKeyDown: event => { if (open && event.key === 'Escape') { event.preventDefault(); close() } } },
        h('button', { ref: trigger, type: 'button', className: 'onm-btn small onm-appearance',
          'aria-label': label, title: label, 'aria-expanded': open, onClick: () => setOpen(!open) },
          h(Icon, { name: theme === 'system' ? 'devices' : theme, size: 18 })),
        open ? h('div', { className: 'onm-appearance-menu', role: 'group', 'aria-label': t('theme.title') },
          h('strong', null, t('theme.title')),
          themes.map(value => h('button', { type: 'button', key: value, 'aria-pressed': theme === value,
            onClick: () => { onChange(value); close() } },
            h(Icon, { name: value === 'system' ? 'devices' : value }), t('theme.' + value),
            theme === value ? h(Icon, { name: 'check', size: 15 }) : null))) : null)
    }

    function DutyHeader({ t, c, tab, onTab, compact, onCompact, theme, onTheme }) {
      const tabs = [['overview', 'duty.work'], ['records', 'tab.records'], ['plans', 'tab.plans'],
        ['history', 'duty.history'], ['devices', 'tab.devices'], ['diagnostics', 'tab.diagnostics']]
      const devices = c.data?.devices || []
      const refreshing = c.loading || c.isBusy('refresh')
      const toggle = t(compact ? 'duty.expand' : 'duty.collapse')
      return h('header', { className: 'onm-duty-mast' },
        h('aside', { className: 'onm-side' },
          h('button', { type: 'button', className: 'onm-duty-brand', title: 'Onmyoji', onClick: () => onTab('overview') },
            h('span', { className: 'onm-duty-seal' }, h(PanelIcon, { size: 26, active: true })),
            h('span', null, 'Onmyoji', h('small', null, t('duty.console')))),
          h('nav', { className: 'onm-duty-nav', 'aria-label': t('app.title') }, tabs.map(([id, key]) =>
            h('button', { key: id, type: 'button', title: t(key), 'aria-label': t(key), onClick: () => onTab(id),
              'aria-current': tab === id ? 'page' : undefined }, t(key), h(Icon, { name: id, size: 18 })))),
          h('button', { type: 'button', className: 'onm-collapse', onClick: onCompact, title: toggle,
            'aria-label': toggle, 'aria-expanded': !compact }, h(Icon, { name: 'sidebar' }), h('span', null, toggle))),
        h('div', { className: 'onm-bar' },
          h('h1', null, t(tabs.find(([id]) => id === tab)[1])),
          devices.length ? h('label', { className: 'onm-target' },
            h(Icon, { name: 'records', size: 16 }), h('span', null, t('account.current')),
            h('select', { value: c.data.device, 'aria-label': t('account.switchDevice'),
              onChange: event => c.selectDevice(event.target.value) },
              devices.map(device => h('option', { key: device.serial, value: device.serial },
                accountLabel(device) + (device.enabled === false ? ' · ' + t('task.disabled') :
                  !device.online ? ' · ' + t('common.offline') : ''))))) : null,
          h('span', { className: 'onm-service', role: 'status' },
            h(Dot, { online: c.loading ? undefined : !c.offline }), t(c.loading ? 'common.loading' : c.offline ? 'status.off' : 'status.on')),
          h('button', { type: 'button', className: 'onm-btn small onm-refresh', onClick: c.refresh,
            'aria-label': t('actions.refresh'), title: t('actions.refresh'), disabled: refreshing },
            h(Icon, { name: 'refresh' })),
          h(Appearance, { t, theme, onChange: onTheme })))

    }

    function DutyPerson({ device, open }) {
      const instance = instanceLabel(device)
      const name = device.observed_character || instance
      return h('div', { className: 'onm-duty-person' },
        h('span', { className: 'onm-duty-avatar', 'aria-hidden': true }, Array.from(name)[0] || '京'),
        h('div', null,
          open ? h('button', { type: 'button', className: 'onm-duty-link', onClick: open }, name) : h('strong', null, name),
          instance !== name ? h('small', null, instance) : null))
    }

    function ExecutionPlaybackButton({ t, c, job }) {
      const playbackState = job.state || (job.stopping ? 'stopping' : job.paused_at != null ? 'paused' : 'running')
      if (!c.data.health?.features?.execution_playback || !['preparing', 'running', 'paused'].includes(playbackState)) return null
      const resume = playbackState === 'paused'
      const label = job.request?.team_group
        ? (resume ? 'duty.resumeTeam' : 'duty.pauseTeam')
        : (resume ? 'actions.resumeTask' : 'actions.pauseTask')
      return h('button', { type: 'button', className: 'onm-btn small',
        disabled: playbackState === 'preparing' || c.offline || c.isBusy('pause:' + job.device) || c.isBusy('stop:' + job.device),
        onClick: () => c.pauseDevice(job.device, job.id, resume) }, t(label))
    }

    function DutyExecutionActions({ t, c, job }) {
      if (!canControlExecution(job.id)) return null
      const role = job.request?.team_group ? job.request?.options?.team : ''
      return h('div', { className: 'onm-duty-actions' },
        h(ExecutionPlaybackButton, { t, c, job }),
        h('button', { type: 'button', className: 'onm-btn small danger', disabled: c.offline || job.state === 'stopping' || c.isBusy('stop:' + job.device),
          onClick: () => c.stopDevice(job.device, job.id) }, t(role ? 'duty.stopTeam' : 'actions.stopTask')))
    }

    function DutyQueue({ t, c, serial, items, drag, onDrop, onAdd }) {
      const states = (c.data.queue?.items || []).filter(row => row.device === serial)
      const issue = [...states].reverse().find(item => item.state === 'interrupted' || (item.state === 'failed' && !item.execution_id))
      const paused = c.data.queue?.paused.includes(serial)
      const busy = c.isBusy('queue:' + serial) || c.isBusy('run:' + serial) || c.offline || Boolean(c.data.resourceErrors.queue)
      const draggable = drag.enabled && !busy
      return h('div', {
        className: 'onm-duty-queue' + (drag.hover ? ' is-hover' : '') + (drag.blocked ? ' is-off' : ''),
        'data-duty-queue': serial,
        onDragOver: (event) => {
          if (!draggable || !drag.id) return
          event.preventDefault()
          event.dataTransfer.dropEffect = 'copy'
          drag.setHovered(serial)
        },
        onDragLeave: (event) => {
          if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget)) drag.setHovered('')
        },
        onDrop: (event) => {
          if (!draggable || !drag.id) return
          event.preventDefault()
          onDrop(drag.id, serial)
        },
      },
      drag.hover && draggable ? h('strong', { className: 'onm-drop-hint' },
        tf(t, 'queue.dropHint', { name: drag.account })) : null,
      items.length ? h('ol', null, items.map((row, index) => {
        const name = taskName(c.data, row.request.task_id, t)
        const role = row.team_group && row.request.options?.team
        return h('li', { key: row.id, className: 'onm-duty-queue-item' },
          h('span', null, name, row.request.count ? ' × ' + row.request.count : '', role ? h('span', { className: 'onm-duty-role ' + role }, t('duty.' + role)) : null,
            row.state === 'dispatching' ? h('small', null, t('queue.dispatching')) :
              role && index === 0 ? h('small', null, t('duty.teamHead')) : null,
            row.message ? h('small', null, row.message) : null),
          row.state === 'queued' ? h('div', { className: 'onm-duty-actions' },
            index > 0 && !row.team_group && !items[index - 1].team_group && items[index - 1].state === 'queued'
              ? h('button', { type: 'button', className: 'onm-duty-icon', disabled: busy,
                'aria-label': name + ' · ' + t('queue.moveUp'), onClick: () => c.changeQueue(serial, 'move_up', row.id, items[index - 1].id) }, '↑') : null,
            h('button', { type: 'button', className: 'onm-duty-icon', disabled: busy,
              'aria-label': name + ' · ' + t(role ? 'duty.cancelTeam' : 'queue.cancel'),
              title: t(role ? 'duty.cancelTeam' : 'queue.cancel'), onClick: () => c.changeQueue(serial, 'cancel', row.id) }, '×')) : null)
      })) : null,
      paused ? h('small', { className: 'onm-duty-issue' }, t('queue.paused')) : null,
      drag.blocked && !items.length ? h('span', { className: 'onm-duty-empty' }, t('duty.dropBlocked')) : null,
      !drag.blocked && c.data.health?.features?.manual_queue && (!c.data.queue || c.data.resourceErrors.queue)
        ? h('span', { className: 'onm-duty-issue' }, t('queue.unavailable')) : null,
      h('div', { className: 'onm-queue-tools' },
        !drag.blocked ? h('button', { type: 'button', className: 'onm-duty-link onm-add',
          'aria-label': tf(t, 'duty.addFor', { name: drag.account }), onClick: () => onAdd(serial) },
          h(Icon, { name: 'plus', size: 14 }), t('duty.findTask')) : null,
        (items.length > 0 || paused) && c.data.health?.features?.manual_queue
          ? h('button', { type: 'button', className: 'onm-duty-link', disabled: busy, onClick: () => c.changeQueue(serial, paused ? 'resume' : 'pause') },
            t(paused ? 'queue.resume' : 'queue.pause')) : null),
      issue ? h('small', { className: 'onm-duty-issue' }, issue.message || t(issue.state === 'interrupted' ? 'queue.interrupted' : 'execution.failed')) : null)
    }

    function DutyWorkspace({ t, c, draft, onDraft, onOpenTask, onTeam, onAccount, onPlans, onTab }) {
      const [dragging, setDragging] = useState('')
      const [hovered, setHovered] = useState('')
      const searchRef = useRef(null)
      const runs = executionRows(c)
      const devices = c.data.devices.filter(device => device.enabled !== false)
      const { search, filter } = draft
      const target = currentDevice(c.data)
      const focusBank = serial => {
        if (serial && serial !== c.data.device) c.selectDevice(serial)
        searchRef.current?.closest('.onm-duty-bank')?.scrollIntoView({ block: 'nearest' })
        searchRef.current?.focus({ preventScroll: true })
        searchRef.current?.select()
      }
      const list = handoverTasks(c.data, search, t).filter(task =>
        filter === 'all' || (filter === 'ready' ? isRunnable(task) :
          filter === 'dailyDungeons' ? DAILY_DUNGEON_IDS.has(task.id) : task.cycle === filter))
      if (filter === 'dailyDungeons') {
        const rank = task => task.id === 'orochi' ? 0 : task.id === 'awaken' ? 1 : 2
        list.sort((left, right) => rank(left) - rank(right))
      }
      const queueAvailable = !c.offline && c.data.health?.features?.manual_queue && c.data.queue && !c.data.resourceErrors.queue && !c.data.resourceErrors.running
      const clearDrag = () => { setDragging(''); setHovered('') }
      const drop = (id, serial) => {
        clearDrag()
        const task = taskById(c.data, id)
        if (!task) return
        const reason = taskRunReason(c, task, t, serial, true)
        if (reason) { c.notify(reason, 'fail'); return }
        c.queueToAccount(serial, task.id, task.count?.supported ? task.count.value ?? task.count.default : undefined, taskDefaults(task))
      }
      const latest = runs.filter(job => !isActiveExecution(job)).slice(0, 3)
      return h('div', { className: 'onm-duty-workspace' },
        h('div', { className: 'onm-duty-track-column' },
          h('section', { className: 'onm-card onm-duty-tracks', 'aria-label': t('duty.tracks') },
            h('div', { className: 'onm-duty-section' },
              h('h2', { className: 'onm-card-title' }, h(Icon, { name: 'overview' }), t('duty.tracks')),
              h('span', { className: 'onm-count' }, c.offline || c.data.resourceErrors.devices ? '—' :
                tf(t, 'duty.onlineCount', { online: devices.filter(device => device.online).length, total: devices.length }))),
            h('div', { className: 'onm-duty-track onm-duty-track-labels', 'aria-hidden': true },
              ['duty.accountDevice', 'duty.running', 'queue.title', 'duty.next'].map(key => h('span', { key }, t(key)))),
            devices.length ? devices.map(device => {
              const serial = device.serial
              const job = runs.find(item => item.device === serial && isActiveExecution(item))
              const items = (c.data.queue?.items || []).filter(row => row.device === serial && ['queued','dispatching'].includes(row.state))
              const next = c.data.schedules.filter(item => item.enabled && !item.managed_by && item.next_run && scheduleTarget(c.data, item) === serial)
                .sort((left, right) => left.next_run - right.next_run)[0]
              const blocked = !device.online || dutyTakeover(c, serial)
              const role = job?.request?.team_group && job.request.options?.team
              const trackState = c.offline ? 'status.off' : c.data.resourceErrors.running ? 'execution.statusUnavailable' : !device.online ? 'status.deviceOff' : dutyTakeover(c, serial) ? 'duty.takeover' :
                job ? 'execution.' + job.state : items[0]?.team_group ? 'duty.waitingTeam' : 'account.idle'
              return h('article', { className: 'onm-duty-track', key: serial, 'data-selected': serial === c.data.device, 'aria-label': accountLabel(device) },
                h('div', null, h(DutyPerson, { device, open: () => onAccount(serial) }),
                  h('div', { className: 'onm-duty-actions' },
                    h(Badge, { tone: !device.online || c.offline ? 'bad' : blocked || job?.state === 'paused' ? 'warn' : job ? 'ok' : '', online: c.offline ? undefined : Boolean(device.online) }, t(trackState)),
                    !device.online && !c.offline ? h('button', { type: 'button', className: 'onm-duty-link', onClick: () => onTab('devices') }, t('duty.openDevices')) : null)),
                h('div', null, h('span', { className: 'onm-duty-cell-label' }, t('duty.running')),
                  !job ? h('span', { className: 'onm-row-sub' }, t(c.offline || c.data.resourceErrors.running ? 'execution.statusUnavailable' : 'duty.noRun')) :
                    h('div', { className: 'onm-duty-running' },
                      h('strong', null, taskName(c.data, job.task_id, t)),
                      role ? h('span', { className: 'onm-duty-role ' + role }, t('duty.' + role)) : null,
                      trackState !== 'execution.' + job.state ? h('p', { className: 'onm-row-sub' }, t('execution.' + job.state)) : null,
                      h(DutyExecutionActions, { t, c, job }))),
                h('div', null, h('span', { className: 'onm-duty-cell-label' }, t('queue.title')),
                  h(DutyQueue, { t, c, serial, items, onDrop: drop, onAdd: focusBank, drag: {
                    id: dragging, account: accountLabel(device), enabled: queueAvailable && !blocked, blocked: blocked || c.offline,
                    hover: hovered === serial, setHovered,
                  } })),
                h('div', null, h('span', { className: 'onm-duty-cell-label' }, t('duty.next')),
                  next && !c.data.resourceErrors.schedules ? h('button', { type: 'button', className: 'onm-duty-link onm-duty-next', onClick: () => onPlans(serial) },
                    h('strong', null, next.next_run_str || fmtTime(next.next_run)),
                    h('small', null, taskName(c.data, next.task_id, t))) : h('span', { className: 'onm-row-sub' }, t(c.data.resourceErrors.schedules ? 'data.schedulesUnavailable' : 'account.noNext'))))
            }) : h(ResourceEmpty, { t, c, resource: 'devices', label: 'tab.devices' }, t('duty.noDevices'),
              h('button', { type: 'button', className: 'onm-btn small', onClick: () => onTab(c.offline ? 'diagnostics' : 'devices') }, t(c.offline ? 'tab.diagnostics' : 'tab.devices')))),
          target && !c.offline && target.enabled !== false ? h('section', { className: 'onm-card onm-paz-strip' },
            h('div', null, h('h2', { className: 'onm-card-title' }, t('records.progress')),
              h('div', { className: 'onm-row-sub' }, accountLabel(target))),
            h(DutyAccountProgress, { key: target.serial, t, serial: target.serial, refreshToken: c.data.refreshedAt }),
            h('button', { type: 'button', className: 'onm-btn small', onClick: () => onAccount(target.serial) }, t('duty.paz') + ' →')) : null,
          h('section', { className: 'onm-card onm-duty-recent' },
            h('div', { className: 'onm-duty-section' }, h('h2', { className: 'onm-card-title' }, h(Icon, { name: 'history' }), t('duty.history')),
              h('button', { type: 'button', className: 'onm-duty-link', onClick: () => onTab('history') }, t('duty.allHistory') + ' →')),
            latest.length ? latest.map(job => {
              const device = c.data.devices.find(item => item.serial === job.device)
              const result = jobResult(job)
              return h('div', { key: job.id, className: 'onm-duty-result' },
                h('span', { className: 'onm-row-sub' }, fmtTime(job.created_at, true)),
                h('strong', null, taskName(c.data, job.task_id, t)),
                h('span', { className: 'onm-row-sub' }, device ? accountLabel(device) : job.device),
                h(Badge, { tone: resultTone(result) }, resultLabel(job, result, t)))
            }) : h(ResourceEmpty, { t, c, resource: 'executions', label: 'duty.history' }, t('duty.noHistory')))),
        h('section', { className: 'onm-card onm-duty-bank', 'aria-label': t('duty.bank') },
          h('div', { className: 'onm-duty-section' },
            h('h2', { className: 'onm-card-title' }, h(Icon, { name: 'bank' }), t('duty.bank')),
            h('span', { className: 'onm-count', role: 'status' }, tf(t, 'duty.matches', { count: list.length }))),
          h('div', { className: 'onm-bank-context' },
            h('span', null, t('duty.target')), h('strong', null, target ? accountLabel(target) : t('common.notSelected'))),
          h('div', { className: 'onm-search' }, h(Icon, { name: 'search' }),
            h('input', { className: 'onm-input', type: 'search', ref: searchRef,
              value: search, placeholder: t('tasks.search'), 'aria-label': t('tasks.search'),
              onChange: event => onDraft({ search: event.target.value }),
              onKeyDown: event => {
                if (event.nativeEvent?.isComposing) return
                if (event.key === 'Escape' && search) { event.preventDefault(); onDraft({ search: '' }) }
                if (event.key === 'Enter' && list.length === 1) { event.preventDefault(); onOpenTask(list[0].id, null, target?.serial) }
                if (event.key === 'ArrowDown' && list.length) {
                  event.preventDefault()
                  event.currentTarget.closest('.onm-duty-bank').querySelector('.onm-duty-task-main')?.focus()
                }
              } }),
            search ? h('button', { type: 'button', className: 'onm-duty-icon', 'aria-label': t('duty.clear'),
              onClick: () => { onDraft({ search: '' }); searchRef.current?.focus() } }, '×') : null),
          h('div', { className: 'onm-duty-filters', role: 'group', 'aria-label': t('tasks.title') },
            ['all', 'dailyDungeons', 'daily', 'weekly', 'event', 'ready'].map(value =>
              h('button', { key: value, type: 'button', className: 'onm-btn small', 'aria-pressed': filter === value,
                onClick: () => onDraft({ filter: value }) }, t('tasks.' + value)))),
          queueAvailable ? h('p', { className: 'onm-card-desc' }, t('duty.bankHint')) : null,
          h('div', { className: 'onm-duty-task-list', key: search + ':' + filter }, list.length ? list.map(task => {
            const label = taskDisplayName(task, t)
            const runnable = isRunnable(task)
            const draggable = Boolean(queueAvailable && runnable)
            const team = dutyTeamTask(task) && runnable
            return h('div', { className: 'onm-duty-task', key: task.id, 'data-runnable': runnable },
              h('button', { type: 'button', className: 'onm-duty-task-main', draggable,
                title: runnable ? label : taskState(t, task).label,
                onClick: () => onOpenTask(task.id, null, target?.serial),
                onDragStart: draggable ? event => {
                  event.dataTransfer.setData('text/plain', task.id)
                  event.dataTransfer.effectAllowed = 'copy'
                  setDragging(task.id)
                } : undefined, onDragEnd: clearDrag },
              h('span', { 'aria-hidden': true }, draggable ? '⠿' : '·'), h('strong', null, label),
              !team ? h('small', null, runnable ? cycleLabel(t, task.cycle) : taskState(t, task).label) : null),
              team ? h('button', { type: 'button', className: 'onm-duty-team-link', onClick: () => onTeam(task.id),
                'aria-label': label + ' · ' + t('duty.team') }, h(Icon, { name: 'team', size: 14 }), t('duty.team')) : null)
          }) : h(ResourceEmpty, { t, c, resource: 'catalog', label: 'data.catalog' },
            c.data.catalog.length ? t('tasks.noMatch') : t('tasks.catalogEmpty'),
            c.data.catalog.length > 0 && (search || filter !== 'all') ? h('button', { type: 'button', className: 'onm-btn small',
              onClick: () => { onDraft({ search: '', filter: 'all' }); searchRef.current?.focus() } }, t('tasks.resetFilters')) : null))))
    }

    function DutyAccountProgress({ t, serial, refreshToken }) {
      const [result, setResult] = useState(null)
      useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller
        Promise.allSettled(['daily', 'weekly'].map(cycle =>
          requestJSON(API + '/task-records?' + new URLSearchParams({ cycle, device: serial, summary: 'true' }), { signal })
        )).then(values => {
          if (signal.aborted) return
          const progress = {}
          values.forEach(({ status, value }, index) => {
            const group = value?.groups?.[0]
            if (status !== 'fulfilled') { progress[index] = { error: true }; return }
            if (value.role_mismatch) { progress[index] = { mismatch: true }; return }
            if (!group || group.period !== value.today || group.role !== value.role) return
            const items = (group.items || []).filter(item => !(group.hidden || []).includes(item.id))
            const known = items.some(item => recordStatus(item).done !== null)
            if (!known) return
            progress[index] = { captured: group.captured, done: items.filter(item => recordStatus(item).done === true).length, total: items.length }
          })
          setResult(progress)
        })
        return () => controller.abort()
      }, [serial, refreshToken])
      return h('div', { className: 'onm-duty-meters' }, ['daily','weekly'].map((cycle, index) => {
        const progress = result?.[index]
        return h('div', { className: 'onm-duty-meter', key: cycle, title: progress?.captured ? fmtTime(progress.captured) : undefined }, h('span', null, t('records.' + cycle)),
          progress?.total ? h('progress', { max: progress.total, value: progress.done, 'aria-label': t('records.' + cycle) }) : null,
          h('strong', null, progress?.total ? progress.done + '/' + progress.total :
            t(!result ? 'common.loading' : progress?.error ? 'account.readFailed' : progress?.mismatch ? 'duty.mismatch' : 'account.noReading')))
      }))
    }

    function DutyAccounts({ t, c, onSelect }) {
      if (!c.data.devices.length) {
        return h(ResourceEmpty, { t, c, resource: 'devices', label: 'tab.devices' }, t('duty.noDevices'))
      }
      return h('div', { className: 'onm-card onm-duty-account-switcher' },
        h('nav', { className: 'onm-duty-account-tabs', 'aria-label': t('account.switchDevice') },
          c.data.devices.map(device => {
            const name = instanceLabel(device)
            const character = device.observed_character
            return h('button', { type: 'button', className: 'onm-btn small', key: device.serial,
              'aria-pressed': c.data.device === device.serial, 'aria-controls': 'onm-duty-account-detail',
              title: device.serial, onClick: () => onSelect(device.serial) },
              h('strong', null, character || name),
              character && character !== name ? h('small', null, name) : null)
          })))
    }

    function DutyAccountOverview({ t, c }) {
      const [open, setOpen] = useState(false)
      if (c.offline || c.data.devices.length < 2) return null
      return h('details', { className: 'onm-card onm-details', onToggle: event => setOpen(event.currentTarget.open) },
        h('summary', null, t('account.allProgress')),
        open ? h('div', { className: 'onm-duty-account-overview' }, c.data.devices.map(device =>
          h('div', { className: 'onm-card', key: device.serial },
            h(DutyPerson, { device }),
            h(DutyAccountProgress, { t, serial: device.serial, refreshToken: c.data.refreshedAt })))) : null)
    }

    function DutyTeamDialog({ t, c, task, onClose }) {
      const candidates = c.data.devices.filter(item => item.enabled !== false)
      const selectable = candidates.filter(item => item.online && !dutyTakeover(c, item.serial))
      const [leader, setLeader] = useState(() => (selectable.find(item => item.serial === c.data.device) || selectable[0])?.serial || '')
      const [member, setMember] = useState(() => selectable.find(item => item.serial !== leader)?.serial || '')
      const [secondMember, setSecondMember] = useState('')
      const [count, setCount] = useState(String(task.count?.value ?? task.count?.default ?? ''))
      const [submitError, setSubmitError] = useState('')
      const [useCourtyardPreset, setUseCourtyardPreset] = useState(false)
      const [presetGroup, setPresetGroup] = useState(String(taskDefaults(task).preset_group ?? ''))
      const [presetTeam, setPresetTeam] = useState(String(taskDefaults(task).preset_team ?? ''))
      const ref = useRef(null)
      useEffect(() => {
        const dialog = ref.current
        if (dialog && !dialog.open) dialog.showModal()
        return () => { if (dialog?.open) dialog.close() }
      }, [])
      const supported = c.data.health?.features?.team_queue === true
      const threeSupported = task.id === 'wotu_battle' && c.data.health?.features?.team_queue_three === true
      const presetSupported = c.data.health?.features?.courtyard_preset === true && task.id !== 'wotu_battle'
      const busy = c.isBusy('team:' + task.id)
      const third = threeSupported ? secondMember : ''
      const serials = third ? [leader, member, third] : [leader, member]
      const available = serials.map(serial => selectable.find(item => item.serial === serial))
      const invalidCount = task.count?.supported && (!Number.isInteger(Number(count)) || Number(count) < 1 || Number(count) > task.count.max)
      const reason = !supported ? t('duty.teamUpgrade') : available.some(item => !item) || new Set(serials).size !== serials.length ? t('duty.teamDistinct') :
        invalidCount ? tf(t, 'task.invalidCount', { max: task.count.max }) :
          available.map(device => taskRunReason(c, task, t, device.serial, true)).find(Boolean)
      const waiting = available.some(device => device && shouldQueue(c, device.serial))
      const presetSelector = value => /^\d+$/.test(value.trim()) ? Number(value) : value.trim()
      const presetField = (label, value, update) => h(Field, { label: t(label) },
        h('input', { className: 'onm-input', type: 'text', value, maxLength: 100, required: true,
          pattern: '.*\\S.*', onChange: event => update(event.target.value) }))
      const deviceField = (role, value, excluded, update, optional = false) => {
        const label = t(optional ? 'duty.secondMember' : 'duty.' + role)
        return h('label', { className: 'onm-duty-team-field' },
        h('span', { className: 'onm-duty-role ' + role }, label),
        h('select', { className: 'onm-select', value, onChange: event => update(event.target.value), 'aria-label': label },
          h('option', { value: '', disabled: !optional }, t('common.notSelected')),
          candidates.map(device => h('option', {
            key: device.serial, value: device.serial,
            disabled: !device.online || excluded.includes(device.serial) || dutyTakeover(c, device.serial),
          }, accountLabel(device) + ' · ' + t(!device.online ? 'common.offline' : dutyTakeover(c, device.serial) ? 'plans.takeoverHeld' :
            shouldQueue(c, device.serial) ? 'duty.needsWait' : 'account.idle')))))
      }
      return h('dialog', { ref, className: 'onm-duty-dialog', 'aria-labelledby': 'onm-duty-team-title',
        onCancel: event => { event.preventDefault(); if (!busy) onClose() } },
      h('form', { onChange: () => setSubmitError(''), onSubmit: async event => {
        event.preventDefault()
        setSubmitError('')
        const preset = presetSupported && useCourtyardPreset
          ? { group: presetSelector(presetGroup), team: presetSelector(presetTeam) } : undefined
        if (!reason && !busy && await c.queueTeam(task.id, leader, member, task.count?.supported ? Number(count) : undefined, preset, setSubmitError, third)) onClose()
      } },
        h('div', { className: 'onm-duty-section' },
          h('h2', { className: 'onm-card-title', id: 'onm-duty-team-title' }, t('duty.team') + ' · ' + taskDisplayName(task, t)),
          h('button', { type: 'button', className: 'onm-btn small', onClick: onClose, disabled: busy, 'aria-label': t('actions.close') }, '×')),
        h('p', { className: 'onm-card-desc' }, t(task.id === 'wotu_battle' ? 'duty.wotu' : 'duty.invite')),
        h('div', { className: 'onm-duty-team-fields' },
          deviceField('leader', leader, [member, third], setLeader),
          h('button', { type: 'button', className: 'onm-btn small', disabled: !leader || !member || busy, 'aria-label': t('duty.swap'),
            onClick: () => { setLeader(member); setMember(leader) } }, '⇄'),
          deviceField('member', member, [leader, third], setMember)),
        threeSupported ? deviceField('member', third, [leader, member], setSecondMember, true) : null,
        task.count?.supported ? h(Field, { label: t('task.count') },
          h('input', { className: 'onm-input', type: 'number', value: count, min: 1, max: task.count.max, required: true,
            onChange: event => setCount(event.target.value) })) : null,
        presetSupported ? h('label', { className: 'onm-duty-preset-toggle' },
          h('input', { type: 'checkbox', checked: useCourtyardPreset,
            onChange: event => setUseCourtyardPreset(event.target.checked) }), t('duty.courtyardPreset')) : null,
        presetSupported && useCourtyardPreset ? h(React.Fragment, null,
          presetField('duty.courtyardGroup', presetGroup, setPresetGroup),
          presetField('duty.courtyardTeam', presetTeam, setPresetTeam)) : null,
        h('p', { className: 'onm-duty-team-preview', role: 'status' }, reason || t(waiting ? 'duty.teamWait' : 'duty.teamReady')),
        submitError ? h('p', { role: 'alert', className: 'onm-field-error' }, submitError) : null,
        h('div', { className: 'onm-duty-actions onm-duty-dialog-actions' },
          h('button', { type: 'button', className: 'onm-btn small', onClick: onClose, disabled: busy }, t('actions.close')),
          h('button', { type: 'submit', className: 'onm-btn primary', disabled: Boolean(reason) || busy }, t(busy ? 'task.submitting' : 'duty.teamSubmit')))))
    }

    function ConsolePage(props) {
      const provided = props && typeof props.t === 'function' ? props.t : null
      const t = useCallback((key) => {
        if (provided) {
          const value = provided(key)
          if (value !== key) return value
        }
        return ZH[key] || key
      }, [provided])
      const consoleState = useConsole(t)
      const [tab, setTab] = useState('overview')
      const [teamId, setTeamId] = useState(null)
      const [historyScope, setHistoryScope] = useState('')
      const root = useRef(null)
      const [historyFilter, setHistoryFilter] = useState('all')
      const [theme, setTheme] = useState(savedTheme)
      const changeTheme = value => {
        setTheme(value)
        try { localStorage.setItem('onmyoji.theme', value) } catch { /* optional */ }
      }
      const [compact, setCompact] = useState(() => {
        try { return localStorage.getItem('onmyoji.compact') === '1' } catch { return false }
      })
      const toggleCompact = () => {
        setCompact(!compact)
        try { localStorage.setItem('onmyoji.compact', compact ? '0' : '1') } catch { /* optional */ }
      }
      const positions = useRef({})
      const openTab = next => {
        if (next === tab) { if (root.current) root.current.scrollTop = 0; return }
        positions.current[tab] = root.current?.scrollTop || 0
        setTab(next)
      }
      React.useLayoutEffect(() => {
        if (root.current) root.current.scrollTop = positions.current[tab] || 0
      }, [tab])
      const [detailId, setDetailId] = useState(null)
      const [runDevice, setRunDevice] = useState('')
      const [requestDraft, setRequestDraft] = useState(null)
      const [taskDrafts, setTaskDrafts] = useState({})
      const [drafts, setDrafts] = useState({ tasks: { search: '', filter: 'all', visible: 24 }, plans: { text: '', device: '' }, devices: { serial: '', name: '' } })
      const selectAccount = useCallback(serial => {
        if (serial === consoleState.data.device) return
        consoleState.selectDevice(serial)
        setDrafts(prev => prev.plans.device ? prev : { ...prev, plans: {
          ...prev.plans, preview: null, _revision: (prev.plans._revision || 0) + 1,
        } })
      }, [consoleState.data.device, consoleState.selectDevice])
      const c = { ...consoleState, selectDevice: selectAccount }
      const recordsDevice = c.offline ? null : currentDevice(c.data)
      const updateDraft = (page, patch) => setDrafts((prev) => {
        const { __expected, ...values } = patch
        const revision = prev[page]._revision || 0
        if (__expected !== undefined && __expected !== revision) return prev
        return { ...prev, [page]: { ...prev[page], ...values, _revision: revision + 1 } }
      })
      const task = detailId ? taskById(c.data, detailId) : null
      const closeDetail = useCallback(() => setDetailId(null), [])
      const openTask = useCallback((id, request, device) => {
        setRequestDraft(request ? { count: request.count, options: request.options } : null)
        setRunDevice(device || '')
        if (id) setDetailId(id)
      }, [])
      const teamTask = teamId ? taskById(c.data, teamId) : null
      const onAccount = serial => { positions.current.records = 0; selectAccount(serial); openTab('records') }
      const showHistory = () => { setHistoryScope(''); setHistoryFilter('all'); positions.current.history = 0; openTab('history') }

      return h(ErrorBoundary, null,
        h('div', { className: 'onm-root onm-duty', 'data-theme': theme },
          h('style', null, CSS),
          h('div', { className: 'onm-shell' + (compact ? ' is-compact' : '') },
          h(DutyHeader, { t, c, tab, onTab: openTab, compact, onCompact: toggleCompact, theme, onTheme: changeTheme }),
          h('div', { className: 'onm-page', ref: root },
            Object.keys(c.data.resourceErrors).length ? h('section', { className: 'onm-notice fail' },
              h('div', null, h('strong', { role: 'status' }, t(c.offline ? 'diag.healthOffline' : 'data.partial')),
                h('details', { className: 'onm-details' }, h('summary', null, t('data.errorDetails')),
                  Object.entries(c.data.resourceErrors).map(([key, message]) => h('p', { key },
                    t(resourceLabels[key] || 'data.maintenance') + ' · ' + message)))),
              h('div', { className: 'onm-hstack' },
                c.offline && tab !== 'diagnostics' ? h('button', { type: 'button', className: 'onm-btn small',
                  onClick: () => openTab('diagnostics') }, t('tab.diagnostics')) : null,
                h('button', { type: 'button', className: 'onm-btn small', disabled: c.isBusy('refresh'),
                  onClick: c.refresh }, t(c.isBusy('refresh') ? 'common.loading' : 'actions.retry')))) : null,
            h('main', { key: tab, className: 'onm-main', 'data-view': tab, 'aria-busy': c.loading || undefined },
              c.loading ? h('p', { className: 'onm-card', role: 'status' }, t('common.loading')) :
              tab === 'overview' ? h(DutyWorkspace, { t, c, draft: drafts.tasks, onDraft: patch => updateDraft('tasks', patch),
                onOpenTask: openTask, onTeam: setTeamId, onAccount, onTab: next => next === 'history' ? showHistory() : openTab(next),
                onPlans: serial => { positions.current.plans = 0; selectAccount(serial); updateDraft('plans', { allAccounts: false }); openTab('plans') } })
                : tab === 'records' ? [
                  h(DutyAccounts, { key: 'accounts', t, c, onSelect: selectAccount }),
                  h('section', { key: 'details', id: 'onm-duty-account-detail', className: 'onm-duty-account-detail',
                    'aria-label': recordsDevice ? accountLabel(recordsDevice) + ' · ' + t('tasks.details') : t('tab.records') },
                    h(TaskRecords, { key: recordsDevice?.serial || 'record', t, c, onOpenTask: openTask, device: recordsDevice,
                      features: c.data.health?.features, automation: h(GuardPanel, { t, c }), onAccountRead: c.loadAll,
                      warmDevice: c.warmDevice, warming: c.isBusy('warm:' + recordsDevice?.serial),
                      switchCharacter: c.offline ? null : c.switchCharacter,
                      switching: c.isBusy('switch-character:' + recordsDevice?.serial),
                      executions: c.data.executions })),
                  h(DutyAccountOverview, { key: 'progress', t, c }),
                ] : tab === 'plans' ? h(Plans, { t, c, draft: { ...drafts.plans, allAccounts: drafts.plans.allAccounts ?? true },
                  onDraft: patch => updateDraft('plans', patch) })
                  : tab === 'history' ? [
                    h('div', { className: 'onm-toolbar', key: 'filters' },
                      h('select', { className: 'onm-select', 'aria-label': t('duty.byAccount'), value: historyScope,
                        onChange: event => setHistoryScope(event.target.value) },
                        h('option', { value: '' }, t('duty.accounts')),
                        c.data.devices.map(device => h('option', { key: device.serial, value: device.serial }, accountLabel(device)))),
                      h('div', { className: 'onm-records-switch', role: 'group', 'aria-label': t('history.filter') },
                        [['all', 'tasks.all'], ['active', 'duty.running'], ['review', 'history.review']].map(([id, key]) =>
                          h('button', { key: id, type: 'button', className: 'onm-btn small', 'aria-pressed': historyFilter === id,
                            onClick: () => setHistoryFilter(id) }, t(key))))),
                    h(ExecutionPanel, { key: 'history', t, c, scope: historyScope, filter: historyFilter, onAccount, onOpenTask: openTask }),
                  ] : tab === 'devices' ? h(Devices, { t, c, onAccount, draft: drafts.devices, onDraft: patch => updateDraft('devices', patch) })
                    : [h(Diagnostics, { key: 'diagnostics', t, c }), h(Rail, { key: 'observation', t, c })]))),
          teamTask ? h(DutyTeamDialog, { key: teamTask.id, t, c, task: teamTask, onClose: () => setTeamId(null) }) : null,
          task ? h(TaskDetail, { key: task.id, t, c, task, runDevice, onClose: closeDetail, draft: requestDraft || taskDrafts[task.id],
            onDraft: (patch) => requestDraft ? setRequestDraft(prev => ({ ...prev, ...patch })) : setTaskDrafts((prev) => ({ ...prev, [task.id]: { ...prev[task.id], ...patch } })),
            onSaved: () => setTaskDrafts((prev) => { const next = { ...prev }; delete next[task.id]; return next }) }) : null,
          c.toast ? h('div', {
            className: 'onm-toast' + (c.toast.tone === 'fail' ? ' fail' : ''),
            role: c.toast.tone === 'fail' ? 'alert' : 'status',
          }, c.toast.message) : null,
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'zh', DICTS.zh))
        ctx.effect(() => ctx.locale.register(NS, 'zh-CN', DICTS.zh))
        ctx.effect(() => ctx.locale.register(NS, 'en', DICTS.en))
        ctx.effect(() => ctx.locale.register(NS, 'en-US', DICTS.en))
        const t = ctx.locale.bind(NS)

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'onmyoji',
          order: 20,
          label: () => {
            const value = t('panel.label')
            return value === 'panel.label' ? 'Onmyoji' : value
          },
        }, PanelIcon))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'onmyoji',
          locale: NS,
        }, ConsolePage))
      },
    }
  },
})
