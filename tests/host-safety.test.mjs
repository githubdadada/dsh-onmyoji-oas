import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, symlinkSync, existsSync, readdirSync, rmSync, chmodSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { createServer, request } from 'node:http'

const root = mkdtempSync(join(tmpdir(), 'onmyoji-host-test-'))
after(() => rmSync(root, {recursive:true, force:true}))
// Export internals from a disposable copy; production exports stay unchanged.
const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8')
const copy = join(root, 'host.mjs')
writeFileSync(copy, source + '\nexport { installBackendRuntimeAsync, backendRuntimeStatus, coreUpdateStatus, assertCorePluginCompatible, createBaseline, restoreBaseline, startBackendRuntime, stopBackendRuntime, extractArchive, processIdentity, proxyRequest, installModuleAsync, moduleDefs, syncOasCheckout, OAS_LIVE_PATHS, OAS_RUNTIME_EXCLUDES };\n')
const host = await import(pathToFileURL(copy))
const settings = name => ({backendDir:join(root,name), consoleHref:'http://127.0.0.1:1',
  consoleUrl:new URL('http://127.0.0.1:1'), oasRoot:join(root,'absent')})
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex')
const psAvailable = (() => {
  try { execFileSync('ps', ['-p', String(process.pid), '-o', 'pid='], {encoding:'utf8'}); return true } catch { return false }
})()
const git = (repo, ...args) => execFileSync('git', ['-C',repo,...args], {
  encoding:'utf8', env:{...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'}}).trim()

function packageFixture(name) {
  const content = join(root,name+'-content'); mkdirSync(join(content,'console','web'),{recursive:true})
  const python = process.platform === 'win32' ? join(content,'runtime','python.exe') : join(content,'runtime','bin','python3')
  mkdirSync(join(python,'..'),{recursive:true}); writeFileSync(python,'fixture')
  writeFileSync(join(content,'console','web','server.py'),'# fixture')
  writeFileSync(join(content,'manifest.json'),JSON.stringify({platform:process.platform+'-'+process.arch}))
  const archive = join(root,name+'.tar.gz')
  execFileSync('tar',['-czf',archive,'-C',content,'.'])
  return archive
}

test('core SHA failure leaves existing files and removes its partial download', async () => {
  const archive = packageFixture('sha'), config=settings('bad-sha')
  mkdirSync(config.backendDir);writeFileSync(join(config.backendDir,'sentinel'),'user data')
  await assert.rejects(host.installBackendRuntimeAsync({...config,consoleBundleUrl:'file://'+archive,consoleBundleSha256:'0'.repeat(64)}), /SHA256/)
  assert.equal(readFileSync(join(config.backendDir,'sentinel'),'utf8'),'user data')
  assert.ok(!readdirSync(config.backendDir).some(name=>name.startsWith('.core-stage-')))
  assert.equal((await host.backendRuntimeStatus(config)).installed,false)
})

test('truncated but correctly hashed core never becomes installed', async () => {
  const archive = join(root,'truncated.tar.gz');writeFileSync(archive,Buffer.from([31,139,8,0]))
  const config={...settings('truncated'),consoleBundleUrl:'file://'+archive,consoleBundleSha256:hash(archive)}
  await assert.rejects(host.installBackendRuntimeAsync(config))
  assert.equal((await host.backendRuntimeStatus(config)).installed,false)
})

test('core commits only a verified complete staged payload and preserves data', async () => {
  const archive = packageFixture('valid'),config={...settings('valid'),consoleBundleUrl:'file://'+archive,consoleBundleSha256:hash(archive)}
  mkdirSync(join(config.backendDir,'data'),{recursive:true});writeFileSync(join(config.backendDir,'data','keep'),'preserve')
  assert.equal((await host.installBackendRuntimeAsync(config)).installed,true)
  assert.equal(readFileSync(join(config.backendDir,'data','keep'),'utf8'),'preserve')
  assert.equal(JSON.parse(readFileSync(join(config.backendDir,'installed.json'))).sha256,hash(archive))
})

// D07: a core bundle ships a clean console/OAS tree. Runtime state written
// under that tree must survive the replacement; the dev-checkout revision
// marker must not (it would falsely label a release bundle as a synced checkout).
function oasCoreFixture(name) {
  const archive = packageFixture(name)
  const content = join(root, name + '-content')
  mkdirSync(join(content, 'console', 'OAS', 'tasks'), { recursive: true })
  mkdirSync(join(content, 'console', 'OAS', 'config'), { recursive: true })
  writeFileSync(join(content, 'console', 'OAS', 'tasks', 'base_task.py'), '# clean release code')
  writeFileSync(join(content, 'console', 'OAS', 'config', 'template.json'), '{}')
  execFileSync('tar', ['-czf', archive, '-C', content, '.'])
  return archive
}

test('D07: OAS live-data set is shared, lock-aware and excludes the revision marker', () => {
  assert.deepEqual([...host.OAS_LIVE_PATHS], [
    'data', 'log', 'config/deploy.yaml', 'config/deploy.yaml.lock', 'xuwu_progress.json'])
  assert.ok(!host.OAS_LIVE_PATHS.includes('.onmyoji-oas-revision'))
  for (const dir of ['/data/', '/log/']) {
    assert.ok(host.OAS_RUNTIME_EXCLUDES.includes('--exclude=' + dir), dir)
  }
  for (const file of ['/config/deploy.yaml', '/config/deploy.yaml.lock', '/xuwu_progress.json']) {
    assert.ok(host.OAS_RUNTIME_EXCLUDES.includes('--exclude=' + file), file)
  }
  assert.ok(host.OAS_RUNTIME_EXCLUDES.includes('--exclude=/.onmyoji-oas-revision'))
})

test('D07: core install carries OAS live data but drops the dev-checkout revision', async () => {
  const archive = oasCoreFixture('oas-live-core')
  const config = { ...settings('oas-live-install'),
    consoleBundleUrl: 'file://' + archive, consoleBundleSha256: hash(archive) }
  const oas = join(config.backendDir, 'console', 'OAS')
  for (const dir of ['data', 'log', 'config', 'tasks']) mkdirSync(join(oas, dir), { recursive: true })
  writeFileSync(join(oas, 'tasks', 'base_task.py'), '# old code')
  writeFileSync(join(oas, 'data', 'account'), 'live account data')
  writeFileSync(join(oas, 'log', 'run.log'), 'live log')
  writeFileSync(join(oas, 'config', 'deploy.yaml'), 'local settings')
  writeFileSync(join(oas, 'config', 'deploy.yaml.lock'), 'live lock')
  writeFileSync(join(oas, 'xuwu_progress.json'), 'live progress')
  writeFileSync(join(oas, '.onmyoji-oas-revision'), 'deadbeef + 本地修改')

  assert.equal((await host.installBackendRuntimeAsync(config)).installed, true)
  assert.equal(readFileSync(join(oas, 'tasks', 'base_task.py'), 'utf8'), '# clean release code')
  assert.equal(readFileSync(join(oas, 'data', 'account'), 'utf8'), 'live account data')
  assert.equal(readFileSync(join(oas, 'log', 'run.log'), 'utf8'), 'live log')
  assert.equal(readFileSync(join(oas, 'config', 'deploy.yaml'), 'utf8'), 'local settings')
  assert.equal(readFileSync(join(oas, 'config', 'deploy.yaml.lock'), 'utf8'), 'live lock')
  assert.equal(readFileSync(join(oas, 'xuwu_progress.json'), 'utf8'), 'live progress')
  assert.equal(existsSync(join(oas, '.onmyoji-oas-revision')), false)
})

test('D07: OAS checkout sync also carries the lock file from the shared live set', async () => {
  const config = settings('oas-lock-sync')
  const deployed = join(config.backendDir, 'console', 'OAS')
  const source = join(root, 'oas-lock-checkout', 'OAS')
  for (const tree of [source, deployed]) {
    mkdirSync(join(tree, 'tasks'), { recursive: true })
    mkdirSync(join(tree, 'config'), { recursive: true })
    writeFileSync(join(tree, 'config', 'template.json'), '{}')
    writeFileSync(join(tree, 'tasks', 'base_task.py'), '# base')
  }
  writeFileSync(join(deployed, 'config', 'deploy.yaml.lock'), 'live lock')
  writeFileSync(join(source, 'tasks', 'base_task.py'), '# updated')
  mkdirSync(join(config.backendDir, 'console', 'web'), { recursive: true })
  mkdirSync(join(config.backendDir, 'data'), { recursive: true })
  const python = process.platform === 'win32'
    ? join(config.backendDir, 'runtime', 'python.exe')
    : join(config.backendDir, 'runtime', 'bin', 'python3')
  mkdirSync(join(python, '..'), { recursive: true })
  writeFileSync(python, '# fixture')
  writeFileSync(join(config.backendDir, 'console', 'web', 'server.py'), '# fixture')
  writeFileSync(join(config.backendDir, 'installed.json'), '{}')
  config.root = join(root, 'oas-lock-checkout')
  git(source, 'init', '-b', 'dev')
  git(source, 'config', 'user.name', 'Test')
  git(source, 'config', 'user.email', 'test@invalid')
  git(source, 'add', '.')
  git(source, 'commit', '-m', 'OAS fixture')
  assert.equal((await host.syncOasCheckout(config, 'offline')).ok, true)
  assert.equal(readFileSync(join(deployed, 'config', 'deploy.yaml.lock'), 'utf8'), 'live lock')
  assert.equal(readFileSync(join(deployed, 'tasks', 'base_task.py'), 'utf8'), '# updated')
})

// D08: minPlugin used to be checked only by the /check UI (coreUpdateStatus).
// A direct POST /install could install a core requiring a newer plugin.
test('D08: install rejects a core requiring a newer plugin before touching any file', async () => {
  const archive = packageFixture('d08-reject')
  const config = { ...settings('d08-reject'),
    consoleBundleUrl: 'file://' + archive, consoleBundleSha256: hash(archive) }
  mkdirSync(config.backendDir)
  writeFileSync(join(config.backendDir, 'sentinel'), 'untouched')
  await assert.rejects(host.installBackendRuntimeAsync(config, { minPlugin: '9.9.9' }), /插件 9\.9\.9/)
  assert.equal(readFileSync(join(config.backendDir, 'sentinel'), 'utf8'), 'untouched')
  assert.equal((await host.backendRuntimeStatus(config)).installed, false)
  assert.ok(!readdirSync(config.backendDir).some(name => name.startsWith('.core-stage-')))
})

test('D08: a live core index minPlugin is enforced at install time', async () => {
  const archive = packageFixture('d08-index')
  const indexPath = join(root, 'd08-index.json')
  writeFileSync(indexPath, JSON.stringify({
    [process.platform + '-' + process.arch]: {
      coreVersion: '9.0.0', url: 'file://' + archive,
      sha256: hash(archive), minPlugin: '9.9.9',
    },
  }))
  const config = { ...settings('d08-index'),
    consoleBundleUrl: 'file://' + archive, consoleBundleSha256: hash(archive),
    coreIndexUrl: 'file://' + indexPath }
  assert.equal((await host.coreUpdateStatus(config)).compatible, false)
  await assert.rejects(host.installBackendRuntimeAsync(config), /插件 9\.9\.9/)
  assert.equal((await host.backendRuntimeStatus(config)).installed, false)
})

test('D08: a compatible minPlugin still installs normally', async () => {
  const archive = packageFixture('d08-ok')
  const config = { ...settings('d08-ok'),
    consoleBundleUrl: 'file://' + archive, consoleBundleSha256: hash(archive) }
  assert.equal((await host.installBackendRuntimeAsync(config, { minPlugin: '1.0.0' })).installed, true)
})

test('baseline includes staged binary and unstaged changes; tampering fails before clone', async () => {
  const repo=join(root,'repo'),baselineDir=join(root,'baselines');mkdirSync(repo)
  git(repo,'init','-b','dev');git(repo,'config','user.name','Test');git(repo,'config','user.email','audit@invalid')
  writeFileSync(join(repo,'binary'),Buffer.from([0,1,2]));writeFileSync(join(repo,'text'),'base')
  git(repo,'add','.');git(repo,'commit','-m','base')
  writeFileSync(join(repo,'binary'),Buffer.from([0,3,4]));git(repo,'add','binary');writeFileSync(join(repo,'text'),'worktree')
  const config={oasRoot:repo,baselineDir},created=await host.createBaseline(config)
  const result=await host.restoreBaseline(config,created.baseline.name)
  assert.equal(result.ok,true);assert.deepEqual(readFileSync(join(result.target,'binary')),Buffer.from([0,3,4]))
  assert.equal(readFileSync(join(result.target,'text'),'utf8'),'worktree')
  writeFileSync(created.baseline.tracked_patch,'tampered')
  await assert.rejects(host.restoreBaseline(config,created.baseline.name),/校验/)
})

test('PID records reject legacy/mismatched identity and stop only a verified owned process', {
  skip: psAvailable ? false : 'process inspection is unavailable in this sandbox',
}, async () => {
  const child=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore'})
  const exited=new Promise(done=>child.once('exit',done))
  await new Promise(done=>child.once('spawn',done))
  try {
    const config=settings('pid');mkdirSync(config.backendDir);writeFileSync(join(config.backendDir,'backend.pid'),String(child.pid))
    assert.equal((await host.stopBackendRuntime(config)).ok,false)
    process.kill(child.pid,0)
    // Force a syntactically valid identity mismatch so no port/network request is needed before rejection.
    writeFileSync(join(config.backendDir,'backend.pid'),JSON.stringify({pid:child.pid,identity:'not this process',root:config.backendDir}))
    let result
    try { result=await host.stopBackendRuntime(config) } catch(error) { assert.match(error.message,/核验/) }
    if(result) assert.equal(result.ok,false)
    process.kill(child.pid,0)
    assert.ok(existsSync(join(config.backendDir,'backend.pid')))
    writeFileSync(join(config.backendDir,'backend.pid'),JSON.stringify({pid:child.pid,identity:await host.processIdentity(child.pid),root:config.backendDir}))
    assert.equal((await host.stopBackendRuntime(config)).ok,true)
    await exited
  } finally {if(child.exitCode===null && child.signalCode===null)child.kill();await exited}
})

test('a non-console listener blocks startup before any child is launched', async () => {
  const occupied=createServer((req,res)=>{res.writeHead(503);res.end('fixture')})
  await new Promise(done=>occupied.listen(0,'127.0.0.1',done))
  const port=occupied.address().port,config={...settings('busy-port'),port,consoleHref:`http://127.0.0.1:${port}`}
  mkdirSync(join(config.backendDir,'console','web'),{recursive:true})
  mkdirSync(join(config.backendDir,'runtime','bin'),{recursive:true})
  writeFileSync(join(config.backendDir,'console','web','server.py'),'fixture')
  writeFileSync(join(config.backendDir,'runtime','bin','python3'),'must not execute')
  writeFileSync(join(config.backendDir,'installed.json'),'{}')
  try {
    await assert.rejects(host.startBackendRuntime(config),/端口已被/)
    assert.equal(existsSync(join(config.backendDir,'backend.pid')),false)
  } finally {await new Promise(done=>occupied.close(done))}
})

test('OAS preview and offline sync preserve runtime data, then replace only the code', async () => {
  const config = settings('oas-sync')
  config.root = join(root, 'checkout')
  const source = join(config.root, 'OAS')
  const deployed = join(config.backendDir, 'console', 'OAS')
  const python = process.platform === 'win32' ? join(config.backendDir, 'runtime', 'python.exe')
    : join(config.backendDir, 'runtime', 'bin', 'python3')
  for (const tree of [source, deployed]) {
    mkdirSync(join(tree, 'tasks'), { recursive: true })
    mkdirSync(join(tree, 'config'))
    writeFileSync(join(tree, 'config', 'template.json'), '{}')
    writeFileSync(join(tree, 'tasks', 'base_task.py'), '# base task')
  }
  writeFileSync(join(deployed, 'tasks', 'removed.py'), '# old')
  writeFileSync(join(deployed, 'config', 'deploy.yaml'), 'local settings')
  writeFileSync(join(source, 'config', 'deploy.yaml'), 'checkout settings')
  mkdirSync(join(deployed, 'tasks', 'XuwuElite'))
  writeFileSync(join(deployed, 'tasks', 'XuwuElite', 'script_task.py'), '# custom task')
  mkdirSync(join(config.backendDir, 'console', 'web'))
  mkdirSync(join(config.backendDir, 'data'))
  mkdirSync(join(python, '..'), { recursive: true })
  writeFileSync(python, '# fixture')
  writeFileSync(join(config.backendDir, 'console', 'web', 'server.py'), '# fixture')
  writeFileSync(join(config.backendDir, 'installed.json'), '{}')
  writeFileSync(join(config.backendDir, 'data', 'account'), 'account data')
  git(source, 'init', '-b', 'dev')
  git(source, 'config', 'user.name', 'Test')
  git(source, 'config', 'user.email', 'test@invalid')
  git(source, 'add', '.')
  git(source, 'commit', '-m', 'OAS fixture')
  writeFileSync(join(source, 'tasks', 'base_task.py'), '# updated worktree')
  const preview = await host.syncOasCheckout(config, 'check')
  assert.match(preview.changes, /removed\.py/)
  assert.doesNotMatch(preview.changes, /template\.json/)
  assert.equal(readFileSync(join(deployed, 'tasks', 'base_task.py'), 'utf8'), '# base task')
  assert.equal((await host.syncOasCheckout(config, 'offline')).ok, true)
  assert.equal(readFileSync(join(deployed, 'tasks', 'base_task.py'), 'utf8'), '# updated worktree')
  assert.equal(readFileSync(join(deployed, 'config', 'deploy.yaml'), 'utf8'), 'local settings')
  assert.equal(readFileSync(join(config.backendDir, 'data', 'account'), 'utf8'), 'account data')
  assert.ok(existsSync(join(deployed, 'tasks', 'XuwuElite', 'script_task.py')))
  assert.ok(!existsSync(join(deployed, 'tasks', 'removed.py')))
  assert.equal((await host.syncOasCheckout(config, 'check')).changes, '')
  if (!psAvailable || process.platform === 'win32') return

  const socket = createServer()
  await new Promise(done => socket.listen(0, '127.0.0.1', done))
  config.port = socket.address().port
  config.consoleHref = `http://127.0.0.1:${config.port}`
  config.consoleUrl = new URL(config.consoleHref)
  await new Promise(done => socket.close(done))
  writeFileSync(python, `#!/bin/sh
exec "${process.execPath}" "${join(config.backendDir, 'runtime-fixture.cjs')}"
`, { mode: 0o755 })
  chmodSync(python, 0o755)
  writeFileSync(join(config.backendDir, 'runtime-fixture.cjs'), `
const { existsSync, readFileSync } = require('node:fs')
const { createServer } = require('node:http')
if (readFileSync('OAS/tasks/base_task.py', 'utf8') === '# broken') process.exit(1)
createServer((req, res) => {
  const busy = req.url === '/api/busy' && existsSync(process.env.ONMYOJI_DATA_DIR + '/busy')
  res.end(JSON.stringify({ ok: true, busy, reasons: busy ? ['fixture busy'] : [],
    instance: { kind: 'portable', pid: process.pid, root: process.cwd() } }))
}).listen(Number(process.env.PORT), '127.0.0.1')
`)
  await host.startBackendRuntime(config)
  try {
    writeFileSync(join(source, 'tasks', 'base_task.py'), '# broken')
    const busyMarker = join(config.backendDir, 'data', 'busy')
    writeFileSync(busyMarker, '')
    await assert.rejects(host.syncOasCheckout(config, 'apply'), /fixture busy/)
    rmSync(busyMarker)
    await assert.rejects(host.syncOasCheckout(config, 'apply'), /已恢复上一版 OAS/)
    assert.equal(readFileSync(join(deployed, 'tasks', 'base_task.py'), 'utf8'), '# updated worktree')
    assert.equal((await host.backendRuntimeStatus(config)).running, true)
  } finally {
    await host.stopBackendRuntime(config, { force: true })
  }
})

test('proxy preserves API body and target while stripping synthetic host credentials', async () => {
  let observed
  const upstream=createServer((req,res)=>{
    let body='';req.on('data',chunk=>{body+=chunk});req.on('end',()=>{
      observed={headers:req.headers,path:req.url,method:req.method,body}
      res.setHeader('content-type','application/json');res.end('{"ok":true}')
    })
  })
  await new Promise(done=>upstream.listen(0,'127.0.0.1',done))
  const url=new URL(`http://127.0.0.1:${upstream.address().port}`)
  const proxy=createServer((req,res)=>host.proxyRequest(req,res,{consoleUrl:url,basePath:''}))
  await new Promise(done=>proxy.listen(0,'127.0.0.1',done))
  try {
    const body='{"task_id":"fixture"}'
    const result=await new Promise((done,reject)=>{
      const req=request({hostname:'127.0.0.1',port:proxy.address().port,path:'/onmyoji/api/test?fixture=1',method:'POST',headers:{host:'untrusted.invalid',cookie:'synthetic-cookie',authorization:'synthetic-auth','x-dsh-desktop-renderer':'synthetic-marker','content-type':'application/json','content-length':Buffer.byteLength(body)}},res=>{
        let data='';res.on('data',chunk=>{data+=chunk});res.on('end',()=>done({status:res.statusCode,data}))
      })
      req.on('error',reject);req.end(body)
    })
    assert.equal(result.status,200);assert.equal(result.data,'{"ok":true}')
    assert.equal(observed.path,'/api/test?fixture=1');assert.equal(observed.body,body)
    assert.equal(observed.headers.host,url.host)
    for(const key of ['cookie','authorization','x-dsh-desktop-renderer'])assert.equal(observed.headers[key],undefined)
  } finally {
    await new Promise(done=>proxy.close(done));await new Promise(done=>upstream.close(done))
  }
})

test('module install commits only with a completion marker and checks core version', async (t) => {
  if (process.platform !== 'darwin' || process.arch !== 'arm64') return t.skip('fixture targets the macOS arm64 module')
  const config = settings('module-install')
  mkdirSync(config.backendDir, {recursive:true})
  writeFileSync(join(config.backendDir,'installed.json'), JSON.stringify({version:'1.5.0'}, null, 2))
  const content = join(root,'module-content')
  mkdirSync(join(content,'site-packages'), {recursive:true})
  writeFileSync(join(content,'manifest.json'), JSON.stringify({id:'local-llm', version:'1.0.0', platform:'darwin-arm64'}))
  writeFileSync(join(content,'site-packages','fixture.txt'), 'fixture')
  const archive = join(root,'module.tar.gz')
  execFileSync('tar',['-czf',archive,'-C',content,'.'])
  const def = {
    id:'local-llm', version:'1.0.0', platform:'darwin-arm64', requiresCore:'1.5.0',
    url:'file://'+archive, sha256:hash(archive), size:1,
  }
  await host.installModuleAsync(config, def)
  const installed = host.moduleDefs(config).find(item => item.id === 'local-llm')
  assert.equal(installed.installed, true)
  assert.ok(existsSync(join(installed.dir, 'installed.json')))
  rmSync(join(installed.dir, 'installed.json'))
  assert.equal(host.moduleDefs(config).find(item => item.id === 'local-llm').installed, false)

  const old = settings('module-old-core')
  mkdirSync(old.backendDir, {recursive:true})
  writeFileSync(join(old.backendDir,'installed.json'), JSON.stringify({version:'1.0.0'}, null, 2))
  await assert.rejects(host.installModuleAsync(old, def), /需要核心/)
})

// Tiny handcrafted archives exercise metadata that a filename-only listing misses.
function tarFixture(name, entries) {
  const blocks=[]
  for(const {path, type='0', link='', data=''} of entries) {
    const body=Buffer.from(data), header=Buffer.alloc(512)
    const put=(offset,length,text)=>header.write(text,offset,length,'utf8')
    put(0,100,path); put(100,8,'0000755\0'); put(108,8,'0000000\0'); put(116,8,'0000000\0')
    put(124,12,body.length.toString(8).padStart(11,'0')+'\0'); put(136,12,'00000000000\0')
    header.fill(32,148,156); put(156,1,type); put(157,100,link); put(257,6,'ustar\0'); put(263,2,'00')
    put(148,8,[...header].reduce((a,b)=>a+b,0).toString(8).padStart(6,'0')+'\0 ')
    blocks.push(header,body,Buffer.alloc((512-body.length%512)%512))
  }
  blocks.push(Buffer.alloc(1024))
  const archive=join(root,name+'.tar.gz')
  writeFileSync(archive,gzipSync(Buffer.concat(blocks)))
  return archive
}
function paxField(key,value) {
  const record=` ${key}=${value}\n`; let size=record.length+1
  while(String(size).length+record.length!==size) size=String(size).length+record.length
  return String(size)+record
}

test('tar preserves package-local runtime symlinks, hardlinks and PAX paths', async()=>{
  const archive=tarFixture('safe-links',[
    {path:'lib/python',data:'runtime'},
    {path:'bin/python',type:'2',link:'../lib/python'},
    {path:'lib/copy',type:'1',link:'lib/python'},
    {path:'pax',type:'x',data:paxField('path','lib/long-name')},
    {path:'placeholder',data:'pax content'},
  ])
  const dest=join(root,'safe-links-output')
  await host.extractArchive(archive,dest)
  assert.equal(readFileSync(join(dest,'bin/python'),'utf8'),'runtime')
  assert.equal(readFileSync(join(dest,'lib/copy'),'utf8'),'runtime')
  assert.equal(readFileSync(join(dest,'lib/long-name'),'utf8'),'pax content')
})

for(const [name,entries] of [
  ['parent',[{path:'../escaped',data:'bad'}]],
  ['absolute',[{path:'/escaped',data:'bad'}]],
  ['windows-drive',[{path:'C:/escaped',data:'bad'}]],
  ['windows-alias',[{path:'.git./config',data:'bad'}]],
  ['windows-device',[{path:'NUL:stream',data:'bad'}]],
  ['gnu-long-path',[{path:'long',type:'L',data:'../escaped\0'},{path:'safe',data:'bad'}]],
  ['pax-global',[{path:'pax',type:'g',data:paxField('path','../escaped')},{path:'safe',data:'bad'}]],
  ['special-file',[{path:'device',type:'3'}]],
  ['symlink-outside',[{path:'link',type:'2',link:'../outside'}]],
  ['hardlink-outside',[{path:'link',type:'1',link:'../outside'}]],
  ['pax-path',[{path:'pax',type:'x',data:paxField('path','../escaped')},{path:'safe',data:'bad'}]],
  ['pax-link',[{path:'pax',type:'x',data:paxField('linkpath','/outside')},{path:'safe',type:'2',link:'safe'}]],
  ['link-child',[{path:'folder',type:'2',link:'inside'},{path:'folder/file',data:'bad'}]],
  ['duplicate',[{path:'file',data:'ok'},{path:'file',type:'2',link:'inside'}]],
  ['repository-metadata',[{path:'.git/config',data:'bad'}]],
]) {
  test(`tar rejects ${name} before extracting any member`, async()=>{
    const archive=tarFixture('reject-'+name,[{path:'sentinel',data:'must not extract'},...entries])
    const dest=join(root,'reject-'+name+'-output')
    await assert.rejects(host.extractArchive(archive,dest))
    assert.equal(existsSync(join(dest,'sentinel')),false)
  })
}


test('tar refuses existing destination symlinks before writing any file', async()=>{
  const outside=join(root,'outside-links'); mkdirSync(outside)
  const dest=join(root,'existing-link-output'); mkdirSync(dest)
  symlinkSync(outside,join(dest,'folder'))
  const archive=tarFixture('existing-link',[{path:'sentinel',data:'no write'},{path:'folder/file',data:'bad'}])
  await assert.rejects(host.extractArchive(archive,dest))
  assert.equal(existsSync(join(dest,'sentinel')),false)
  assert.equal(existsSync(join(outside,'file')),false)
})
