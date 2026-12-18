import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

function fixture(fetch = async () => ({ ok: true, text: async () => '{"ok":true}' })) {
  let cursor = 0
  const effects = [], timers = []
  const state = []
  const hook = (initial) => {
    const index = cursor++
    if (!(index in state)) state[index] = typeof initial === 'function' ? initial() : initial
    return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value }]
  }
  const React = {
    Component: class {}, createElement: (type, props, ...children) => ({ type, key: props?.key, props: props || {}, children: children.flat(Infinity) }),
    useState: hook, useRef: initial => hook(() => ({ current: initial }))[0],
    useCallback: callback => callback, useEffect: callback => effects.push(callback), useMemo: callback => callback(),
  }
  let audit
  const window = { __ModuleLoader__: { load: ({ factory }) => {
    factory(() => React)
    audit = window.audit
  } } }
  const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8').replace(
    "    return {\n      inject: ['slots', 'locale'],",
    "    window.audit = { useConsole, taskTarget, manualTarget, scheduleTarget, taskRunReason, executionRows, displayedResultState, unsupportedResult, executionBadgeLabel, AccountCards, AccountWorkbench, handoverTasks, Tasks, TaskDetail, TaskRecords, AccountAssets, AccountChangeCard, ScrollAssistant, ReferenceFileImport, ReportHistory, Plans, safeConsoleHref, TEXT, Diagnostics, Rail, Devices, BucketSummary, GuardPanel, ExecutionPlaybackButton, isActiveExecution, DutyHeader, DutyWorkspace, DutyAccounts, DutyAccountProgress, ResourceEmpty, Appearance, savedTheme, jobResult, resultLabel, recordTask };\n    return {\n      inject: ['slots', 'locale'],",
  )
  vm.runInNewContext(source, { window, fetch, console, URL, URLSearchParams, AbortController, setTimeout, clearTimeout, setInterval: (callback, delay) => { timers.push({callback, delay}); return timers.length }, clearInterval: () => {} })
  return { audit, effects, timers, renderDevices: props => { cursor = 0; return audit.Devices(props) }, renderWorkbench: props => { cursor = 0; return audit.AccountWorkbench(props) }, renderRail: props => { cursor = 0; return audit.Rail(props) }, renderDiagnostics: props => { cursor = 0; return audit.Diagnostics(props) }, renderRecords: device => { cursor = 0; return audit.TaskRecords({ t: key => key, device }) }, render: () => { cursor = 0; return audit.useConsole(key => key) },
    renderAppearance: props => { cursor = 0; return audit.Appearance(props) },
    renderTaskDetail: props => { cursor = 0; return audit.TaskDetail(props) },
    renderScroll: props => { cursor = 0; return audit.ScrollAssistant(props) },
    renderReferenceImport: props => { cursor = 0; return audit.ReferenceFileImport(props) },
    renderAccountAssets: props => { cursor = 0; return audit.AccountAssets(props) },
    renderReportHistory: props => { cursor = 0; return audit.ReportHistory(props) } }
}

function nodes(tree) {
  return (Array.isArray(tree) ? tree : [tree]).flatMap(node => node && typeof node === 'object'
    ? [node, ...nodes(node.children || [])] : [])
}

test('a paused execution stays active and its control resumes the same job', async () => {
  const f = fixture()
  const calls = []
  const c = { data: { health: { features: { execution_playback: true } } },
    isBusy: () => false, pauseDevice: (...args) => calls.push(args) }
  const running = { id: 'a'.repeat(32), device: 'device-a', state: 'running' }
  const paused = { ...running, state: 'paused', finished_at: null }
  const props = { t: key => key, c }
  const first = f.audit.ExecutionPlaybackButton({ ...props, job: running })
  assert.deepEqual([...first.children], ['actions.pauseTask'])
  first.props.onClick()
  assert.equal(f.audit.isActiveExecution(paused), true)
  assert.equal(f.audit.isActiveExecution({ ...paused, finished_at: 10 }), false)
  const second = f.audit.ExecutionPlaybackButton({ ...props, job: paused })
  assert.deepEqual([...second.children], ['actions.resumeTask'])
  second.props.onClick()
  assert.deepEqual(calls, [[running.device, running.id, false], [running.device, running.id, true]])
  c.data.health.features.execution_playback = false
  assert.equal(f.audit.ExecutionPlaybackButton({ ...props, job: running }), null)
})

test('asset changes follow the selected role and retain a confirmed zero', async () => {
  const calls = []
  const f = fixture(async path => {
    calls.push(path)
    return { ok: true, text: async () => '{"available":false,"items":[],"total":null}' }
  })
  const props = { role: 'role-a', snapshot: 'snapshot-a', revision: 0 }
  const changes = nodes(f.renderAccountAssets(props)).find(node => node.children.includes('资产变动'))
  changes.props.onClick()
  f.renderAccountAssets(props)
  f.effects.pop()()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(calls, ['/onmyoji/api/task-records/assets?role=role-a&snapshot=snapshot-a&domain=changes&offset=0&search=&change_kind=currencies'])
  const change = f.audit.AccountChangeCard({ row: { label: 'coin', before: 10, after: 0, delta: -10 }, kind: 'currencies' })
  assert.ok(nodes(change).some(node => node.children.includes('10 → 0 · -10')))
})

test('reference files preview before writing and refresh only after confirmation', async () => {
  const calls = []
  const file = { name: 'lineup.json' }
  const f = fixture(async (path, options) => {
    calls.push([path, options.body])
    return { ok: true, text: async () => path.endsWith('/preview') ? '{"count":1,"titles":["阵容样本"]}' : '{"imported":1}' }
  })
  let refreshed = 0
  const props = { kind: 'lineup', onSaved: () => { refreshed += 1 } }
  const input = nodes(f.renderReferenceImport(props)).find(node => node.props.type === 'file')
  input.props.onChange({ currentTarget: { files: [file], value: file.name } })
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(calls, [['/onmyoji/api/task-records/reference-import/lineup/preview', file]])
  assert.equal(refreshed, 0)
  const confirm = nodes(f.renderReferenceImport(props)).find(node => node.children.includes('确认导入'))
  await confirm.props.onClick()
  assert.deepEqual(calls.at(-1), ['/onmyoji/api/task-records/reference-import/lineup', file])
  assert.equal(refreshed, 1)
})

test('scroll reminders submit the selected role and a Beijing timestamp', async () => {
  const calls = []
  const f = fixture(async (path, options) => {
    calls.push({ path, body: options.body })
    return { ok: true, text: async () => '{"items":[]}' }
  })
  const props = { role: 'role-a', initialTitle: '追忆绘卷' }
  const date = nodes(f.renderScroll(props)).find(node => node.props.type === 'datetime-local')
  date.props.onChange({ target: { value: '2026-11-12T18:00' } })
  const form = nodes(f.renderScroll(props)).find(node => node.type === 'form')
  await form.props.onSubmit({ preventDefault() {} })
  assert.equal(calls[0].path, '/onmyoji/api/task-records/scroll-reminders')
  assert.deepEqual(JSON.parse(calls[0].body), {
    role: 'role-a', reminder_id: '', title: '追忆绘卷', target: null, progress: null,
    remind_at: '2026-11-12T18:00:00+08:00', complete: false,
  })
})

test('saved report history is loaded on demand and shows failures', async () => {
  const calls = []
  const f = fixture(async path => {
    calls.push(path)
    return { ok: false, status: 500, text: async () => '{"detail":"历史读取失败"}' }
  })
  const props = { t: key => key, c: { data: { device: 'offline', devices: [{ serial: 'offline' }] } } }
  const details = f.renderReportHistory(props)
  assert.equal(f.effects.pop()(), undefined)
  assert.deepEqual(calls, [])
  details.props.onToggle({ currentTarget: { open: true } })
  f.renderReportHistory(props)
  f.effects.pop()()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(calls, ['/onmyoji/api/run-reports?device=offline'])
  assert.ok(nodes(f.renderReportHistory(props)).some(node => node.children.includes('历史读取失败')))
})

test('task records preview before saving and show the imported role and snapshot', async () => {
  const calls = []
  const role = { role: 'role-b', name: '导入的角色', server: '测试区' }
  const captured = '2026-11-11T09:00:00+08:00'
  const file = { name: 'current-data.json' }
  const f = fixture(async (path, options = {}) => {
    calls.push([path, options.body])
    const value = path.endsWith('/preview') ? { ...role, id: 'snap-b', captured }
      : path.endsWith('/import') ? { role: role.role }
        : path.includes('snapshot=snap-b') ? {
          roles: [role], role: role.role, snapshots: [{ id: 'snap-b', captured }],
          groups: [{ ...role, period: '2026-11-11', captured, hidden: [], items: [
            { id: 'done', name: '完成任务', observed: { done: true } },
            { id: 'pending', name: '未完成任务', observed: { done: false } },
            { id: 'unknown', name: '缺数据任务', observed: null },
          ] }],
        } : { roles: [], role: '', snapshots: [], groups: [] }
    return { ok: true, text: async () => JSON.stringify(value) }
  })
  const flush = () => new Promise(resolve => setImmediate(resolve))
  f.renderRecords()
  f.effects.pop()()
  await flush()
  const input = nodes(f.renderRecords()).find(node => node.type === 'input' && node.props.type === 'file')
  input.props.onChange({ currentTarget: { files: [file], value: file.name } })
  await flush()
  const confirm = nodes(f.renderRecords()).find(node => node.children.includes('records.confirm'))
  assert.ok(confirm)
  assert.equal(calls.at(-1)[0], '/onmyoji/api/task-records/preview')
  assert.equal(calls.at(-1)[1], file)
  await confirm.props.onClick()
  assert.equal(calls.at(-1)[0], '/onmyoji/api/task-records/import')
  f.renderRecords()
  f.effects.pop()()
  await flush()
  assert.equal(calls.at(-1)[0], '/onmyoji/api/task-records?cycle=daily&role=role-b&snapshot=snap-b')
  const page = nodes(f.renderRecords())
  assert.ok(page.some(node => node.children.includes('导入的角色 · 测试区 · 2026-11-11')))
  assert.equal(page.find(node => node.type === 'progress').props.value, 1)
  for (const status of ['done', 'pending', 'unknown']) {
    assert.ok(page.some(node => node.children.includes('records.' + status)))
  }
})

test('task records capture only from selected 5575 and refresh the returned role', async () => {
  let finishCapture
  const calls = []
  const f = fixture(async (path, options = {}) => {
    calls.push([path, options.body])
    if (path.endsWith('/capture')) {
      return new Promise(resolve => {
        finishCapture = () => resolve({ ok: true, text: async () => '{"role":"captured-role"}' })
      })
    }
    return { ok: true, text: async () => '{"roles":[],"snapshots":[],"groups":[]}' }
  })
  const capture = serial => nodes(f.renderRecords({ serial, online: true })).find(node => node.children.includes('records.capture'))
  const other = capture('emulator-5554')
  assert.equal(other.props.disabled, true)
  await other.props.onClick()
  assert.equal(calls.length, 0)

  const button = capture('127.0.0.1:5575')
  assert.equal(button.props.disabled, false)
  const pending = button.props.onClick()
  await button.props.onClick()
  assert.deepEqual(calls, [['/onmyoji/api/task-records/capture', '{"serial":"127.0.0.1:5575"}']])
  finishCapture()
  await pending
  f.renderRecords({ serial: '127.0.0.1:5575', online: true })
  f.effects.pop()()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(calls.at(-1)[0], '/onmyoji/api/task-records?cycle=daily&role=captured-role&snapshot=&device=127.0.0.1%3A5575')
})

test('refreshing does not unlock a pending schedule or permit duplicate submissions', async () => {
  let finish, submissions = 0
  const f = fixture(async (path, options = {}) => {
    if (path === '/onmyoji/api/schedules' && options.method === 'POST') {
      submissions++
      if (submissions === 1) {
        return new Promise(resolve => { finish = () => resolve({ ok: true, text: async () => '{"ok":true}' }) })
      }
    }
    return { ok: true, text: async () => '{"ok":true}' }
  })
  const first = f.render().createSchedule('daily', 'device-a')
  await f.render().refresh()
  assert.equal(f.render().isBusy('schedule:create'), true)
  await f.render().createSchedule('duplicate', 'device-a')
  assert.equal(submissions, 1)
  finish()
  await first
  assert.equal(f.render().isBusy('schedule:create'), false)
})

test('character switch submits the PAZ profile ID with the requested device only', async () => {
  const calls = []
  const f = fixture(async (path, options = {}) => {
    if (options.method === 'POST') calls.push([path, JSON.parse(options.body)])
    return { ok: true, text: async () => '{"ok":true}' }
  })
  await f.render().switchCharacter('127.0.0.1:5555', 'saved-role-id')
  assert.deepEqual(calls, [['/onmyoji/api/autostart/warmup', {
    serial: '127.0.0.1:5555', role: 'saved-role-id',
  }]])
})

test('task targets preserve explicit assignments and otherwise follow the selected device', () => {
  const { audit } = fixture()
  assert.equal(audit.taskTarget({ device: 'selected' }, { device: { assigned: 'assigned' } }), 'assigned')
  assert.equal(audit.taskTarget({ device: 'selected' }, { device: { assigned: '' } }), 'selected')
  assert.equal(audit.manualTarget({ device: 'selected' }, { device: { assigned: 'assigned' } }), 'selected')
})

test('account cards isolate running jobs and schedules for three devices', () => {
  const { audit } = fixture()
  const t = key => key === 'account.next' ? '{time} {task}' : key
  const chosen = []
  const c = { offline: false, selectDevice: serial => chosen.push(serial), data: {
    device: 'b', devices: [{ serial: 'a', online: false }, { serial: 'b', online: true }, { serial: 'c', online: true }],
    schedules: [{ task_id: 'plan-c', device_serial: 'c', enabled: true, next_run: 1794450000 }],
    executions: [{ id: 'job-a', device: 'a', task_id: 'run-a', state: 'running' }], running: {},
  } }
  const cards = nodes(audit.AccountCards({ t, c })).filter(node => node.type === 'button')
  const text = card => nodes(card).flatMap(node => node.children).filter(child => typeof child === 'string').join(' ')
  assert.equal(cards.length, 3)
  assert.match(text(cards[0]), /run-a/)
  assert.equal(cards[1].props['aria-pressed'], true)
  assert.match(text(cards[2]), /plan-c/)
  cards[2].props.onClick()
  assert.deepEqual(chosen, ['c'])
  assert.equal(audit.scheduleTarget(c.data, { task_id: 'unassigned' }), 'b')
})

test('script completion without business evidence is shown as needing review', () => {
  const { audit } = fixture()
  const result = { ok: true, state: 'succeeded', business: { verified: false } }
  assert.equal(audit.displayedResultState(result), 'unverified')
  assert.equal(audit.displayedResultState(result, 'stopped'), 'stopped')
  assert.equal(audit.displayedResultState({ ...result, business: { verified: true } }), 'succeeded')
})

test('D05: UNSUPPORTED capability gap gets a dedicated displayed state and badge label', () => {
  const { audit } = fixture()
  const gap = { ok: false, state: 'failed', capability_gap: 'UNSUPPORTED', business: {} }
  assert.equal(audit.unsupportedResult(gap), true)
  assert.equal(audit.displayedResultState(gap, 'failed'), 'unsupported')
  assert.equal(audit.executionBadgeLabel('unsupported', key => key), '能力暂缺，需人工补齐')
  assert.equal(audit.executionBadgeLabel('failed', key => key), 'execution.failed')
})

test('D05: all structured UNSUPPORTED spellings outrank needs_review and plain failures', () => {
  const { audit } = fixture()
  assert.equal(audit.displayedResultState(
    { ok: false, status_code: 'UNSUPPORTED', business: {} }, 'failed'), 'unsupported')
  assert.equal(audit.displayedResultState(
    { ok: false, status: 'UNSUPPORTED', business: {} }, 'failed'), 'unsupported')
  assert.equal(audit.displayedResultState(
    { ok: false, business: { capability_gap: 'UNSUPPORTED', needs_review: true } }, 'failed'), 'unsupported')
  assert.equal(audit.displayedResultState(
    { ok: false, state: 'failed', business: {} }, 'failed'), 'failed')
  assert.equal(audit.displayedResultState(
    { ok: false, state: 'interrupted', business: {} }), 'interrupted')
})

test('D05: locales expose interrupted and unsupported execution labels once each', () => {
  const { audit } = fixture()
  for (const key of ['execution.interrupted', 'execution.unsupported']) {
    const rows = audit.TEXT.filter(([name]) => name === key)
    assert.equal(rows.length, 1, key)
    assert.ok(rows[0][1] && rows[0][2], key)
  }
})

test('unknown execution status blocks submission without treating a healthy service as offline', () => {
  const { audit } = fixture()
  const c = { offline: false, data: { device: 'a', resourceErrors: { running: 'unavailable' }, devices: [], running: {} }, isBusy: () => false }
  assert.equal(audit.taskRunReason(c, { enabled: true, entry_state: 'ready' }, key => key), 'execution.statusUnavailable')
})

test('task detail rejects invalid runs and keeps an unassigned task following the device', () => {
  const { audit } = fixture()
  const c = { offline: false, busy: '', data: { device: 'a', resourceErrors: {}, devices: [{ serial: 'a', online: true }], executions: [], running: {} }, isBusy: () => false }
  const task = { id: 'task', name: 'Task', enabled: true, entry_state: 'ready', device: { assigned: '' }, count: { supported: true, value: 0, max: 99 } }
  const tree = nodes(audit.TaskDetail({ t: key => key, c, task, onClose: () => {} }))
  assert.equal(tree.find(node => node.type === 'select').props.value, '')
  assert.equal(tree.find(node => node.type === 'button' && node.children.includes('actions.run')).props.disabled, true)
  assert.equal(tree.find(node => node.type === 'button' && node.children.includes('actions.save')).props.disabled, true)
})

test('locales have identical keys and no duplicate entries', () => {
  const { audit } = fixture()
  const keys = audit.TEXT.map(([key]) => key)
  assert.equal(new Set(keys).size, keys.length)
  assert.ok(audit.TEXT.every(row => row.length === 3 && row.every(value => typeof value === 'string')))
})

test('console links accept only HTTP URLs without embedded credentials', () => {
  const {audit} = fixture()
  assert.equal(audit.safeConsoleHref('javascript:alert(1)'), 'http://127.0.0.1:8787')
  assert.equal(audit.safeConsoleHref('data:text/html,unsafe'), 'http://127.0.0.1:8787')
  assert.equal(audit.safeConsoleHref('https://user:password@example.invalid/'), 'http://127.0.0.1:8787')
  assert.equal(audit.safeConsoleHref('http://127.0.0.1:1234/'), 'http://127.0.0.1:1234/')
})

test('execution stop uses its ID rather than stopping a later run on the device', async () => {
  const requests=[]
  const f=fixture(async (path, options={})=>{
    if(options.method==='POST') requests.push(path)
    return {ok:true,text:async()=>'{"ok":true}'}
  })
  const id='a'.repeat(32)
  await f.render().stopDevice('device-a', id)
  assert.deepEqual(requests, ['/onmyoji/api/executions/'+id+'/stop'])
})

test('schedule run selects asynchronous execution only when advertised', async () => {
  const requests=[]
  const f=fixture(async (path, options={})=>{
    if(options.method==='POST') requests.push(path)
    return {ok:true,text:async()=>JSON.stringify(path.endsWith('/health')
      ? {ok:true,features:{schedule_executions:true}} : {ok:true})}
  })
  await f.render().refresh()
  await f.render().runSchedule('plan-a')
  assert.deepEqual(requests, ['/onmyoji/api/schedules/plan-a/executions'])
})


test('diagnostics starts with troubleshooting and reveals only the chosen maintenance panel', () => {
  const f=fixture(); let baselines=0, checks=0;
  const c={data:{health:{ok:true,instance:{kind:'portable'}},scheduler:{running:true},oas:{dirty_count:36},
    backend:{root:'/fixture/repo',canStart:false},oasRuntime:{exists:true,canUpdate:true,tracked_dirty:26},
    baseline:{canBaseline:true,baselines:[]},backendRuntime:{installed:true,running:true},modules:{modules:[]}},
    pendingKeys:[],offline:false,isBusy:()=>false,createBaseline:()=>{baselines++},checkOasRuntime:()=>{checks++}};
  const render=()=>nodes(f.renderDiagnostics({t:key=>key,c}));
  const button=(tree,label)=>tree.find(n=>n.type==='button' && nodes(n).some(x=>x.children.includes(label)));
  let tree=render();
  assert.ok(button(tree,'diag.exportSupport'));
  assert.equal(button(tree,'actions.stopService'),undefined);
  assert.equal(button(tree,'diag.backendInstall'),undefined);
  assert.equal(button(tree,'diag.baselineCreate'),undefined);
  button(tree,'diag.maintainOas').props.onClick();tree=render();
  assert.equal(button(tree,'diag.baselineCreate'),undefined);
  const disclosure=button(tree,'diag.baseline');
  assert.equal(disclosure.props['aria-expanded'],false);
  disclosure.props.onClick();tree=render();
  assert.equal(button(tree,'diag.baseline').props['aria-expanded'],true);
  button(tree,'diag.baselineCreate').props.onClick();assert.equal(baselines,1);
  button(tree,'diag.mirrorTitle').props.onClick();tree=render();
  assert.equal(button(tree,'diag.baselineCreate'),undefined);
  assert.equal(button(tree,'diag.oasUpdateNow').props.disabled,true);
  button(tree,'actions.checkUpdate').props.onClick();assert.equal(checks,1);
  button(tree,'diag.advanced').props.onClick();tree=render();
  button(tree,'diag.actions').props.onClick();tree=render();
  assert.equal(button(tree,'actions.stopService'),undefined);
  assert.equal(button(tree,'diag.backendStop'),undefined);
  tree.find(node=>node.type==='details' && node.key==='service').props.onToggle({ currentTarget: { open: true } });
  tree=render();
  assert.ok(button(tree,'diag.backendStop'));
  assert.ok(button(tree,'diag.moduleRestart'));
  button(tree,'diag.summary').props.onClick();tree=render();
  assert.equal(button(tree,'actions.stopService'),undefined);
  assert.ok(button(tree,'diag.exportSupport'));
})


test('observation content stays unmounted until requested and expansion does not capture a screen', () => {
  const f=fixture();let captures=0;
  const props={t:key=>key,c:{data:{devices:[],recent:[]},shot:{},refreshScreenshot:()=>{captures++}}};
  let tree=nodes(f.renderRail(props));
  assert.equal(tree.some(n=>n.props.className==='onm-shot'),false);
  tree.find(n=>n.type==='button').props.onClick();
  tree=nodes(f.renderRail(props));
  assert.equal(tree.some(n=>n.props.className==='onm-shot'),true);
  assert.equal(captures,0);
  tree.find(n=>n.props['aria-controls']==='onm-observation-content').props.onClick();
  assert.equal(nodes(f.renderRail(props)).some(n=>n.props.className==='onm-shot'),false);
})


test('newer live state survives an older full refresh', async () => {
let mode='initial', release;
const job={id:'a'.repeat(32),device:'test',task_id:'test'};
const f=fixture(async path=>{
  const snapshot=mode;
  if(snapshot==='old-full' && path==='/onmyoji/backend/status') await new Promise(resolve=>{release=resolve});
  let value={ok:true};
  if(path.endsWith('/health')) value={ok:true,features:{executions:true}};
  if(path.endsWith('/executions')) value={ok:true,executions:[{...job,state:snapshot==='new-live'?'succeeded':'running'}]};
  if(path.endsWith('/running')) value={ok:true,running:snapshot==='new-live'?{}:{test:{task_id:'test'}}};
  return {ok:true,text:async()=>JSON.stringify(value)};
});
f.render();
const initialEffects=[...f.effects];
initialEffects.forEach(effect=>effect());
await f.render().refresh();
f.render();
mode='old-full';
const pending=f.render().refresh();
await new Promise(resolve=>setImmediate(resolve));
assert.ok(release);
mode='new-live';
await f.timers.find(item=>item.delay===3000).callback();
const afterLive=f.render().data.executions[0].state;
release();await pending;
const afterFull=f.render().data.executions[0].state;
assert.equal(afterLive,'succeeded');assert.equal(afterFull,'succeeded');

})

function standaloneFixture(fetch) {
  const source = readFileSync(new URL('../../../web/ui.js', import.meta.url), 'utf8')
    .split('document.addEventListener("click"')[0]
  const sandbox = { location:{protocol:'http:'}, localStorage:{getItem:()=>null,setItem:()=>{}},
    fetch, URL, AbortController, setTimeout, clearTimeout, console }
  vm.runInNewContext(source + '\nrender = () => {}; globalThis.audit = {state, loadAll, refreshLive};', sandbox)
  return sandbox.audit
}

for (const surface of ['plugin', 'standalone']) {
  for (const older of ['full', 'live']) {
    test(`${surface}: stale ${older} failures cannot erase newer execution or health state`, async () => {
      let mode='initial', release
      const job={id:'b'.repeat(32),device:'test',task_id:'test'}
      const fetch=async path=>{
        const snapshot=mode
        if (snapshot==='old' && path.endsWith('/health')) {
          await new Promise(resolve=>{release=resolve})
          throw new Error('old health failure')
        }
        const value=path.endsWith('/health')?{ok:true,features:{executions:true}}
          :path.endsWith('/executions')?{ok:true,executions:[{...job,state:snapshot==='old'?'running':'succeeded'}]}
          :path.endsWith('/running')?{ok:true,running:snapshot==='old'?{test:{task_id:'test'}}:{}}
          :{ok:true}
        return {ok:true,text:async()=>JSON.stringify(value)}
      }
      let full, live, data, offline
      if(surface==='plugin') {
        const f=fixture(fetch)
        f.render(); [...f.effects].forEach(effect=>effect())
        full=()=>f.render().refresh()
        live=()=>f.timers.find(item=>item.delay===3000).callback()
        data=()=>f.render().data
        offline=()=>f.render().offline
      } else {
        const f=standaloneFixture(fetch)
        full=()=>f.loadAll(); live=()=>f.refreshLive(); data=()=>f.state
        offline=()=>f.state.health?.ok!==true
      }
      await full()
      mode='old'
      const pending=(older==='full'?full:live)()
      await new Promise(resolve=>setImmediate(resolve))
      assert.ok(release)
      mode='new'
      await (older==='full'?live:full)()
      release(); await pending
      assert.equal(data().executions[0].state,'succeeded')
      assert.deepEqual(Object.keys(data().running),[])
      assert.equal(data().resourceErrors.health,undefined)
      assert.equal(offline(),false)
    })
  }
}


test('device stop captures execution identity and refuses serial-only fallback', async()=>{
  const requests=[]
  const f=fixture(async (path,options={})=>{
    if(options.method==='POST') requests.push(path)
    return {ok:true,text:async()=>'{"ok":true}'}
  })
  await f.render().stopDevice('test')
  assert.deepEqual(requests,[])
  const calls=[], id='c'.repeat(32)
  const c={data:{devices:[{serial:'test',online:true}],running:{test:{task_id:'test'}},catalog:[],
    executions:[{id,device:'test',state:'preparing'}], health:{features:{execution_playback:true}}},isBusy:()=>false,
    stopDevice:(...args)=>calls.push(args), pauseDevice:(...args)=>calls.push(args)}
  const props={t:key=>key,c,draft:{serial:"",name:""},onDraft:()=>{}}
  const tree=nodes(f.renderDevices(props))
  tree.find(n=>n.type==='button' && n.children.includes('actions.stopTask')).props.onClick()
  const playback=()=>nodes(f.renderDevices(props)).find(n=>n.type===f.audit.ExecutionPlaybackButton)
  assert.equal(playback().type(playback().props).props.disabled, true)
  c.data.executions[0].state='running'
  playback().type(playback().props).props.onClick()
  c.data.executions[0].state='paused'
  playback().type(playback().props).props.onClick()
  assert.deepEqual(calls,[['test',id],['test',id,false],['test',id,true]])
})

test('a dropped task queues to the account under the pointer, not the header selection', async () => {
  const posts = []
  const f = fixture(async (path, options = {}) => {
    if (options.method === 'POST') posts.push([path, options.body])
    let value = { ok: true }
    if (path.endsWith('/health')) value = { ok: true, features: { manual_queue: true } }
    if (path.endsWith('/devices')) value = { devices: [
      { serial: 'a', name: '账号A', online: true, enabled: true },
      { serial: 'b', name: '账号B', online: true, enabled: true },
      { serial: 'c', name: '账号C', online: true, enabled: true },
    ] }
    if (path.endsWith('/manual-queue')) value = { items: [], paused: [] }
    if (path.endsWith('/catalog')) value = { tasks: [
      { id: 'soul_dungeon', name: '御魂', enabled: true, entry_state: 'ready', count: { supported: true, default: 3, max: 99 } },
    ] }
    return { ok: true, text: async () => JSON.stringify(value) }
  })
  await f.render().refresh()
  assert.equal(f.render().data.device, 'a')
  await f.render().queueToAccount('c', 'soul_dungeon', 3, {})
  assert.deepEqual(posts.filter(([path]) => path.endsWith('/manual-queue')),
    [['/onmyoji/api/devices/c/manual-queue', '{"task_id":"soul_dungeon","count":3}']])
  // Switching the header account afterwards must not move or re-target the queued row.
  f.render().selectDevice('a')
  f.render().selectDevice('b')
  assert.equal(posts.filter(([path]) => path.endsWith('/manual-queue')).length, 1)
})

test('the drag column holds the whole task library, most used first', () => {
  const { audit } = fixture()
  const catalog = [
    { id: 'bounty', name: '悬赏封印', note: '早晚各一次', enabled: true, entry_state: 'ready', order: 3 },
    { id: 'hyakki', name: '百鬼夜行', note: '', enabled: true, entry_state: 'ready', order: 5 },
    { id: 'daily_gift', name: '每日礼包', note: '', enabled: true, entry_state: 'ready', order: 1 },
    { id: 'frozen_task', name: '冻结任务', note: '', enabled: true, entry_state: 'frozen', order: 0 },
    { id: 'unwired_task', name: '无入口任务', note: '', enabled: true, entry_state: 'unwired' },
  ]
  const withUsage = { catalog, usage: { counts: { bounty: 12, hyakki: 48, daily_gift: 0 } } }
  // Everything is listed; ready tasks come first, ordered by how often they ran.
  assert.deepEqual(audit.handoverTasks(withUsage).map((task) => task.id),
    ['hyakki', 'bounty', 'daily_gift', 'frozen_task', 'unwired_task'])
  assert.deepEqual(audit.handoverTasks(withUsage, ' 百鬼 ').map((task) => task.id), ['hyakki'])
  assert.deepEqual(audit.handoverTasks(withUsage, '早晚').map((task) => task.id), ['bounty'])
  // No usage data yet (older backend or cold cache) falls back to catalog order.
  assert.deepEqual(audit.handoverTasks({ catalog }).map((task) => task.id),
    ['daily_gift', 'bounty', 'hyakki', 'frozen_task', 'unwired_task'])
})

test('dragging a task over an account card offers the hand-over and drops into its queue', () => {
  const f = fixture()
  const handed = []
  const opened = []
  const t = (key) => key === 'queue.dropHint' ? '放手后交给 {name}' : key
  const c = {
    offline: false, selectDevice: () => {},
    queueToAccount: (...args) => handed.push(args),
    data: {
      device: 'a',
      health: { features: { manual_queue: true } },
      devices: [
        { serial: 'a', name: '账号A', online: true, enabled: true },
        { serial: 'b', name: '账号B', online: true, enabled: true },
        { serial: 'c', name: '账号C', online: false, enabled: true },
      ],
      catalog: [
        { id: 'soul_dungeon', name: '御魂', enabled: true, entry_state: 'ready', cycle: 'daily',
          count: { supported: true, default: 2, max: 9 } },
        { id: 'frozen_task', name: '冻结任务', enabled: true, entry_state: 'frozen' },
      ],
      schedules: [], executions: [], running: {}, queue: { items: [], paused: [] },
    },
  }
  const props = { t, c, onOpenTask: (id) => opened.push(id) }
  const cards = () => {
    const tree = nodes(f.renderWorkbench(props))
    const element = tree.find((node) => node.type === f.audit.AccountCards)
    return nodes(f.audit.AccountCards(element.props)).filter((node) => node.type === 'button')
  }
  const text = (card) => nodes(card).flatMap((node) => node.children).filter((child) => typeof child === 'string').join(' ')

  const items = nodes(f.renderWorkbench(props)).filter((node) => node.props && node.props.draggable === true)
  assert.equal(items.length, 1, 'only wired, enabled and unexpired tasks are draggable')
  assert.deepEqual(f.audit.handoverTasks(c.data).map((task) => task.id), ['soul_dungeon', 'frozen_task'])
  // Clicking stays the keyboard/touch path to the account picker.
  items[0].props.onClick()
  assert.deepEqual(opened, ['soul_dungeon'])

  items[0].props.onDragStart({ dataTransfer: { setData() {}, effectAllowed: '' } })
  // The offline account refuses the hand-over and says so.
  cards()[2].props.onDragOver({ preventDefault() {}, dataTransfer: {} })
  assert.match(text(cards()[2]), /queue\.dropOffline/)
  // Hovering an online card highlights it and names the receiver.
  cards()[1].props.onDragOver({ preventDefault() {}, dataTransfer: {} })
  assert.match(text(cards()[1]), /放手后交给 账号B/)
  assert.match(cards()[1].props.className, /drop-hover/)
  cards()[1].props.onDrop({ preventDefault() {}, dataTransfer: { getData: () => 'soul_dungeon' } })
  assert.equal(handed.length, 1)
  assert.deepEqual(handed[0].slice(0, 3), ['b', 'soul_dungeon', 2])
  assert.deepEqual(Object.keys(handed[0][3]), [])
  // Releasing clears the hand-over state.
  assert.equal(cards().some((card) => /放手后交给/.test(text(card))), false)
})

test('the daily plan is fetched for the account that will run, not the header alone', async () => {
  const calls = []
  const f = fixture(async (path) => {
    calls.push(path)
    const value = path.includes('/oneclick/plan')
      ? { ok: true, serial: '127.0.0.1:5565', role: 'role-b', role_state: 'binding',
          mismatch: false, counts: { run: 1, skipped: 1, review: 0 }, steps: [] }
      : { ok: true }
    return { ok: true, text: async () => JSON.stringify(value) }
  })
  f.render().selectDevice('127.0.0.1:5565')
  const plan = await f.render().loadPlan('127.0.0.1:5565')
  assert.deepEqual(calls, ['/onmyoji/api/oneclick/plan?serial=127.0.0.1%3A5565'])
  assert.equal(plan.serial, '127.0.0.1:5565')
  assert.equal(f.render().data.plan.serial, '127.0.0.1:5565')
})

test('a paused daily run reports needs-review instead of a hard failure', () => {
  const { audit } = fixture()
  const paused = { ok: false, state: 'failed', business: { needs_review: true, verified: false } }
  assert.equal(audit.displayedResultState(paused), 'unverified')
  assert.equal(audit.displayedResultState({ ok: false, state: 'failed', business: {} }), 'failed')
})

test('finished runs are split into done, skipped and needs-review', () => {
  const { audit } = fixture()
  const buckets = {
    labels: { done: '已完成', skipped: '已跳过', review: '待核对' },
    buckets: {
      done: [{ task_id: 'bounty', message: '已领奖' }],
      skipped: [{ task_id: 'daily_gift', message: '已完成：当天已完成（账号读取）' }],
      review: [{ task_id: 'richman', message: '跑了', note: '脚本跑完，但没有业务证据' }],
    },
  }
  const tree = nodes(audit.BucketSummary({ t: key => key, c: { data: { catalog: [] } }, buckets }))
  const text = tree.flatMap(node => node.children).filter(child => typeof child === 'string').join(' ')
  assert.match(text, /已完成 · 1/)
  assert.match(text, /已跳过 · 1/)
  assert.match(text, /待核对 · 1/)
  assert.match(text, /脚本跑完，但没有业务证据/)
})

test('account controls apply to the selected account and retain single-task switches', () => {
  const f = fixture()
  const calls = []
  const data = {
    device: 'b', devices: [{ serial: 'a', name: 'A' }, { serial: 'b', name: 'B' }],
    guard: { accounts: [
      { serial: 'a', takeover: true },
      { serial: 'b', routine: { items: [{ cycle: 'daily', switch_id: 'daily:bounty', name: 'Bounty', guard_enabled: true }] } },
    ] },
  }
  const c = { data, isBusy: () => false, guardControl: (...args) => calls.push(args) }
  const tree = nodes(f.audit.GuardPanel({ t: key => key, c }))
  assert.equal(tree.some(node => node.children.includes('guard.release')), false)
  tree.find(node => node.children.includes('guard.takeover')).props.onClick()
  tree.find(node => node.props.role === 'switch').props.onChange({ target: { checked: false } })
  assert.deepEqual(calls.map(args => args.slice(0, 2)), [['b', 'takeover'], ['b', 'task_switch']])
  assert.equal(calls[1][2].task, 'daily:bounty')
  assert.equal(calls[1][2].enabled, false)
})

test('the schedule list opens first and editing keeps the saved execution target', () => {
  const f = fixture()
  const schedule = { id: 'job', task_name: 'Bounty', device_serial: 'a', enabled: false, managed_by: 'guardian' }
  const c = { data: { device: 'b', devices: [{ serial: 'a' }, { serial: 'b' }], schedules: [schedule],
    health: { features: { schedule_preview: true } } }, isBusy: () => false }
  let draft = { text: '', device: '', allAccounts: true }
  const render = () => nodes(f.audit.Plans({ t: key => key, c, draft, onDraft: patch => { draft = { ...draft, ...patch } } }))
  const edit = render().find(node => node.type === 'button' && node.children.includes('plans.edit'))
  assert.ok(edit)
  assert.equal(render().some(node => node.type === 'form'), false)
  edit.props.onClick()
  assert.equal(draft.device, 'a')
  assert.ok(render().some(node => node.type === 'form'))
  assert.ok(render().some(node => node.children.includes('plans.guardianManaged')))
  assert.ok(render().some(node => node.children.includes('plans.paused')))
})

test('daily dungeons keep enabled Orochi easy to find and retain the awakening freeze', () => {
  const { audit } = fixture()
  const labels = Object.fromEntries(audit.TEXT.map(([key, zh]) => [key, zh]))
  const t = key => labels[key] || key
  const calls = []
  const c = {
    data: {
      device: 'a', devices: [{ serial: 'a', online: true }], running: {}, resourceErrors: {},
      catalog: [
        { id: 'awaken', name: '觉醒', enabled: true, cycle: 'daily', entry_state: 'frozen' },
        { id: 'sougenbi', name: '业原火', enabled: true, cycle: 'daily', entry_state: 'ready' },
        { id: 'soul_dungeon', name: '御魂', enabled: false, cycle: 'daily', entry_state: 'frozen' },
        { id: 'courtyard_affairs', name: '庭院事务', enabled: true, cycle: 'daily', entry_state: 'ready' },
        { id: 'orochi', name: '八岐大蛇', enabled: true, cycle: 'daily', entry_state: 'ready',
          count: { supported: true, default: 30 },
          options: { team: { default: 'leader' } } },
      ],
    },
    isBusy: () => false, runTask: (...args) => calls.push(args),
  }
  const draw = search => nodes(audit.Tasks({ t, c, draft: { search, filter: 'dailyDungeons' } }))
  const rows = draw('').filter(node => node.type === 'article')
  assert.deepEqual(Array.from(rows, row => nodes(row).find(node => node.type === 'h3').children[0]),
    ['八岐大蛇（御魂）', '觉醒', '业原火'])
  assert.equal(nodes(rows[1]).find(node => node.props['aria-label'] === '觉醒 · 运行一次').props.disabled, true)
  draw('八岐大蛇(御魂)').find(node => node.props['aria-label'] === '八岐大蛇（御魂） · 运行一次').props.onClick()
  assert.equal(calls[0][0], 'orochi')
  assert.equal(calls[0][1], 'a')
  assert.equal(calls[0][2], 30)
  assert.equal(calls[0][3].team, 'leader')
})

test('old daily plan responses cannot replace the selected account plan', async () => {
  const waiting = new Map()
  const f = fixture(path => new Promise(resolve => waiting.set(path.split('=').at(-1), resolve)))
  const resolve = (serial, marker) => waiting.get(serial)({
    ok: true, text: async () => JSON.stringify({ serial, marker, steps: [] }),
  })
  f.render().selectDevice('old')
  const first = f.render().loadPlan('old')
  f.render().selectDevice('new')
  const current = f.render().loadPlan('new')
  resolve('new', 'current')
  await current
  resolve('old', 'stale')
  await first
  assert.equal(f.render().data.plan.marker, 'current')
})

test('skipped guard runs never display as completed', () => {
  const { audit } = fixture()
  assert.equal(audit.displayedResultState({ ok: true, skipped: true }, 'succeeded'), 'skipped')
  assert.equal(audit.displayedResultState({ ok: true, skipped: true, business: { needs_review: true } }, 'succeeded'), 'unverified')
})

test('all six destinations are direct and startup never reports a live connection', () => {
  const { audit } = fixture()
  const selected = []
  const tree = nodes(audit.DutyHeader({ t: key => key, tab: 'diagnostics', onTab: id => selected.push(id),
    c: { loading: true, offline: false, isBusy: () => false } }))
  const buttons = nodes(tree.find(node => node.type === 'nav')).filter(node => node.type === 'button')
  for (const button of buttons) button.props.onClick()
  assert.deepEqual(selected, ['overview', 'records', 'plans', 'history', 'devices', 'diagnostics'])
  assert.deepEqual(buttons.filter(node => node.props['aria-current']).map(node => node.children[0]), ['tab.diagnostics'])
  assert.ok(tree.some(node => node.children.includes('common.loading')))
  assert.ok(!tree.some(node => node.children.includes('status.on')))
})

test('the task library distinguishes absence from a failed read and restores both search controls', () => {
  const { audit } = fixture()
  const patches = []
  const c = { isBusy: () => false, data: { catalog: [{ id: 'bounty', name: 'Bounty', cycle: 'daily' }],
    devices: [], resourceErrors: {}, running: {}, schedules: [] } }
  const t = key => key === 'data.readFailed' ? 'Cannot load {name}' : key
  const view = nodes(audit.DutyWorkspace({ t, c, draft: { search: 'missing', filter: 'weekly' },
    onDraft: patch => patches.push(patch) }))
  const empty = view.find(node => node.type === audit.ResourceEmpty && node.props.resource === 'catalog')
  const render = () => nodes(audit.ResourceEmpty({ ...empty.props, children: empty.children }))
  render().find(node => node.children.includes('tasks.resetFilters')).props.onClick()
  assert.deepEqual({ ...patches[0] }, { search: '', filter: 'all' })
  c.data.resourceErrors.catalog = 'network'
  assert.ok(render().some(node => node.children.includes('Cannot load data.catalog')))
  assert.ok(!render().some(node => node.children.includes('tasks.noMatch')))
  assert.ok(render().some(node => node.children.includes('actions.retry')))
  c.loading = true
  assert.ok(render().some(node => node.children.includes('common.loading')))
})

test('task dispatch keeps the chosen account and count through a rejection, closing after acceptance', async () => {
  const f = fixture()
  const calls = []
  let closeCount = 0, finish
  const c = { offline: false, data: { device: 'a', resourceErrors: {}, running: {},
    devices: [{ serial: 'a', online: true }, { serial: 'b', online: true }], health: { features: { executions: true } } },
    isBusy: () => false, runTask: (...args) => {
      calls.push(args)
      return new Promise(resolve => { finish = resolve })
    } }
  const task = { id: 'orochi', entry_state: 'ready', count: { supported: true, default: 3, max: 99 } }
  const render = () => nodes(f.renderTaskDetail({ t: key => key, c, task, runDevice: 'b',
    onDraft() {}, onClose: () => { closeCount++ } }))
  render().find(node => node.props.type === 'number').props.onChange({ target: { value: '12' } })
  const submit = () => render().find(node => node.children.includes('actions.run')).props.onClick()
  const pending = submit()
  assert.equal(closeCount, 0)
  assert.ok(render().find(node => node.type === 'button' && node.children.includes('task.submitting')).props.disabled)
  calls[0].at(-1)('Queue rejected')
  finish(undefined)
  await pending
  assert.equal(closeCount, 0)
  assert.ok(render().find(node => node.props.role === 'alert').children.includes('Queue rejected'))
  const retry = submit()
  finish(true)
  await retry
  assert.deepEqual(calls.map(args => args.slice(0, 3)), [['orochi', 'b', 12], ['orochi', 'b', 12]])
  assert.equal(closeCount, 1)
})

test('refresh reports partial data when the catalog fails on an otherwise healthy backend', async () => {
  const f = fixture(async path => {
    if (path.endsWith('/catalog')) throw new Error('Catalog unavailable')
    return { ok: true, text: async () => '{"ok":true}' }
  })
  await f.render().refresh()
  const c = f.render()
  assert.equal(c.offline, false)
  assert.equal(c.data.resourceErrors.catalog, 'Catalog unavailable')
  assert.equal(c.toast.message, 'data.partial')
  assert.equal(c.toast.tone, 'fail')
})

test('account switching uses the latest observed name and keeps the device label independent', () => {
  const { audit } = fixture()
  const selected = []
  const c = { data: { device: 'a', devices: [
    { serial: 'a', name: 'My emulator', login_character: 'Saved login', observed_character: 'Read A' },
    { serial: 'b', name: 'b', instance_name: 'BlueStacks B', observed_character: 'Read B' },
  ] } }
  const draw = () => nodes(audit.DutyAccounts({ t: key => key, c, onSelect: serial => {
    selected.push(serial)
    c.data.device = serial
  } })).filter(node => node.type === 'button')
  const labels = draw().map(button => nodes(button).flatMap(node => node.children).filter(child => typeof child === 'string'))
  assert.deepEqual(labels, [['Read A', 'My emulator'], ['Read B', 'BlueStacks B']])
  draw()[1].props.onClick()
  assert.deepEqual(selected, ['b'])
  assert.deepEqual(draw().map(button => button.props['aria-pressed']), [false, true])
})

test('appearance defaults to system without storage and closes after picking a mode', () => {
  const f = fixture()
  let theme = f.audit.savedTheme()
  assert.equal(theme, 'system')
  const draw = () => nodes(f.renderAppearance({ t: key => key, theme, onChange: value => { theme = value } }))
  for (const value of ['dark', 'light', 'system']) {
    draw().find(node => node.props['aria-expanded'] === false).props.onClick()
    const choices = draw().filter(node => node.props['aria-pressed'] !== undefined)
    assert.equal(choices.length, 3)
    assert.equal(choices.find(node => node.props['aria-pressed']).key, theme)
    choices.find(node => node.key === value).props.onClick()
    assert.equal(theme, value)
    assert.equal(draw().some(node => node.props.role === 'group'), false)
  }
})

test('initial load reads exactly the optional resources advertised by health', async () => {
  const calls = []
  const f = fixture(async path => {
    calls.push(path)
    const response = path.endsWith('/health') ? { ok: true, features: { manual_queue: true, guard: true } }
      : path.endsWith('/manual-queue') ? { items: [], paused: ['a'] } : { ok: true }
    return { ok: true, text: async () => JSON.stringify(response) }
  })
  await f.render().loadAll()
  assert.equal(f.render().data.queue.paused[0], 'a')
  for (const key of ['health', 'guard', 'manual-queue']) {
    assert.equal(calls.filter(path => path === '/onmyoji/api/' + key).length, 1)
  }
  assert.equal(calls.includes('/onmyoji/api/task-usage'), false)
})

test('the task drawer never switches targets silently when device discovery changes', () => {
  const f = fixture()
  const c = { data: { device: 'a', devices: [{ serial: 'a', online: true }, { serial: 'b', online: true }],
    running: {}, resourceErrors: {} }, isBusy: () => false }
  const task = { id: 'bounty', entry_state: 'ready' }
  const draw = () => nodes(f.renderTaskDetail({ t: key => key, c, task }))
  assert.equal(draw().find(node => node.children.includes('actions.run')).props.disabled, false)
  c.data.device = 'b'
  c.data.devices.shift()
  assert.ok(draw().some(node => node.children.includes('duty.missingTarget')))
  assert.equal(draw().find(node => node.children.includes('actions.run')).props.disabled, true)
  draw().find(node => node.type === 'select').props.onChange({ target: { value: 'b' } })
  assert.equal(draw().find(node => node.children.includes('actions.run')).props.disabled, false)
})

test('PAZ shortcuts require a matching role, cycle, reading and runnable guardian mapping', () => {
  const { audit } = fixture()
  const captured = '2026-12-14T06:00:00+08:00'
  const plan = { record_id: 'foo', task_id: 'bar', enabled: true, action: 'run', role: 'r', cycle: 'daily', count: 2, captured }
  const task = { id: 'bar', entry_state: 'ready' }
  const c = { data: { guard: { accounts: [{ serial: 'a', routine: { items: [plan] } }] }, catalog: [task], resourceErrors: {} } }
  const view = { bindings: { a: 'r' }, device_role: 'r', today: '2026-12-14' }
  const group = { role: 'r', period: view.today }
  const item = { id: 'foo', observed: { source: 'snapshot', at: captured, done: false } }
  const link = () => audit.recordTask(c, view, group, 'daily', item, 'a')
  assert.equal(link().task, task)
  assert.equal(link().count, 2)
  for (const [object, key, invalid] of [[plan, 'captured', '2026-12-13T06:00:00+08:00'], [view, 'device_role', 'other'],
    [group, 'period', '2026-12-13'], [plan, 'action', 'wait'], [plan, 'cycle', 'weekly'], [plan, 'role', 'other'],
    [item.observed, 'done', true], [task, 'entry_state', 'frozen'], [view, 'role_mismatch', true]]) {
    const old = object[key]
    object[key] = invalid
    assert.equal(link(), null, key)
    object[key] = old
  }
})

test('execution labels distinguish script return, partial evidence and PAZ verification', () => {
  const { audit } = fixture()
  const label = business => {
    const job = { state: 'succeeded', result: { ok: true, business } }
    return audit.resultLabel(job, audit.jobResult(job), key => key)
  }
  assert.equal(label({}), 'execution.script')
  assert.equal(label({ verified: false }), 'execution.unverified')
  assert.equal(label({ verified: true, verification_source: 'panel' }), 'execution.succeeded')
  assert.equal(label({ verified: true, verification_source: 'paz' }), 'execution.paz')
  assert.equal(label({ verified: true, verification_source: 'paz', needs_review: true }), 'execution.unverified')
})


test('progress requests use device summaries and abort when switching accounts', async () => {
  const requests = []
  const f = fixture((path, { signal }) => new Promise((resolve, reject) => {
    requests.push({ path, signal })
    signal.addEventListener('abort', () => reject(signal.reason))
  }))
  f.audit.DutyAccountProgress({ serial: 'a', t: key => key })
  const cancel = f.effects.pop()()
  assert.deepEqual(requests.map(item => item.path), ['daily', 'weekly'].map(cycle =>
    '/onmyoji/api/task-records?cycle=' + cycle + '&device=a&summary=true'))
  cancel()
  assert.ok(requests.every(item => item.signal.aborted))

  f.renderRecords({ serial: 'b', online: true })
  const close = f.effects.pop()()
  assert.equal(requests.length, 3)
  assert.ok(requests[2].path.endsWith('device=b'))
  assert.equal(requests[2].signal.aborted, false)
  close()
  assert.equal(requests[2].signal.aborted, true)
  await new Promise(resolve => setImmediate(resolve))
})
