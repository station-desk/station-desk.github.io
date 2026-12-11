import {spawnSync} from 'node:child_process';
import {writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./',import.meta.url)), skill=process.argv[2];
if(!skill)throw Error('Usage: node build.mjs /path/to/agentify-website [--check]');
const read=async name=>JSON.parse(await readFile(new URL(name,import.meta.url),'utf8'));
const [station,cfg,man,hocon]=await Promise.all(['station.json','deployment.json','agent-manifest.json','station_desk.hocon'].map(read));
const iso=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
if(typeof station.label!=='string'||!station.label.trim()||typeof station.region!=='string'||typeof station.sample!=='boolean'||!iso(station.updated)||!Array.isArray(station.shifts)||!station.shifts.length||!Array.isArray(station.tips))throw Error('Invalid station details.');
const shifts=new Set();for(const v of station.shifts){const {p25,p50,p75}=v.routeMiles??{};if(shifts.has(v.shift)||!['AM','PM'].includes(v.shift)||![p25,p50,p75,v.overrunMinutes].every(x=>Number.isFinite(x)&&x>=0)||p25>p50||p50>p75||!Number.isInteger(v.reportCount)||v.reportCount<0||(station.sample&&v.reportCount!==0))throw Error('Invalid station shift statistics.');shifts.add(v.shift);}
for(const tip of station.tips)if(!iso(tip.date)||typeof tip.text!=='string')throw Error('Invalid dated tip.');
const canWrite=new URL(cfg.site).origin!==new URL(cfg.callerSite).origin;
man.actions.agentTools=['get_station_facts','typical_block',...(canWrite?['submit_observation']:[])];
const instruction=hocon.tools[0].instructions.split(' Use website_submit_observation')[0];
hocon.tools[0].instructions=instruction+(canWrite?' Use website_submit_observation only for the exact request Open observation form, if the tool is available. Preselect AM unless a shift was specified; the visitor can change it in the window. Never ask for observation details in chat or claim a report was submitted.':'');
if(!process.argv.includes('--check'))for(const [f,v] of [['agent-manifest.json',man],['station_desk.hocon',hocon]])await writeFile(new URL(f,import.meta.url),JSON.stringify(v,null,2)+'\n');
const out=spawnSync(process.execPath,[resolve(skill,'scripts/build_network.mjs'),'station_desk.hocon','--manifest','agent-manifest.json',...process.argv.slice(3)],{cwd:root,stdio:'inherit'});process.exitCode=out.status??1;
