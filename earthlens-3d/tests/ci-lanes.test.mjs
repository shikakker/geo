import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const workflow=readFileSync(new URL('../../.github/workflows/earthlens-3d.yml',import.meta.url),'utf8');
function job(name) {
 const pattern=new RegExp('^  '+name+':\\n([\\s\\S]*?)(?=^  [\\w-]+:\\s*$|(?![\\s\\S]))','m');
 return workflow.match(pattern)?.[1]||'';
}

test('pull-request CI checks and builds EarthLens without running live provider smoke',()=>{
 const pr=job('build');
 assert.match(pr,/if:.*github\.event_name == 'pull_request'/);
 assert.match(pr,/run: npm run check/);
 assert.match(pr,/run: npm run build/);
 assert.match(pr,/test -f dist\/index\.html/);
 assert.doesNotMatch(pr,/vars\.|secrets\.|VITE_CESIUM_ION_PUBLIC_TOKEN|tests\/.*(?:browser|smoke)\.mjs|npm run preview/);
});

test('provider smoke remains available only on main pushes and manual dispatch',()=>{
 const provider=job('provider-smoke');
 assert.match(provider,/if:.*github\.event_name == 'workflow_dispatch'.*github\.event_name == 'push'.*github\.ref == 'refs\/heads\/main'/);
 assert.match(provider,/node tests\/satellite-roofs-browser\.mjs/);
 assert.match(provider,/node tests\/browser-smoke\.mjs/);
 assert.match(provider,/node tests\/scene-smoke\.mjs/);
 assert.match(provider,/if:.*vars\.CESIUM_ION_PUBLIC_TOKEN != ''/);
 assert.match(provider,/EARTHLENS_SCENE_ID: redmond-campus-khr/);
 assert.match(provider,/EARTHLENS_SCENE_ID: wilhelmina-khr/);
});
