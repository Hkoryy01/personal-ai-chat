(() => {
'use strict';
const $ = id => document.getElementById(id);
const api = 'https://api.groq.com/openai/v1';
const system = 'You are Lazy AI, a helpful everyday assistant. Answer in the user\'s language (English, Hindi or Hinglish). Be direct, accurate, and useful. Explain uncertainty, avoid inventing facts, and be respectful of different views. Help with learning, writing, planning and coding. Never claim to have performed actions you cannot perform.';
const storageName='lazy-ai.local-key.v1';
const modelName='lazy-ai.local-model.v1';
function load(name){try{return localStorage.getItem(name)||'';}catch{return '';}}
function save(name,value){try{if(value)localStorage.setItem(name,value);else localStorage.removeItem(name);return true;}catch{return false;}}
let key = '', history = [], controller = null, busy = false;
function error(message) { $('error').textContent = message; $('error').hidden = !message; }
function state() { $('indicator').textContent = key ? '● Connected' : '● Offline'; $('indicator').style.color = key ? '#79e0bd' : ''; $('send').disabled = !key || busy; $('stop').hidden = !busy; $('connect').disabled = busy; $('disconnect').hidden = !key && !load(storageName); $('disconnect').disabled = busy; $('clear').disabled = busy; $('model').disabled = busy; }
async function request(path, options = {}) {
 const response = await fetch(api + path, {...options, cache:'no-store', headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'}});
 if(!response.ok){ const data=await response.json().catch(()=>({})); throw new Error(response.status===401?'Invalid API key. Create a new one in the Groq console.':response.status===429?'Groq rate limit reached. Try again later.': 'Groq error '+response.status+': '+(data.error?.message||response.statusText)); }
 return response.json();
}
async function connect(candidate,remember) {
 if(busy) return;
 candidate=candidate.trim(); if(!candidate){error('Enter your Groq API key.');return;}
 key=candidate; $('key').value=''; busy=true; state(); error(''); $('connection').textContent='Checking connection…';
 controller=new AbortController();
 try{const result=await request('/models',{signal:controller.signal}); const available=new Set((result.data||[]).map(x=>x.id)); for(const option of $('model').options){option.disabled=!available.has(option.value);} const first=Array.from($('model').options).find(x=>!x.disabled); if(!first) throw new Error('Neither configured model is available for this key.'); if($('model').selectedOptions[0]?.disabled) $('model').value=first.value; $('connection').textContent='Connected to Groq'; $('setup').hidden=true; if(remember){if(!save(storageName,key))error('Connected, but browser storage is unavailable.');}else save(storageName,''); }
 catch(e){key='';$('setup').hidden=false;if(e.message.startsWith('Invalid API key'))save(storageName,'');$('connection').textContent='Not connected';error(e.name==='AbortError'?'Connection cancelled.':e.message==='Failed to fetch'?'Network or browser CORS error. See the repository README.':e.message);}
 finally{busy=false;controller=null;state();}
}
$('connect').addEventListener('click',()=>connect($('key').value,$('remember').checked));
$('disconnect').onclick=()=>{if(controller)controller.abort();save(storageName,'');key='';$('key').value='';$('setup').hidden=false;$('connection').textContent='Not connected';state();};
$('model').addEventListener('change',()=>save(modelName,$('model').value));
$('settings').onclick=()=>{$('setup').hidden=!$('setup').hidden;};
function append(role,content){$('welcome').hidden=true; const el=document.createElement('article');el.className='message '+role;const who=document.createElement('div');who.className='who';who.textContent=role==='user'?'YOU':'LAZY AI';const body=document.createElement('div');body.className='body';body.textContent=content;el.append(who,body);if(role==='assistant'){const copy=document.createElement('button');copy.type='button';copy.className='copy';copy.textContent='Copy';copy.onclick=async()=>{try{await navigator.clipboard.writeText(body.textContent);copy.textContent='Copied';}catch{error('Clipboard unavailable. Select and copy the message.');}};el.append(copy);}$('messages').append(el);el.scrollIntoView({block:'nearest'});return {el,body};}
$('composer').addEventListener('submit',async event=>{
 event.preventDefault();const content=$('prompt').value.trim();if(!content||busy||!key)return;
 error('');$('prompt').value='';busy=true;state();const user=append('user',content);const reply=append('assistant','Thinking…');controller=new AbortController();
 try{const data=await request('/chat/completions',{method:'POST',signal:controller.signal,body:JSON.stringify({model:$('model').value,messages:[{role:'system',content:system},...history.slice(-24),{role:'user',content}],max_completion_tokens:4096,temperature:0.6})});const answer=data.choices?.[0]?.message?.content;if(typeof answer!=='string'||!answer.trim())throw new Error('No final answer returned. Try a shorter prompt.');reply.body.textContent=answer;history.push({role:'user',content},{role:'assistant',content:answer});}
 catch(e){reply.el.remove();user.el.remove();$('prompt').value=content;if(!history.length)$('welcome').hidden=false;error(e.name==='AbortError'?'Request cancelled.':e.message==='Failed to fetch'?'Network or browser CORS error. Check the README.':e.message);}
 finally{busy=false;controller=null;state();}
});
$('stop').onclick=()=>controller?.abort();
$('prompt').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('composer').requestSubmit();}});
$('clear').onclick=()=>{if(busy)return;if(history.length&&!confirm('Clear this conversation?'))return;history=[];document.querySelectorAll('.message').forEach(x=>x.remove());$('welcome').hidden=false;error('');};
$('export').onclick=()=>{if(!history.length){error('No conversation to export.');return;}const content=history.map(m=>(m.role==='user'?'You':'Lazy AI')+':\n'+m.content).join('\n\n');const url=URL.createObjectURL(new Blob([content],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='lazy-ai-chat.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});
$('install').onclick=async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;$('install').hidden=true;};
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
document.querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>{$('prompt').value=b.dataset.prompt;$('prompt').focus();});state();
const savedModel=load(modelName);if(Array.from($('model').options).some(o=>o.value===savedModel))$('model').value=savedModel;
const savedKey=load(storageName);if(savedKey){connect(savedKey,true);}else{$('setup').hidden=false;}
})();