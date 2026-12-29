// The API runs in a separate repo. Export the same guide without importing React,
// browser credentials or the catalogue's photographs into the server runtime.
// Run at the web project root with node scripts/export-guide.mjs <api-checkout>.
import {build} from 'esbuild'
import {resolve} from 'node:path'
import {access} from 'node:fs/promises'
const api=process.argv[2]
if(!api)throw Error('Provide the local DarShana API checkout path')
await access(resolve(api,'assistant.js'))
const bundle={bundle:true,platform:'node',format:'esm',target:'node22'}
const compiled=await build({...bundle,entryPoints:['src/services/guideData.ts'],write:false})
const {attractions,places,cityPoints}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'))
await build({...bundle,entryPoints:['src/services/guideAnswers.ts'],outfile:resolve(api,'travel-guide.js'),
  banner:{js:'// Generated from the web project by scripts/export-guide.mjs. Edit src/services/guideAnswers.ts there.'},
  plugins:[{name:'compact-guide-data',setup(builder){
    builder.onLoad({filter:/guideData\.ts$/},()=>({
      contents:Object.entries({attractions,places,cityPoints}).map(([k,v])=>'export const '+k+'='+JSON.stringify(v)).join('\n'),loader:'js'
    }))
  }}]})
