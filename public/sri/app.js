'use strict';
const $=id=>document.getElementById(id);let csrf='',busy=false,rec=null,wake=false,armed=false,speaking=false;
const endpoint='../api/sri/';
async function api(path,data){const r=await fetch(endpoint+path,{method:data===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-SRI-CSRF':csrf},...(data===undefined?{}:{body:JSON.stringify(data)})});const j=await r.json();if(!r.ok)throw Error(j.error||'Request failed');return j;}
function status(s){$('status').textContent=s;}
function show(j){csrf=j.csrf;$('login').hidden=j.authenticated;$('assistant').hidden=!j.authenticated;status(j.authenticated?'Ready':'Locked');}
function log(s){const p=document.createElement('p');p.textContent=s;$('log').append(p);$('log').scrollTop=$('log').scrollHeight;}
function voices(){const v=window.speechSynthesis?.getVoices()||[];const select=$('voice');select.replaceChildren();v.forEach(x=>{const o=document.createElement('option');o.value=x.voiceURI;o.textContent=x.name+' ('+x.lang+')';select.append(o);});const preferred=v.find(x=>/zira|female|samantha|jenny|aria/i.test(x.name)&&x.lang.startsWith('en'));if(preferred)select.value=preferred.voiceURI;}
if(window.speechSynthesis){voices();speechSynthesis.onvoiceschanged=voices;}
function listen(){if(!rec||speaking||busy||document.hidden)return;try{rec.start();}catch(e){status('Microphone already active or unavailable');}}
function say(s){if(!$('speak').checked||!window.speechSynthesis)return;speaking=true;rec?.abort();const u=new SpeechSynthesisUtterance(s);u.voice=speechSynthesis.getVoices().find(v=>v.voiceURI===$('voice').value)||null;u.rate=.95;u.onend=u.onerror=()=>{speaking=false;if(wake)listen();};speechSynthesis.speak(u);}
async function send(m){if(busy||!m.trim())return;busy=true;rec?.abort();log('You: '+m);status('Thinking');try{const j=await api('chat',{message:m,cloud:$('cloud').checked});log('SRI ['+j.provider+']: '+j.text);say(j.text);status('Ready');}catch(e){status(e.message);}finally{busy=false;if(wake&&!speaking)listen();}}
$('loginForm').onsubmit=async e=>{e.preventDefault();try{show(await api('login',{password:$('password').value}));$('password').value='';}catch(e){status(e.message);}};
$('chat').onsubmit=e=>{e.preventDefault();const m=$('message').value;$('message').value='';send(m);};
$('logout').onclick=async()=>{stop();try{await api('logout',{});$('log').replaceChildren();show(await api('session'));}catch(e){status(e.message);}};
$('delete').onsubmit=async e=>{e.preventDefault();if(!confirm('Delete this memory?'))return;try{await api('delete',{id:Number($('memoryId').value)});log('Memory deletion requested.');}catch(e){status(e.message);}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){rec=new SR();rec.lang='en-US';rec.onresult=e=>{const t=e.results[e.resultIndex][0].transcript.trim();if(!wake||armed){armed=false;send(t);}else if(/^hey\s+(sri|sree|shri|three)[, ]*/i.test(t)){const m=t.replace(/^hey\s+(sri|sree|shri|three)[, ]*/i,'');if(m)send(m);else{armed=true;status('Awaiting command');}}};rec.onend=()=>{if(wake&&!busy&&!speaking)setTimeout(listen,350);};rec.onerror=e=>{if(e.error!=='aborted'&&e.error!=='no-speech'){wake=false;status('Voice: '+e.error);}};}
function stop(){wake=false;armed=false;rec?.abort();window.speechSynthesis?.cancel();speaking=false;status('Voice stopped');}
$('mic').onclick=()=>{if(!rec)return status('Speech recognition unavailable');wake=false;listen();};$('wake').onclick=()=>{if(!rec)return status('Speech recognition unavailable');wake=true;listen();status('Listening for Hey SRI');};$('stop').onclick=stop;document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
api('session').then(show).catch(e=>status(e.message));if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
