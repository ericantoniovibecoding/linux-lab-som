'use strict';
const $=s=>document.getElementById(s);
// Cada misión tiene una solución de referencia. Se aceptan variantes equivalentes implementadas.

let completed={};try{const saved=JSON.parse(localStorage.getItem('som-linuxlab-v1')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))completed=saved}catch(e){};let level=0,task=0,history=[],hpos=0,cwd='/home/alumno',prev=cwd,aliases={},files={},ps1='',ping=false,mode=null,seen=false,solvedUsing=false,grub='GRUB_DEFAULT=0\nGRUB_TIMEOUT_STYLE=hidden\nGRUB_TIMEOUT=0\nGRUB_CMDLINE_LINUX_DEFAULT="quiet splash"\n';let packageSet=new Set(['sl','ncal']);let pagerCommand='',fileTimes={},timeCounter=100,removedNcal=false,reinstalledNcal=false,aliasLargoCreated=false,appliedGrub='';let feedback='',hintShown=false,pingTarget='',answerFeedback={},drafts={};let freeMode=false,aliasQuienCreated=false,homeMode=true;const total=levels.reduce((n,l)=>n+l.tasks.length,0);const key=(l=level,t=task)=>l+':'+t;const T=()=>levels[level].tasks[task];const current=()=>T();const vars=()=>({HOME:'/home/alumno',PWD:cwd,PATH:'/usr/local/bin:/usr/bin:/bin',SHELL:'/bin/bash',USER:'alumno',PS1:ps1||'alumno@som:~$ ',XDG_SESSION_TYPE:'wayland',XDG_CURRENT_DESKTOP:'ubuntu:GNOME'});const dirs={'/':['bin','boot','dev','etc','home','proc','tmp','usr','var'],'/home':['alumno'],'/home/alumno':['.bashrc','.profile','bienvenida.txt','apuntes.txt','Documentos','Descargas','Escritorio'],'/usr':['bin','share','local'],'/usr/share':['doc','man','applications'],'/etc':['hostname','shells','services','default'],'/etc/default':['grub'],'/tmp':[],'/proc':['version'],'/home/alumno/Documentos':[],'/home/alumno/Descargas':[],'/home/alumno/Escritorio':[]};function resetMachine(){if($('nanoOverlay'))$('nanoOverlay').remove();aliasQuienCreated=false;pagerCommand='';fileTimes={};timeCounter=100;removedNcal=false;reinstalledNcal=false;aliasLargoCreated=false;appliedGrub='';cwd='/home/alumno';prev=cwd;aliases={};files={'/etc/hostname':'som','/home/alumno/bienvenida.txt':'¡Bienvenido al laboratorio!\nCódigo: SOM-204','/home/alumno/apuntes.txt':'Linux\nTerminal\nUbuntu','/etc/shells':'/bin/sh\n/bin/bash\n/bin/dash','/etc/services':'http 80/tcp\nhttps 443/tcp\nssh 22/tcp\ndomain 53/udp','/proc/version':'Linux version 7.0.0-43-generic (gcc 13.3.0) #43-Ubuntu SMP'};grub='GRUB_DEFAULT=0\nGRUB_TIMEOUT_STYLE=hidden\nGRUB_TIMEOUT=0\nGRUB_CMDLINE_LINUX_DEFAULT="quiet splash"\n';Object.keys(files).forEach((f,i)=>fileTimes[f]=i+1);fileTimes['/home/alumno/.bashrc']=1;fileTimes['/home/alumno/.profile']=2;packageSet=new Set(['sl','ncal']);history=[];hpos=0;ps1='';ping=false;pingTarget='';mode=null;renderPrompt();$('cmd').value='';$('output').textContent='';out('Linux Lab · Ubuntu de práctica\nEscribe una orden o consulta la guía.\n','termnote');}
function path(p){p=(p||'~').replace(/^~(?=\/|$)/,'/home/alumno');let a=(p.startsWith('/')?p:cwd+'/'+p).split('/'),r=[];for(let x of a){if(!x||x==='.')continue;if(x==='..')r.pop();else r.push(x)}return '/'+r.join('/')}
function prompt(){return ps1||'alumno@som:'+cwd.replace(/^\/home\/alumno(?=\/|$)/,'~')+'$'}function renderPrompt(){$('prompt').textContent=prompt();$('termTitle').textContent='alumno@som: '+cwd.replace(/^\/home\/alumno(?=\/|$)/,'~');$('context').textContent='Usuario: alumno · Equipo: som · Carpeta: '+cwd+' · Máquina virtual simulada'}function out(s,cls=''){let d=document.createElement('div');d.textContent=s;d.className=cls;$('output').appendChild(d);$('termcontent').scrollTop=$('termcontent').scrollHeight}function norm(s){return s.trim().replace(/\s+/g,' ').replace(/\s*;\s*/g,'; ').replace(/\s*\|\s*/g,' | ')}
function canon(s){s=norm(s);const u={'--kernel-name':'-s','--nodename':'-n','--kernel-release':'-r','--kernel-version':'-v','--machine':'-m','--all':'-a'};if(s.startsWith('uname '))s=s.replace(/--[\w-]+/g,m=>u[m]||m);if(s.startsWith('ls ')){s=s.replace('--all','-a');let a=s.split(' '),f=a.slice(1).filter(x=>/^-[alrt]+$/.test(x)).join('').replace(/-/g,'');let rest=a.slice(1).filter(x=>!/^-[alrt]+$/.test(x));s=['ls',f?'-'+[...new Set(f)].sort().join(''):'',...rest].filter(Boolean).join(' ')}s=s.replace(/^cd(?=;|$)/,'cd ~').replace(/^cd \/home\/alumno(?=;|$)/,'cd ~');return s}
function matchCmd(s,goal){s=canon(s);goal=canon(goal);if(s===goal)return true;if(goal==='cat /etc/hostname'&&s==='uname -n')return true;if(goal==='ls -a'&&s==='ls -a ~')return true;if(goal==='cat /etc/hostname'&&s==='cat /etc/hostname')return true;if(goal==='cat bienvenida.txt'&&s==='cat /home/alumno/bienvenida.txt')return true;if(goal==='ls -l notas.txt'&&s==='ls -l /home/alumno/notas.txt')return true;return false}
const unlockKey='som-linuxlab-unlocked-v6';
function doneCount(i){return levels[i].tasks.filter((_,t)=>!!completed[key(i,t)]).length}
function levelDone(i){return doneCount(i)===levels[i].tasks.length}
let unlocked=0;
try{const old=localStorage.getItem(unlockKey);if(old!==null&&Number.isInteger(Number(old)))unlocked=Math.max(0,Math.min(levels.length-1,Number(old)));else levels.forEach((_,i)=>{if(doneCount(i)>0)unlocked=Math.max(unlocked,i)})}catch(e){}
function advanceUnlock(){while(unlocked<levels.length-1&&levelDone(unlocked))unlocked++;try{localStorage.setItem(unlockKey,String(unlocked))}catch(e){}}
function saveProgress(){advanceUnlock();try{localStorage.setItem('som-linuxlab-v1',JSON.stringify(completed))}catch(e){}}
function showHome(){if($('nanoOverlay'))$('nanoOverlay').remove();if(freeMode)resetMachine();homeMode=true;freeMode=false;render();$('homeTitle').focus();window.scrollTo(0,0)}
function updateScreen(){$('homeScreen').hidden=!homeMode;$('practiceScreen').hidden=homeMode;$('homeBtn').hidden=homeMode||freeMode}

function mark(i=task,refresh=true){if(freeMode||completed[key(level,i)])return false;completed[key(level,i)]=true;$('announcer').textContent='Misión '+(i+1)+' completada: '+levels[level].tasks[i][0];saveProgress();if(i===task)feedback='✓ Tarea completada correctamente.';if(refresh)render();return true}
function validGoal(t,s,before,result){if(!matchCmd(s,t[2]))return false;const kind=t[4];if(kind==='homePrev')return before==='/etc'&&cwd==='/home/alumno';if(kind==='docs')return cwd==='/home/alumno/Documentos';if(kind==='stayDocs')return before==='/home/alumno/Documentos'&&cwd===before;if(kind==='parentHome')return before==='/home/alumno/Documentos'&&cwd==='/home/alumno';if(kind==='bareCd')return norm(s)==='cd'&&cwd==='/home/alumno';if(kind==='ncalReinstall')return reinstalledNcal;if(kind==='ncalCheck')return reinstalledNcal&&packageSet.has('ncal');if(kind==='aliasLargo')return aliases.largo&&canon(aliases.largo)===canon('ls -la');if(kind==='removeLargo')return aliasLargoCreated&&!aliases.largo;if(kind==='kde')return packageSet.has('kubuntu-desktop');if(kind==='apply11')return grubMatches('grub11',appliedGrub)&&grubMatches('grubMessages',appliedGrub);if(kind==='apply5')return grubMatches('grub',appliedGrub);const goal=canon(t[2]);if(!goal.startsWith('whereis ')&&/^(bash:|ls:|cat:|more:|cal:|nano:|touch:|apt:|uname: opción|ping: indica|cp:|alias:|Permiso denegado)/m.test(result||''))return false;if(goal==='cd ..')return before==='/usr/share'&&cwd==='/usr';if(goal==='quien')return Boolean(aliases.quien)&&canon(aliases.quien)==='clear; whoami; date';if(goal==='unalias quien')return aliasQuienCreated&&!aliases.quien;if(goal==='ls -l notas.txt')return files[path('notas.txt')]!==undefined;if(goal==='ls -a')return cwd==='/home/alumno';return true}
function observe(s,before,result){let changed=false;for(let i=0;i<levels[level].tasks.length;i++){let t=levels[level].tasks[i];if(completed[key(level,i)]||t[4]==='ping'||(t[4]||'').startsWith('grub')||t[4]==='pager')continue;if(validGoal(t,s,before,result)){changed=mark(i,false)||changed;if(i===task)seen=true}}if(changed)render()}
function outputFor(cmd,elevated=false){let a=cmd.trim().split(/\s+/),c=a.shift()||'',arg=a.join(' ');if(!c)return '';if(aliases[c]&&!a.length){for(let part of splitSemi(aliases[c]))runOne(part);return ''}if(c==='sudo'){return outputFor(arg,true)}if(['apt','nano','update-grub','dpkg-reconfigure','reboot'].includes(c)&&!elevated)return 'Permiso denegado: usa sudo (simulación).';if(c==='clear'){$('output').textContent='';return ''}if(c==='pwd')return cwd;if(c==='whoami')return 'alumno';if(c==='id')return 'uid=1000(alumno) gid=1000(alumno) grupos=1000(alumno),27(sudo)';if(c==='who'&&arg==='-a')return 'system boot  2026-12-14 14:20\nalumno pts/0 2026-12-14 14:30  .  1200\nmarta pts/1 2026-12-14 14:42  .  1300';if(c==='who')return 'alumno   pts/0   2026-12-14 14:30\nmarta    pts/1   2026-12-14 14:42';if(c==='w')return 'USER     TTY      LOGIN@   WHAT\nalumno   pts/0    14:30    bash\nmarta    pts/1    14:42    top';if(c==='echo')return arg.replace(/^(['"])(.*)\1$/,'$2').replace(/\$([A-Za-z_][\w]*)/g,(_,v)=>vars()[v]??'');if(/^PS1=/.test(c)){ps1=cmd.slice(4).replace(/^(['"])(.*)\1$/,'$2');renderPrompt();return ''}if(c==='cd'){let d=arg==='-'?prev:path(arg);if(!(d in dirs))return 'bash: cd: '+arg+': No existe el directorio';prev=cwd;cwd=d;renderPrompt();return arg==='-'?cwd:''}if(c==='ls'&&a.includes('--help'))return 'Uso: ls [OPCIÓN]... [FICHERO]...\n-a, --all  incluye archivos ocultos\n-l  formato largo\n-r  orden inverso\n-t  orden por fecha';if(c==='ls'){if(a.some(v=>v.startsWith('-')&&v!=='--all'&&!/^-[alrt]+$/.test(v)))return 'ls: opción no reconocida';let flags=a.filter(v=>v.startsWith('-')).map(v=>v==='--all'?'-a':v).join(''),target=a.filter(v=>!v.startsWith('-'))[0]||cwd,p=path(target);let names=dirs[p]?[...dirs[p],...Object.keys(files).filter(x=>x.startsWith(p==='/'?'/':p+'/')&&!x.slice(p==='/'?1:p.length+1).includes('/')).map(x=>x.split('/').pop())]:files[p]!==undefined?[p.split('/').pop()]:null;if(!names)return 'ls: no se puede acceder a '+target;names=[...new Set(names)];if(!flags.includes('a')&&!flags.includes('--all'))names=names.filter(x=>!x.startsWith('.')||!dirs[p]);else if(dirs[p])names=['.','..',...names];if(flags.includes('t'))names.sort((x,y)=>(fileTimes[p+'/'+y]||0)-(fileTimes[p+'/'+x]||0)||x.localeCompare(y));else names.sort();if(flags.includes('r'))names.reverse();if(!flags.includes('l')||flags==='--all')return names.join('  ');return names.map(n=>{let f=dirs[p]?path((p==='/'?'':p)+'/'+n):p;let isdir=f in dirs||n==='.'||n==='..';return (isdir?'drwxr-xr-x':'-rw-r--r--')+' 1 alumno alumno '+String(isdir?4096:(files[f]||'').length).padStart(4)+' dic 14 14:30 '+n}).join('\n')}
if(c==='touch'){if(!arg)return 'touch: falta el nombre de archivo';let p=path(arg);if(!((p.slice(0,p.lastIndexOf('/'))||'/') in dirs))return 'touch: no existe el directorio';files[p]=files[p]??'';fileTimes[p]=++timeCounter;return ''}if(c==='cat'||c==='more'){let f=a.filter(v=>!v.startsWith('-'))[0];if(!f)return c+': indica un archivo';let p=path(f),v=p==='/etc/default/grub'?grub:files[p];if(v===undefined)return c+': '+f+': No existe el archivo';if(c==='more'){mode='pager';return v+'\n--Más-- (espacio / q)'}return a.includes('-n')?v.split('\n').map((x,i)=>String(i+1).padStart(3)+'  '+x).join('\n'):v}if(c==='uname'){let opts={'-s':'Linux','--kernel-name':'Linux','-n':'som','--nodename':'som','-r':'7.0.0-43-generic','--kernel-release':'7.0.0-43-generic','-v':'#43-Ubuntu SMP','--kernel-version':'#43-Ubuntu SMP','-m':'x86_64','--machine':'x86_64','-o':'GNU/Linux','-a':'Linux som 7.0.0-43-generic #43-Ubuntu SMP x86_64 GNU/Linux','--all':'Linux som 7.0.0-43-generic #43-Ubuntu SMP x86_64 GNU/Linux'};return opts[arg]||(!arg?'Linux':'uname: opción no reconocida')}
if(c==='lsmod')return 'Module                  Size  Used by\nusbhid                 65536  0\ne1000                 151552  0\nvboxguest             450560  1';if(c==='lsblk')return 'NAME   SIZE TYPE MOUNTPOINTS\nsda     40G disk\n├─sda1  1G part /boot/efi\n├─sda2 23G part /\n├─sda3  2G part [SWAP]\n└─sda4 14G part /home';if(c==='ip'&&arg==='a')return '1: lo: <LOOPBACK,UP>\n    inet 127.0.0.1/8\n2: enp0s3: <BROADCAST,UP>\n    inet 10.0.2.15/24';if(c==='ping'){if(!arg)return 'ping: indica un destino';ping=true;pingTarget=arg;return 'PING '+arg+' (simulado)\n64 bytes from '+arg+': icmp_seq=1 ttl=64 time=0.4 ms\n64 bytes from '+arg+': icmp_seq=2 ttl=64 time=0.5 ms\nPulsa Ctrl+C para terminar.'}if(c==='date'){if(arg==='--help')return 'date [+FORMATO]\n%d día · %m mes · %Y año · %A día de la semana · %B nombre completo del mes';let now=new Date(2026,11,14,14,30);let fmt={'%d':'14','%m':'12','%Y':'2026','%A':'lunes','%B':'diciembre'};return arg.startsWith('+')?arg.slice(1).replace(/%[dmYAB]/g,m=>fmt[m]||m):'lun 14 dic 2026 14:30:00 UTC'}if(c==='cal'){if(!packageSet.has('ncal'))return 'cal: orden no encontrada. Instala ncal.';function month(m,y){let s=new Date(y,m-1,1),n=new Date(y,m,0).getDate(),names=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];let r=names[m-1]+' '+y+'\nlu ma mi ju vi sá do\n'+'   '.repeat((s.getDay()+6)%7);for(let d=1;d<=n;d++){r+=String(d).padStart(2)+' ';if((d+(s.getDay()+6)%7)%7===0)r+='\n'}return r}if(arg==='-3')return month(11,2026)+'\n\n'+month(12,2026)+'\n\n'+month(1,2027);if(arg==='-y')return Array.from({length:12},(_,i)=>month(i+1,2026)).join('\n\n');if(a[0]==='-m')return month(+a[1]||12,2026);if(a.length===2&&+a[0]>=1&&+a[0]<=12&&+a[1]>0)return month(+a[0],+a[1]);return month(12,2026)}
if(c==='man'&&a[0]==='-k')return 'cat (1) - muestra archivos\nls (1) - lista archivos y carpetas\ntouch (1) - actualiza fechas de archivos';if(c==='man'||c==='info'){mode='pager';return (c==='man'?'MANUAL':'INFO GNU')+' · '+arg+'\n'+referenceFor(arg)+'\n(q para salir)'}if(c==='help')return arg==='cd'?'cd [DIRECTORIO]\nCambia de directorio. cd .. sube; cd - vuelve; cd ~ va a HOME.':arg==='history'?'history [-c]\n-c borra el historial.':referenceFor(arg);if(c==='type')return ['cd','history','alias','help','echo','pwd','exit'].includes(arg)?arg+' es una orden interna de la shell':aliases[arg]?arg+' es un alias de '+aliases[arg]:arg==='ls'?"ls es un alias habitual del listado":arg+' es /usr/bin/'+arg;if(c==='which')return ['cd','history','alias','help','exit'].includes(arg)?'':('/usr/bin/'+arg);if(c==='whereis')return arg+': /usr/bin/'+arg+' /usr/share/man/man1/'+arg+'.1.gz';if(c==='env')return Object.entries(vars()).map(([k,v])=>k+'='+v).join('\n');if(c==='alias'){if(!arg)return Object.entries(aliases).map(([k,v])=>"alias "+k+"='"+v+"'").join('\n')||"alias ls='ls --color=auto'";let m=arg.match(/^([\w-]+)=([\s\S]+)$/);if(!m)return 'alias: usa nombre=orden';if(m[1]==='largo')aliasLargoCreated=true;if(m[1]==='quien')aliasQuienCreated=true;aliases[m[1]]=m[2].replace(/^(['"])([\s\S]*)\1$/,'$2');return ''}if(c==='unalias'){delete aliases[arg];return ''}if(c==='history'){if(arg==='-c'){history=[];hpos=0;return ''}return history.map((v,i)=>String(i+1).padStart(3)+' '+v).join('\n')}
if(c==='apt'){let action=a[0],pkg=a[1];if(action==='update')return 'Leyendo listas de paquetes... Hecho\nCatálogo actualizado.';if(action==='upgrade')return 'Calculando actualización... Hecho\nActualizaciones instaladas (simulación).';if(action==='install'&&pkg){packageSet.add(pkg);if(pkg==='ncal'&&removedNcal)reinstalledNcal=true;return 'Configurando '+pkg+'... Hecho.'}if(action==='remove'&&pkg){packageSet.delete(pkg);if(pkg==='ncal'){removedNcal=true;reinstalledNcal=false}return 'Desinstalando '+pkg+'... Hecho.'}return 'apt: usa update, upgrade, install o remove'}if(c==='update-grub'){appliedGrub=grub;return 'Generando archivo de configuración de GRUB...\nEncontrada imagen Linux: /boot/vmlinuz-7.0.0-43-generic\nHecho.'}if(c==='nano'){if(arg!=='/etc/default/grub')return 'nano: en este laboratorio se edita /etc/default/grub';openNano();return 'Editor nano simulado abierto.'}if(c==='systemctl'&&arg==='status display-manager'){mode='pager';return '● gdm.service - GNOME Display Manager\n   Loaded: loaded\n   Active: active (running)\n(q para salir)'}if(c==='top'){mode='pager';return 'top - 14:30\nTareas: 126 total, 1 running, 125 sleeping\nPID USER     %CPU %MEM COMMAND\n  1 root      0.1  0.3 systemd\n256 alumno    1.2  3.4 gnome-shell\n(q para salir)'}if(c==='passwd')return 'Cambio de contraseña simulado; no se solicita ninguna contraseña real.';if(c==='exit')return 'Sesión simulada cerrada. Puedes seguir practicando.';if(c==='cp'){if(a.length!==2)return 'cp: indica origen y destino';let from=path(a[0]),to=path(a[1]);if(files[from]===undefined)return 'cp: archivo no encontrado';files[to]=files[from];fileTimes[to]=++timeCounter;return ''}if(c==='dpkg-reconfigure')return 'Configuración de '+arg+' (simulación).';if(c==='reboot')return 'Reinicio simulado.';if(arg==='--help')return referenceFor(c);return 'bash: '+c+': orden no implementada en este simulador. Consulta la guía.'}
function splitSemi(s){let q='',b='',r=[];for(let ch of s){if(q){b+=ch;if(ch===q)q=''}else if(ch==='"'||ch==="'"){q=ch;b+=ch}else if(ch===';'){r.push(b.trim());b=''}else b+=ch}if(b.trim())r.push(b.trim());return r}
function finishPager(){mode=null;out('(fin de la consulta)','termnote');levels[level].tasks.forEach((t,i)=>{if(t[4]==='pager'&&matchCmd(pagerCommand,t[2]))mark(i,false)});pagerCommand='';render()}
function runOne(s){let p=s.match(/^(.*?)\s*\|\s*grep\s+(.+)$/);let result=p?outputFor(p[1].trim()).split('\n').filter(x=>x.includes(p[2].trim().replace(/^['"]|['"]$/g,''))).join('\n'):outputFor(s);if(mode==='pager')pagerCommand=s;if(result)out(result);return result||''}
function run(s){if(homeMode||$('nanoOverlay'))return;s=s.trim();if(!s){$('cmd').focus();return}if(mode==='pager'&&s==='q'){finishPager();$('cmd').value='';$('cmd').focus();return}if(mode==='pager'){out('Pulsa q para salir de la consulta.','termnote');return}if(ping){out('Detén ping primero con Ctrl+C.','termnote');return}history.push(s);hpos=history.length;out(prompt()+' '+s,'cmdline');let before=cwd,parts=splitSemi(s),results=[];for(let part of parts){let old=cwd,r=runOne(part);results.push(r);if(parts.length>1)observe(part,old,r);if(mode==='pager'||ping||$('nanoOverlay'))break}if(parts.length===results.length)observe(s,before,results.join('\n'));renderPrompt();$('cmd').value='';if(!$('nanoOverlay'))$('cmd').focus();$('termcontent').scrollTop=$('termcontent').scrollHeight}
function stop(){if(homeMode)return;if(ping){ping=false;out('^C\n--- estadísticas de ping ---\n2 paquetes transmitidos, 2 recibidos, 0% pérdida');if(pingTarget==='10.0.2.2'){levels[level].tasks.forEach((t,i)=>{if(t[4]==='ping')mark(i,false)});render()}pingTarget=''}else{mode=null;pagerCommand='';out('^C','termnote')}$('cmd').value='';$('cmd').focus()}
function grubMatches(kind,txt){let menu=/^GRUB_TIMEOUT_STYLE=menu\s*$/m.test(txt);if(kind==='grubMessages')return /^GRUB_CMDLINE_LINUX_DEFAULT=""\s*$/m.test(txt);return menu&&new RegExp('^GRUB_TIMEOUT='+(kind==='grub11'?11:5)+'\\s*$','m').test(txt)}
function openNano() {
  const d=el('div');
  d.id='nanoOverlay';
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.setAttribute('aria-label','Editor nano simulado');
  d.innerHTML=`
    <section>
      <h2>GNU nano · /etc/default/grub</h2>
      <p>Editor simulado. Pulsa Ctrl+O para guardar y salir o Ctrl+X para salir sin guardar.</p>
      <textarea id="nanoText" aria-label="Contenido de /etc/default/grub" spellcheck="false"></textarea>
      <div class="nano-actions">
        <button id="nanoSave">Guardar y salir</button>
        <button id="nanoCancel">Salir sin guardar</button>
      </div>
    </section>`;
  document.body.appendChild(d);
  $('nanoText').value=grub;
  function close() { d.remove(); $('cmd').focus(); }
  function save() {
    grub=$('nanoText').value;
    out('Guardado /etc/default/grub');
    levels[level].tasks.forEach((t,i)=>{
      if((t[4]||'').startsWith('grub')&&grubMatches(t[4],grub))mark(i,false);
    });
    render();
    close();
  }
  $('nanoSave').onclick=save;
  $('nanoCancel').onclick=close;
  d.addEventListener('keydown',e=>{
    if(e.ctrlKey&&e.key.toLowerCase()==='o'){e.preventDefault();save()}
    else if(e.ctrlKey&&e.key.toLowerCase()==='x'){e.preventDefault();close()}
  });
  $('nanoText').focus();
}

function referenceFor(s){let rows=refs.flatMap(g=>g.rows).filter(r=>r[0]===s||r[0].startsWith(s+' '));return rows.length?rows.map(r=>r[0]+' — '+r[1]).join('\n'):'No hay una página de ayuda simulada para esta orden.'}
function el(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}function btn(text,fn,cls=''){let e=el('button',cls,text);e.onclick=fn;return e}
function renderLevels(){
  advanceUnlock();
  const root=$('levels');
  root.replaceChildren();
  let next=levels.findIndex((_,i)=>i<=unlocked&&!levelDone(i));
  if(next<0)next=unlocked;
  levels.forEach((l,i)=>{
    const n=doneCount(i), done=levelDone(i), locked=i>unlocked;
    const b=btn('',()=>selectLevel(i),'level level-card'+(done?' done':'')+(locked?' locked':i===next?' available':''));
    b.disabled=locked;
    b.setAttribute('aria-label','Nivel '+(i+1)+': '+l.title+'. '+(locked?'Bloqueado':done?'Completado':'Disponible')+'. '+n+' de '+l.tasks.length+' misiones');
    const top=el('span','card-top');
    const status=el('span','level-state');
    const ns='http://www.w3.org/2000/svg', icon=document.createElementNS(ns,'svg');
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','2');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');
    const shape=document.createElementNS(ns,'path');shape.setAttribute('d',locked?'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4':done?'m5 12 4 4L19 6':'m9 6 6 6-6 6');icon.append(shape);
    status.append(icon,document.createTextNode(locked?'Bloqueado':done?'Completado':n?'En progreso':'Disponible'));
    top.append(el('span','num','Nivel '+String(i+1).padStart(2,'0')),status);
    const title=el('span','leveltext',l.title);
    const description=el('span','level-description',l.desc);
    const progress=el('span','card-progress');
    progress.append(el('span','level-meta',n+' / '+l.tasks.length+' misiones'),el('span','level-percent',Math.round(100*n/l.tasks.length)+'%'));
    const bar=el('span','track');const fill=el('span','');fill.style.width=(100*n/l.tasks.length)+'%';bar.append(fill);
    b.append(top,title,description,progress,bar);
    if(!locked)b.append(el('span','card-action',done?'Repasar nivel':n?'Continuar nivel':'Empezar nivel'));
    root.append(b);
  });
  const n=levels.reduce((sum,_,i)=>sum+doneCount(i),0);
  $('progressText').textContent=n+' / '+total+' misiones';
  $('progressBar').style.width=(n/total*100)+'%';
  $('continueBtn').textContent=n===total?'Repasar niveles →':(n?'Continuar nivel ':'Empezar nivel ')+(next+1)+' →';
  $('continueBtn').onclick=()=>selectLevel(next);
}
function focusEntry(){if(!matchMedia('(max-width: 850px) and (pointer: coarse)').matches)$('cmd').focus()}
function selectLevel(i){if(i<0||i>=levels.length||i>unlocked)return;const wasFree=freeMode;homeMode=false;freeMode=false;if(i!==level||wasFree){level=i;resetMachine()}task=levels[level].tasks.findIndex((_,t)=>!completed[key(level,t)]);if(task<0)task=0;feedback='';seen=false;hintShown=false;render();window.scrollTo(0,0);focusEntry()}
function selectTask(i){task=i;feedback='';seen=false;hintShown=false;renderTasks();focusEntry()}
function nextTask(){if(task<levels[level].tasks.length-1){selectTask(task+1);return}const pending=levels[level].tasks.findIndex((_,i)=>!completed[key(level,i)]);if(pending>=0){selectTask(pending);return}if(level<levels.length-1)selectLevel(level+1);else showHome()}
function renderTasks() {
  const root=$('tasks'), l=levels[level];
  if(freeMode){
    root.replaceChildren(
      el('h2','section-heading','Práctica libre'),
      el('p','','Experimenta con los comandos. Tu progreso de misiones no cambiará.'),
      btn('Reiniciar máquina libre',()=>{resetMachine();$('cmd').focus()}),
      btn('Volver al inicio',showHome,'link')
    );
    return;
  }
  const heading=el('div','section-heading');
  heading.append(el('h2','',l.title),el('small','','Nivel '+(level+1)+' de '+levels.length));
  root.replaceChildren(heading,el('p','',l.desc),
    el('div','levelcount',doneCount(level)+' de '+l.tasks.length+' misiones completadas'));
  l.tasks.forEach((t,i)=>{
    const k=key(level,i), done=completed[k];
    const m=el('div','mission'+(i===task?' selected':'')+(done?' completed':''));
    const top=el('div','missiontop');
    const check=el('span','check',done?'✓':i+1);
    check.setAttribute('aria-hidden','true');
    const title=btn(t[0],()=>selectTask(i),'link missiontitle');
    title.setAttribute('aria-expanded',String(i===task));
    top.append(check,title);
    if(done)top.append(el('span','status','Hecha'));
    m.append(top);
    if(i===task){
      const body=el('div','missionbody');
      if(!done)body.append(el('p','','Escribe la orden en la terminal y pulsa Intro.'));
      if(hintShown)body.append(el('div','hint',t[1]));
      if(feedback)body.append(el('div','feedback'+(feedback.startsWith('✓')?' good':''),feedback));
      body.append(btn(hintShown?'Ocultar pista':'Pista',()=>{
        hintShown=!hintShown;
        renderTasks();
        root.querySelector('.missionbody button').focus({preventScroll:true});
      },'link'),btn('Ver orden',()=>{
        hintShown=true;
        const extra=(t[4]||'').startsWith('grub')?' · edita los valores y guarda.':
          t[4]==='ping'?' · después Ctrl+C.':t[4]==='pager'?' · después pulsa q.':'';
        feedback='Orden de referencia: '+t[2]+extra;
        $('cmd').value=t[2];
        renderTasks();
        $('cmd').focus();
      },'link'));
      if(done)body.append(btn('Repetir',()=>{
        delete completed[key()];
        delete answerFeedback[k];
        delete drafts[k];
        saveProgress();
        seen=false;
        feedback='';
        hintShown=false;
        render();
        $('cmd').focus();
      },'link'));
      m.append(body);
    }
    root.append(m);
  });
  if(levelDone(level)){
    const complete=el('div','level-complete');
    const last=level===levels.length-1;
    complete.append(el('strong','','✓ Nivel completado'),
      el('p','',last?'Has completado el último nivel. Vuelve al inicio para repasar.':'Has desbloqueado el siguiente nivel.'));
    const next=btn(last?'Volver al inicio':'Siguiente nivel →',()=>last?showHome():selectLevel(level+1));
    next.id='nextLevelBtn';
    complete.append(next);
    root.append(complete);
  }
  const nav=el('div','navbuttons');
  const back=btn('← Tarea anterior',()=>task>0&&selectTask(task-1));
  back.disabled=task===0;
  const next=btn('Siguiente tarea →',nextTask);
  next.disabled=task===l.tasks.length-1&&levelDone(level);
  nav.append(back,next);
  root.append(nav,btn('Reiniciar este nivel',resetLevel,'link reset-level'));
}
function render(){updateScreen();renderLevels();renderTasks();updateStats();}
$('clearBtn').onclick=()=>{run('clear');$('cmd').focus()};$('runBtn').onclick=()=>run($('cmd').value);$('stopBtn').onclick=stop;$('termcontent').addEventListener('click',e=>{if(!window.getSelection()?.toString())$('cmd').focus()});$('resetAll').onclick=()=>{if(confirm('¿Borrar todo el progreso de las misiones?')){completed={};answerFeedback={};drafts={};try{localStorage.removeItem('som-linuxlab-v1')}catch(e){}unlocked=0;try{localStorage.removeItem(unlockKey)}catch(e){}freeMode=false;homeMode=true;level=0;task=0;feedback='';seen=false;hintShown=false;resetMachine();render();$('homeTitle').focus()}};
$('cmd').addEventListener('keydown',e=>{if(e.ctrlKey&&e.key.toLowerCase()==='c'){e.preventDefault();stop();return}if(e.ctrlKey&&e.key.toLowerCase()==='l'){e.preventDefault();$('output').textContent='';return}if(mode==='pager'&&e.key==='q'&&!$('cmd').value){e.preventDefault();finishPager();return}if(mode==='pager'&&e.key===' '&&!$('cmd').value){e.preventDefault();out('(fin de página; q para salir)','termnote');return}if(e.key==='Enter'){e.preventDefault();run($('cmd').value);return}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();hpos=Math.max(0,Math.min(history.length,hpos+(e.key==='ArrowUp'?-1:1)));$('cmd').value=history[hpos]||'';return}if(e.key==='Escape'){e.preventDefault();$('runBtn').focus();return}if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();let val=$('cmd').value,words=val.split(/\s/),prefix=words.pop()||'',base=words.join(' '),p=prefix.lastIndexOf('/'),dir=p>=0?path(prefix.slice(0,p+1)):cwd,stem=prefix.slice(p+1);let options=base?Array.from(new Set([...(dirs[dir]||[]),...Object.keys(files).filter(x=>x.startsWith(dir+'/')&&!x.slice(dir.length+1).includes('/')).map(x=>x.split('/').pop())])).filter(x=>x.startsWith(stem)).map(x=>(p>=0?prefix.slice(0,p+1):'')+x):[...new Set(refs.flatMap(g=>g.rows).map(r=>r[0].split(' ')[0]).filter(x=>x.startsWith(prefix)))];if(options.length===1)$('cmd').value=(base?base+' ':'')+options[0]+(base?'':' ');else if(options.length)out(options.join('  '),'termnote');}});
function updateStats(){const counts=levels.map((l,i)=>l.tasks.filter((_,t)=>completed[key(i,t)]).length);const n=counts.reduce((a,b)=>a+b,0),done=counts.filter((c,i)=>c===levels[i].tasks.length).length,percent=Math.round(n/total*100);$('statDone').textContent=n+' / '+total;$('statLevels').textContent=done+' / '+levels.length;$('statLeft').textContent=total-n;$('statPercent').textContent=percent+'%';$('progressTrack').setAttribute('aria-valuenow',String(n));$('freeBtn').setAttribute('aria-pressed',String(freeMode));$('freeBtn').textContent=freeMode?'Volver al inicio':'Práctica libre';}
function resetLevel(){if(!confirm('¿Reiniciar solo el nivel actual?'))return;for(let i=0;i<levels[level].tasks.length;i++)delete completed[key(level,i)];saveProgress();task=0;feedback='';seen=false;hintShown=false;resetMachine();render();$('cmd').focus()}
$('homeBtn').onclick=showHome;
$('freeBtn').onclick=()=>{if(freeMode){showHome();return}homeMode=false;freeMode=true;feedback='';hintShown=false;resetMachine();render();focusEntry()};

resetMachine();render();