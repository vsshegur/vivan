'use strict';
const $=id=>document.getElementById(id);
let current=null, unlocked=false, busy=false, version=0;
const dateFormat=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true});
function message(text,error=false){$('message').textContent=text;$('message').classList.toggle('error',error)}
function lockState(value){unlocked=value;$('lockTitle').textContent=value?'Editor unlocked':'Editor locked';$('lockText').textContent=value?'You can now update the internal reference. Editing access expires automatically.':'Enter your PIN to enable editing. Anyone can view the reference code.';$('loginForm').hidden=value;$('logout').hidden=!value;if(!value){$('editForm').hidden=true;$('newCode').value=''}$('edit').hidden=!value||!$('editForm').hidden;}
function connection(ok){const el=$('connection');el.className='connection '+(ok?'online':'offline');el.innerHTML='<i></i> '+(ok?'Connected':'Offline');}
function render(data){current=data.code;$('code').textContent=current??'------';$('updated').textContent=data.updatedAt?'Updated: '+dateFormat.format(new Date(data.updatedAt))+' IST':'No reference set yet';$('copy').disabled=current===null;lockState(data.unlocked);connection(true)}
async function api(path,method='GET',body){const r=await fetch('/api/'+path,{method,credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const data=await r.json().catch(()=>({error:'Server unavailable'}));if(!r.ok){const e=new Error(data.error||'Request failed');e.status=r.status;throw e}return data;}
async function refresh(){if(busy)return;const v=version;try{const data=await api('status');if(v===version&&!busy)render(data)}catch(e){if(v===version&&!busy){connection(false);$('updated').textContent=current?'Connection lost · showing last loaded value':'Unable to load reference';}}}
async function action(fn,button){if(busy)return;busy=true;version++;button.disabled=true;try{await fn()}catch(e){if(e.status===401)lockState(false);message(e.message,true)}finally{busy=false;button.disabled=false;version++;}}
$('loginForm').addEventListener('submit',e=>{e.preventDefault();const pin=$('pin').value;$('pin').value='';action(async()=>{await api('login','POST',{pin});lockState(true);message('Editor unlocked.');},e.submitter)});
$('edit').addEventListener('click',()=>{$('editForm').hidden=false;$('edit').hidden=true;$('newCode').value=current??'';$('newCode').focus();$('newCode').select()});
$('cancel').addEventListener('click',()=>{$('editForm').hidden=true;$('edit').hidden=!unlocked;$('newCode').value=''});
$('editForm').addEventListener('submit',e=>{e.preventDefault();const code=$('newCode').value;if(!/^\d{6}$/.test(code))return message('Enter exactly six digits.',true);action(async()=>{const data=await api('code','PUT',{code});$('editForm').hidden=true;render(data);$('newCode').value='';message('Reference updated successfully.');},e.submitter)});
$('logout').addEventListener('click',e=>action(async()=>{await api('logout','POST',{});lockState(false);message('Editor locked.');},e.currentTarget));
$('copy').addEventListener('click',async()=>{if(current===null)return;try{await navigator.clipboard.writeText(current);message('Reference copied.')}catch{message('Clipboard unavailable. Select the reference to copy it.',true)}});
refresh();setInterval(refresh,10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
