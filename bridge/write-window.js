import {station,shiftSchema} from '../js/site-data.js';
import config from '../deployment.json' with {type:'json'};
export function observationDraft({shift,miles,overrun}) {
 if(!shiftSchema.enum.includes(shift) || !Number.isFinite(miles)||miles<0||miles>1500||!Number.isInteger(overrun)||overrun<0||overrun>600)throw new RangeError('Enter valid route miles and overrun minutes.');
 const u=new URL(config.issueUrl);u.searchParams.set('title',`Station observation · ${shift}`);
 u.searchParams.set('body',`Station: ${station.label}\nShift: ${shift}\nObserved route miles: ${miles}\nObserved overrun minutes: ${overrun}\n\nNo personal or package data.`);return u;
}
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
export function mountObservation(root,{shift,onFinish,from}={}){
 const form=el('form'), summary=el('p'), review=el('div'), submit=el('button','Review draft');
 const make=(text,input)=>{const l=el('label',text);l.append(input);form.append(l);return input;};
 const s=make('Shift',el('select'));for(const n of shiftSchema.enum){const o=el('option',n);o.value=n;s.append(o);}if(shift)s.value=shift;
 const field=(label,max,step)=>{const a=make(label,el('input'));Object.assign(a,{type:'number',min:'0',max:String(max),step:String(step),required:true});return a;};
 const miles=field('Route miles',1500,.1), overrun=field('Overrun (minutes)',600,1);
 const cancel=el('button','Cancel');cancel.type='button';cancel.className='plain';cancel.onclick=()=>{form.reset();review.replaceChildren();onFinish?.({ok:false,reason:'Visitor cancelled. No report opened.'});};
 if(from)root.append(el('p',`Requested by ${from}. This form is on the station desk’s origin.`));
 form.append(submit,cancel,summary,review);root.append(form);
 form.oninput=()=>review.replaceChildren();form.onsubmit=e=>{e.preventDefault();try{const draft=observationDraft({shift:s.value,miles:miles.valueAsNumber,overrun:overrun.valueAsNumber});const text=el('pre',draft.searchParams.get('body'));const link=el('a','Open public issue draft');link.href=draft.href;link.target='_blank';link.rel='noopener noreferrer';link.onclick=()=>{summary.textContent='Draft requested. No report has been submitted.';if(onFinish)setTimeout(()=>onFinish({ok:true,submitted:false,note:'Visitor opened a draft link; no report submitted.'}),200);};review.replaceChildren(el('p',`Destination: ${draft.origin}. The following text will be included in the draft URL.`),text,link);link.focus();}catch(e){summary.textContent=e.message;}};
}
export function registerObservation(registry,{callerSite,site}=config){
 const allowedOrigin=new URL(callerSite).origin;
 if(allowedOrigin===new URL(site).origin)return; // No path-level caller authorization.
 registry.register({name:'submit_observation',description:'Open the station origin’s reviewed observation form for a shift. Never collect personal data or claim an issue was submitted.',inputSchema:{type:'object',properties:{shift:shiftSchema},required:['shift'],additionalProperties:false},effect:'irreversible',availability:'bridge',callerOrigins:[allowedOrigin],confirmsInWindow:true,execute:({shift},{callerOrigin})=>new Promise(resolve=>{if(callerOrigin!==allowedOrigin){resolve({ok:false,reason:'Caller is not authorized.'});return;}const main=el('main');main.className='shell paper';main.append(el('h1','Review station observation'));document.body.append(main);mountObservation(main,{shift,onFinish:resolve,from:callerOrigin});})});
}
