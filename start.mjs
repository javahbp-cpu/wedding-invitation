import {randomBytes} from 'node:crypto';
import {spawnSync,spawn} from 'node:child_process';
import {writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
process.chdir(root);
const cli=path.join(root,'node_modules','wrangler','bin','wrangler.js');
if(!existsSync(cli)) {console.error('请在 V3 目录运行 npm ci 后再次启动。');process.exit(1)}
try {writeFileSync('.dev.vars','ADMIN_KEY='+randomBytes(20).toString('base64url')+'\n',{flag:'wx',mode:0o600})}
catch(e){if(e.code!=='EEXIST')throw e}
const env={...process.env,WRANGLER_SEND_METRICS:'false',X_LOCAL_EXPLORER:'false',X_LOCAL_OBSERVABILITY:'false'};
const state=path.join(root,'本地数据');
const init=spawnSync(process.execPath,[cli,'d1','execute','wedding-v3-local','--local','--persist-to',state,'--file','schema.sql'],{env,stdio:'inherit'});
if(init.status!==0)process.exit(1);
const child=spawn(process.execPath,[cli,'dev','--local','--ip','127.0.0.1','--port','8725','--persist-to',state,'--inspector-port','9245','--show-interactive-dev-session=false'],{env,stdio:'inherit'});
child.on('exit',code=>process.exit(code??1));
