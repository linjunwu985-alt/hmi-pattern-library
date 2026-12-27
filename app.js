'use strict'
const $=s=>document.querySelector(s), app=$('#app'), sheet=$('#sheet')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const nav={home:'概览',lab:'充电案例',patterns:'模式库',agent:'AI Agent',system:'设计系统',projects:'GitHub 项目',sources:'全球资料',guide:'使用指南'}
const title=(en,t,d)=>`<section class="heading"><div class="eyebrow">${en}</div><h1>${t}</h1><p>${d}</p></section>`
const search=placeholder=>`<label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg><input type="search" aria-label="${placeholder}" placeholder="${placeholder}" id="query"><kbd>/</kbd></label>`
const panel=(t,body,style='')=>`<article class="panel ${style}"><h3>${t}</h3>${body}</article>`
const disclosure=(t,b)=>`<details><summary>${t}</summary>${b}</details>`
const link=(url,name)=>`<a class="link" rel="noreferrer" target="_blank" href="${esc(url)}">${esc(name)} ↗</a>`
const id=p=>p.Pattern_ID
const names='唤醒 聆听 识别 规划 澄清 确认 执行 进度 成功 失败 重试 取消 历史记录 授权 隐私 多智能体协作 跨屏接续'.split(' ')
const name=p=>p.agent_state?names[+id(p).slice(-3)-1]:p.name
const label={meaning:'含义',behavior:'呈现方式',entry:'进入',exit:'退出',rule:'规则',name:'名称',axis:'状态轴',detect:'判断条件',recovery:'恢复',degraded:'降级',owner:'职责',retry_budget:'重试条件',verification:'验证方法',screens:'使用屏幕',preemption:'抢占',sound:'声音',haptic:'触觉',confirmation:'确认',auto_dismiss:'消失规则',notification_center:'通知中心',example:'示例',source_of_truth:'事实来源',handoff_conflict:'冲突处理',subject:'信息',question:'检查项',required_evidence:'证据',category:'分类',user_goal:'用户目标',vehicle_goal:'车辆目标',business_goal:'业务假设',trigger_conditions:'触发条件',usage_frequency:'使用频率',estimate:'估计',basis:'依据',validation:'验证',entry_points:'进入方式',exit_points:'退出方式',core_information:'核心信息',primary_actions:'主操作',secondary_actions:'次操作',visual_hierarchy:'视觉层级',information_priority:'信息顺序',interaction_hierarchy:'操作层级',risk_level:'风险预估',risk_reason:'分级理由',classification_status:'适用边界',driving_attention:'驾驶注意力',glance_time_risk:'视线离路',interaction_depth:'交互深度',operation_frequency:'操作频率',information_density:'信息密度',mistouch_risk:'误触',cognitive_load:'认知负荷',error_consequence:'错误后果',recoverability:'可恢复性',urgency:'紧急性',voice_suitability:'语音适配',measurement_plan:'测量计划',driving_allowed_rule:'驾驶策略',voice:'语音',motion:'动效',feedback:'反馈',user_control:'用户控制权',failure_recovery:'失败恢复',critical_interrupt:'安全抢占',timeout:'超时',allowed_next_state_names:'下一阶段',evidence_class:'证据类别',entry_condition:'进入条件',exit_condition:'退出条件',applicability:'适用性',detection:'判断条件',user_message:'提示要求',exit_criterion:'恢复条件',automatic_retry:'自动重试',input_contract:'输入',generic_steps:'流程',branches:'分支',exit_contract:'结束条件',worked_example:'实际示例',arbitration:'仲裁',primary_screen:'主要屏幕',authority:'信息来源',secondary_role:'其他屏幕',conflict_rule:'冲突处理',screen_scope_note:'适用范围',routine:'常规',failure_default:'异常初判',safety_escalation:'升级',source:'来源',status:'状态',proposed_main_flow_nodes:'节点数',estimated_touch_actions:'操作预算',low_speed_threshold_kmh:'低速阈值',high_speed_threshold_kmh:'高速阈值',threshold_basis:'数值依据',policy_type:'策略',decision_status:'结论状态'}
const val=v=>v==null?'项目待定':Array.isArray(v)?'<ul>'+v.map(x=>'<li>'+val(x)+'</li>').join('')+'</ul>':typeof v==='object'?kv(v):esc(v)
const kv=(o,keys=Object.keys(o))=>'<dl>'+keys.map(k=>`<dt>${esc(label[k]||k)}</dt><dd>${val(o[k])}</dd>`).join('')+'</dl>'
const grid=html=>'<div class="grid">'+html+'</div>'
const tabs=(ns,active=0)=>'<div class="tabs">'+ns.map((v,i)=>`<button data-tab="${i}" class="${i===active?'on':''}">${v}</button>`).join('')+'</div><div id="pane"></div>'
let P,D,M,refs,active,renderTab,timer,cache={}
const get=k=>{try{return JSON.parse(localStorage.getItem('atlas1-'+k))}catch{return null}}
const put=(k,x)=>{try{localStorage.setItem('atlas1-'+k,JSON.stringify(x));return true}catch{say('无法写入浏览器，请导出记录');return false}}
let fav=get('favorites')||[],reviews=get('review')||{}
function say(s){$('#msg').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#msg').textContent='',2800)}
function download(n,x){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:'application/json'}));a.download=n+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const chips=ids=>'<div class="chips">'+[...new Set(ids)].filter(i=>M[i]).map(i=>`<a class="chip" href="#${i}">${esc(name(M[i]))} ›</a>`).join('')+'</div>'
const art=['<div class="art energy"><span class="ring"><b>68%</b></span></div>',`<div class="art map"><svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice"><defs><pattern id="roads" width="78" height="62" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)"><rect width="78" height="62" fill="#e8edf2"/><path d="M0 0H78V62H0ZM31 0V62M31 28H78" stroke="white" stroke-width="5" fill="none"/></pattern></defs><rect width="360" height="170" fill="url(#roads)"/><path d="M-20 115Q90 60 153 130T400 88" fill="none" stroke="#97cdea" stroke-width="36"/><path d="M84 192L169 110L148 62L243 24" fill="none" stroke="#fff" stroke-width="15"/><path d="M84 192L169 110L148 62L243 24" fill="none" stroke="#0975fb" stroke-width="9"/><circle cx="169" cy="110" r="24" fill="#066cf4" stroke="#fff" stroke-width="4"/><path d="M163 96l20 21-14-4-8 10Z" fill="white"/><circle cx="243" cy="24" r="9" fill="#ff544e" stroke="#fff" stroke-width="4"/></svg></div>`,`<div class="art voice"><svg viewBox="0 0 360 170">${Array.from({length:54},(_,i)=>`<path d="M0 85 Q60 ${42+i*1.7} 120 90 T210 ${33+i*1.95} T360 85" fill="none" stroke="hsl(${180+i*2.7},100%,75%)" opacity=".64" stroke-width="1.3"/>`).join('')}</svg></div>`]
function home(){
 app.innerHTML=`<div class="hero"><div class="mast"><h1>座舱交互模式库</h1><p>查设计流程、异常恢复和人因检查项</p>${search('搜 97 个模式，如蓝牙断开')}</div></div>
 <a class="cover" href="#lab"><div><small>充电体验　/　案例 01</small><h2>插枪了，<br>就充上了吗？</h2><p>从一条迟到的回执，看懂车机该说什么。</p><span>查看充电案例　→</span></div></a>
 <div class="row"><h2>常见设计问题</h2><a href="#patterns">查看全部模式 ›</a></div>${grid([['HMI-028','能源与补能','插了枪，为什么还没充电？','在状态未确认时保留查询入口。'],['HMI-003','导航与出行','隧道里，定位丢了。','看哪些指引需要暂停，定位恢复后怎样接回原路线。'],['AGT-005','AI Agent','“调高一点”，调哪里？','从一句含糊的指令出发，设计最少的追问和明确的退出方式。']].map(([i,c,t,d],j)=>`<a class="tile" aria-label="${t}" href="#${i}">${art[j]}<article><small>${c}　 /　${i}</small><h3>${t}</h3><p>${d}</p></article></a>`).join(''))}
 <div class="row"><h2>按设计任务查找</h2></div><div class="two">${Object.entries(nav).slice(1).map(([k,n],j)=>`<a href="#${k}" class="resource"><h3>${n}　›</h3><p>${['用 6 组回执检查车机反馈。','按屏幕、风险和分类检索，导出设计卡。','串联 17 个阶段，处理确认、撤权和部分完成。','查看 50 个组件候选、16 个流程模板和多屏分工。','查看 30 个开源项目的适用范围。','回查 33 份平台指南、标准入口及车型资料。','将模式用于作品集、面试、课程和设计评审。'][j]}</p></a>`).join('')}</div><p class="pad meta">独立概念研究。仪表画面与数值为示意，具体设计尚待车型、人因与安全验证。</p>`
 $('.hero').insertAdjacentHTML('afterend','<div id="hits"></div>')
 $('#query').oninput=e=>{
 const q=norm(e.target.value)
 const hits=P.map(p=>[p,score(p,q)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])
 cache.patterns={q}
 $('#hits').innerHTML=q?(hits.length?'<div class="list">'+hits.slice(0,4).map(([p])=>`<a href="#${id(p)}"><small>${id(p)}</small><b>${name(p)}</b><i>›</i></a>`).join('')+'</div><a class="link pad" href="#patterns">全部 '+hits.length+' 个结果 ›</a>':empty):''
 }
 $('#query').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')location.hash='patterns'}
}
const alias={'HMI-028':'充电失败 已插枪未充电 插枪没充上 插了枪 为什么还没充电 充电桩','HMI-003':'导航定位失败 定位丢失 隧道 GPS','HMI-064':'蓝牙断开 蓝牙断连 蓝牙断了','HMI-031':'ADAS退出 辅助驾驶退出','HMI-037':'接管 接管提醒','HMI-058':'账户过期 账号过期','HMI-068':'网络不可用 无网','AGT-003':'语音无法识别 语音识别失败','AGT-005':'说不清 语音澄清'}
const norm=s=>s.toLowerCase().replace(/[，。？、！]/g,' ').trim()
function score(p,q){
 if(!q)return 1
 const head=norm([id(p),name(p),p.name,p.english_name,alias[id(p)]||''].join(' '))
 if(id(p).toLowerCase()===q||norm(name(p))===q)return 100
 if(head.includes(q))return 80
 const text=norm([head,p.system,p.category_l1,p.user_goal,p.typical_scenario,p.specific_failure,p.specific_recovery,p.degraded_behavior,p.standard_task_flow,...p.component_ids.map(c=>D.components[c])].join(' '))
 return q.split(/\s+/).every(t=>text.includes(t))?40:q.split(/\s+/).every(t=>p._search.includes(t))?10:0
}
const options=(k,t,vs)=>`<select id="${k}" aria-label="${t}"><option value="">${t}</option>${[...new Set(vs)].map(x=>`<option>${esc(x)}</option>`).join('')}</select>`
const empty='<div class="panel"><h3>没有匹配结果</h3><button class="link" data-act="reset">清空搜索和筛选</button></div>'
function browse(k){
 const list=P.filter(p=>k==='agent'?p.agent_state:k==='saved'?fav.includes(id(p)):true), state=cache[k]||{}
 app.innerHTML=title(k==='agent'?'AI AGENT':k==='saved'?'BOOKMARKS':'PATTERNS',nav[k],k==='agent'?'17 个阶段覆盖聆听、规划、执行与接续。进入任一阶段，查看界面、语音、动效、控制权和恢复方式。':k==='saved'?'收藏只存于当前浏览器。打开模式后点击收藏，即可在这里继续。':'按关键词或设计条件筛选。L0 至 L3 表示本库预估的设计风险，与驾驶自动化等级无关。')+`<div class="tools">${search('输入名称、任务、异常或 ID')}${options('cat','全部分类',list.map(p=>p.category_l1))}${options('risk','全部风险',['L0','L1','L2','L3'])}${options('screen','全部屏幕',list.flatMap(p=>p.screens))}<button class="pill" data-act="reset">重置</button></div><div id="results"></div>`
 function update(){
 const q=norm($('#query').value),cat=$('#cat').value,risk=$('#risk').value,screen=$('#screen').value
 cache[k]={q:$('#query').value,cat,risk,screen}
 let a=list.filter(p=>(!cat||cat===p.category_l1)&&(!risk||risk===p.human_factors.risk_level)&&(!screen||p.screens.includes(screen))).map(p=>[p,score(p,q)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 $('#results').innerHTML=`<p class="sub" aria-live="polite">${a.length} 个模式</p>`+(a.length?grid(a.map(([p])=>`<a class="entry" aria-label="${id(p)} ${esc(name(p))}" href="#${id(p)}"><div class="meta"><span>${id(p)}　·　${p.category_l1}</span><span>${p.human_factors.risk_level}</span></div><h3>${esc(name(p))}</h3><p>${esc(p.user_goal)}</p><span class="link">查看设计卡 ›</span></a>`).join('')):k==='saved'&&!list.length?'<a class="link" href="#patterns">去模式库添加收藏 ›</a>':empty)
 }
 for(let s of ['query','cat','risk','screen']){let el=$('#'+s);el.value=state[s==='query'?'q':s]||'';el.oninput=update}
 update()
 if(state.q){$('#query').focus();$('#query').setSelectionRange(state.q.length,state.q.length)}
}
const rows=(arr,key)=>arr.map(x=>disclosure(esc(x[key]),kv(x))).join('')
function sys(){
 const cats=['状态','错误','通知','多屏','多模态','人因','组件','流程','检查清单']
 app.innerHTML=title('DESIGN SYSTEM','设计系统','从共享规则反查设计模式。组件处于候选阶段，所有驾驶条件与时限都需要项目验证。')+tabs(cats)
 renderTab=i=>{
 let html=''
 if(i<4){
 let [k,n,intro]=[['states','name','交互、任务、可用性、连接与严重程度可同时存在。'],['errors','name','九种基础异常，另加结果未知、请求冲突和取消竞态。'],['notices','Priority_ID','P0 为安全关键事件，P4 为后台信息。按事件后果分配优先级。'],['screens','subject','O 主呈现 · S 摘要 · P 提案 · H 接续 · — 不承担。按信息类型展开查看七块屏幕的分工。']][i]
 html='<p class="pad">'+intro+'</p>'+D[k].map(x=>disclosure(x[n]+(i===2?'　'+x.name:''),kv(x))).join('')
 }else if(i<6)html=P.map(p=>disclosure(id(p)+'　'+name(p),kv(i===4?p.multimodal:p.human_factors)+chips([id(p)]))).join('')
 else if(i===6)html=Object.entries(D.components).map(([c,n])=>disclosure(c+'　'+n,'<p class="sub">关联模式</p>'+chips(P.filter(p=>p.component_ids.includes(c)).map(id)))).join('')
 else if(i===7)html=D.flows.map(f=>disclosure(f.Flow_ID+'　'+f.name,kv(f,['input_contract','generic_steps','branches','exit_contract','worked_example'])+chips(f.pattern_ids))).join('')
 else html=rows(D.checks,'category')
 $('#pane').innerHTML=html
 };renderTab(0)
}
function project(x){return `<article class="resource"><small>${x.rank?'#'+x.rank+'　★ '+x.stars.toLocaleString('en-US'):'专题补充'}${x.deep?'　·　重点阅读':''}</small><h3>${esc(x.name)}</h3><p>${esc(x.note)}</p>${chips(x.patterns)}${link(x.url,'访问项目')}</article>`}
function record(x){return `<article class="resource"><small>${esc(x.kind)}　·　${x.date}</small><h3>${esc(x.title)}</h3><p>${esc(x.obs)}</p><h4>${x.archive?'适用边界':'设计启发'}</h4><p>${esc(x.tip)}</p>${x.case?disclosure('车型观察与限制','<p>'+esc(x.case.observation)+'</p><p>'+esc(x.case.scope)+'</p><p>'+esc(x.case.not_proven)+'</p>'):''}${x.common?disclosure('适用模式 · '+x.patterns.length,chips(x.patterns)):chips(x.patterns)}${link(x.url,'查看原文')}</article>`}
function references(k){
 const repo=k==='projects',list=repo?D.projects:refs
 app.innerHTML=title(repo?'OPEN SOURCE':'GLOBAL REFERENCES',nav[k],repo?'2026 年 12 月 13 日检索 Android Auto 主题，排除归档与分叉仓库。按 Star 降序取 '+D.total+' 项中的前 20 项，另补充 10 个跨领域项目。关注度仅用于排序。':'10 份本次补充资料与 23 份原库来源。原库资料已到复核期，引用前请核对最新版、车型和适用地区。')+(repo?'<p class="pad">'+link(D.query,'查看 GitHub 动态原榜')+'　<small>topic:android-auto archived:false fork:false</small></p>':'')+`<div class="tools">${search(repo?'搜索项目、技术或模式':'搜索地区、品牌或模式')}${options('scope','全部范围',list.map(x=>repo?x.rank?'榜单前 20':'专题补充':x.kind))}<button class="pill" data-act="reset">重置</button></div><div id="results"></div>`
 function refresh(){
 const q=norm($('#query').value),s=$('#scope').value
 const a=list.filter(x=>(!s||s===(repo?x.rank?'榜单前 20':'专题补充':x.kind))&&norm(JSON.stringify(x)+x.patterns.map(i=>name(M[i])).join(' ')).includes(q))
 $('#results').innerHTML='<p class="sub">'+a.length+' 项</p>'+(a.length?grid(a.map(repo?project:record).join('')):empty)
 }
 $('#query').oninput=$('#scope').oninput=refresh;refresh()
}
const steps=a=>'<ol class="steps">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'
function review(p){
 const r=reviews[id(p)]||{}
 return panel('设计评审 · 15 项',`<p>评审仅保存在本浏览器。“通过”需填写证据，“不适用”需说明理由。</p><div class="tools pad"><button class="pill primary" data-act="save">保存评审</button><button class="pill" data-act="export">导出全部评审</button><button class="pill" data-act="import">导入评审</button><input type="file" accept=".json" id="file" hidden></div>`+p.checklist.map(c=>{
 let d=r[c.Check_ID]||{}
 return `<div class="check" data-id="${c.Check_ID}"><div class="row"><b>${esc(c.question)}</b><select aria-label="${c.Check_ID} 结果">${['未验证','通过','未通过','不适用'].map(s=>`<option ${s===d.status?'selected':''}>${s}</option>`).join('')}</select></div><small>${esc(c.evidence_required)}</small><input aria-label="${c.Check_ID} 证据" value="${esc(d.note)}" placeholder="证据或不适用理由"></div>`
 }).join('')+'<button class="pill primary pad" data-act="save">保存评审</button>')
}
function detail(p){
 active=p
 const aid=id(p),ag=p.agent_state,related=refs.filter(x=>x.patterns.includes(aid)),projects=D.projects.filter(x=>x.patterns.includes(aid))
 app.innerHTML=`<a class="back link" href="#${ag?'agent':'patterns'}">‹ ${ag?'AI Agent':'模式库'}</a>
 <div class="row"><div><div class="eyebrow">${aid}　 /　${p.category_l1}　 /　${p.human_factors.risk_level} · 概念推演</div><h1>${esc(name(p))}</h1><p>${esc(p.english_name)}</p></div><div class="chips"><button data-act="fav" class="pill">${fav.includes(aid)?'取消收藏':'收藏'}</button><button data-act="json" class="pill primary">导出 JSON</button></div></div>`+tabs(['任务设计','状态与异常','驾驶与人因','多屏与模态','组件与关系','来源与项目','评审清单'])
 renderTab=i=>{
 let h=''
 if(i===0)h=(aid==='HMI-028'?'<p class="pad"><a href="#lab" class="link">试一试 6 种充电状态和 3 种评审分支 →</a></p>':'')+panel(p.user_goal,'<p>'+esc(p.typical_scenario)+'</p>'+steps(p.standard_task_flow))+
 (ag?panel('Agent 阶段规格',kv(ag)+chips(D.edges.filter(e=>e.from_id===aid&&e.relation==='may_transition_to').map(e=>e.to_id))):'')+
 '<div class="two">'+panel('可能的失败',esc(p.specific_failure),'fail')+panel('如何恢复',esc(p.specific_recovery),'recover')+'</div>'+
 panel('降级时保留的能力',esc(p.degraded_behavior))+panel('信息与操作',kv(p,['core_information','primary_actions','secondary_actions','trigger_conditions','entry_points','exit_points','screens','vehicle_goal','business_goal','usage_frequency']))+disclosure('完整任务路径',kv(p.paths))
 if(i===1)h=panel('五条任务路径',kv(p.paths))+(p.domain_state_machine?panel('业务状态转换',p.domain_state_machine.transitions.map(t=>`<p><b>${t.from} → ${t.to}</b>　${esc(t.guard_event)}</p>`).join('')):'')+'<h3 class="pad">12 个通用状态</h3>'+rows(p.states,'state')+'<h3 class="pad">9 类异常</h3>'+rows(p.exceptions,'exception')
 if(i===2)h=panel(p.human_factors.risk_level+' · '+p.human_factors.risk_reason,'<p>本库风险标签与 ASIL、驾驶自动化分级分别使用。</p>'+kv(p.driving_context))+panel('人因分析',kv(p.human_factors))+panel('信息层级',kv(p,['information_priority','visual_hierarchy','interaction_hierarchy']))
 if(i===3)h=panel('信息归属',kv(p.information_ownership))+panel('五种交互通道',kv(p.multimodal))+panel('通知策略',kv(p.notification_profile))+'<a class="link" href="#system">查看共享规则 ›</a>'
 if(i===4)h=panel('相关模式',chips(p.related_pattern_ids))+panel('组件候选',p.component_ids.map(c=>disclosure(c+'　'+D.components[c],'<p class="sub">同样使用此组件的模式</p>'+chips(P.filter(x=>x.component_ids.includes(c)).map(id)))).join(''))+panel('流程模板',D.flows.filter(f=>p.flow_template_ids.includes(f.Flow_ID)).map(f=>'<h4>'+f.name+'</h4>'+kv(f,['input_contract','generic_steps','exit_contract','worked_example'])).join(''))+panel('状态、错误与屏幕',kv({状态:p.states.map(x=>x.state).join(' · '),错误:p.exceptions.map(x=>x.exception).join(' · '),屏幕:p.screens}))
 if(i===5)h=panel('证据边界',`<p>下方资料只支持卡片所列观察。任务流程、风险判断和组件均为概念提案。9 月归档的资料已到复核期。</p><h4>待验证的推断</h4><p>${esc(p.provenance.personal_inference.candidate_hypothesis)}</p><p>${esc(p.provenance.personal_inference.test)}</p>`)+`<h3 class="pad">关联资料 · ${related.length}</h3>`+(related.length?grid(related.map(record).join('')):'<p>暂无直接匹配的公开资料。</p>')+`<h3 class="pad">关联项目 · ${projects.length}</h3>`+(projects.length?grid(projects.map(project).join('')):'<p>暂无直接关联项目。</p>')
 if(i===6)h=review(p)
 $('#pane').innerHTML=h
 };renderTab(0)
}
function guide(){
 app.innerHTML=title('FIELD GUIDE','使用指南','每次选一个真实任务，写清适用对象、驾驶条件和错误后果。把验证过的观察与待验证的想法分开。')+panel('用补能失败做一次完整练习',steps(['选中充电与计划','区分预约和鉴权失败','核对充电回执','说明保留的能力','记录证据'])+chips(['HMI-028','HMI-029','HMI-070','AGT-011']))+[
 ['作品集','展示同一辆车插枪后的三种状态，分别画出预约等待、充电进行中、鉴权失败。标注手册与车型版本，说明概念设计的个人贡献。只报告实际做过的测试。'],
 ['面试','先讲驾驶任务和用户目标，再解释一次错误会造成什么后果。用接管提醒说明已读、实际驾驶操作和控制器确认的差别。没有参与过量产时，直接说明研究与原型的范围。'],
 ['课程与咨询','把蓝牙断开作为课堂故障。两组分别模拟主动断开与意外掉线，提交可恢复路径、屏幕分工和验收证据。咨询报告保留具体设备与版本。'],
 ['竞品分析','按同一任务、车型、地区和软件版本比较。逐项记录触发条件、用户动作、系统反馈、恢复出口以及缺少的证据。手册没有写到的行为标为未知。'],
 ['组件与 Agent','在设计卡的组件与关系中反查受影响任务。导出的 JSON 可用于设计检索，保留来源与假设标签。执行结果未知时先核验原事务，不重复提交。'],
 ['证据分类','G 为通用原则和有范围的平台规范，O 为公开资料中的有限观察，C 为概念设计，I 为待确认推断。模式的 L0 至 L3 表示设计风险预估，通知 P0 至 P4 表示事件的优先级。'],
 ['维护与备份','稳定编号用于跨版本追踪。更新资料时补充日期、原文、车型和适用边界，复查引用关系。评审和收藏只在本浏览器保存，清理浏览器前请导出评审。导入时相同模式的记录会被覆盖。']
 ].map(([t,d])=>panel(t,'<p>'+d+'</p>')).join('')+'<div class="chips"><a class="chip" href="data/patterns.json" download>下载 97 条模式</a><a class="chip" href="data/library.json" download>下载资料和关系表</a></div>'
}
function route(){
 let k=location.hash.slice(1)||'home'
 if(!Object.hasOwn(M,k)&&!Object.hasOwn(nav,k)&&k!=='saved')k='home'
 const key=M[k]?M[k].agent_state?'agent':'patterns':k
 document.title=(M[k]?name(M[k]):nav[k]||'我的收藏')+' · HMI Atlas'
 $('nav').innerHTML=Object.entries(nav).map(([v,t])=>`<a class="${key===v?'on':''}" href="#${v}">${t}</a>`).join('')
 active=null;renderTab=null
 if(M[k])detail(M[k]);else if(k==='home')home();else if(k==='lab')lab();else if(['patterns','agent','saved'].includes(k))browse(k);else if(k==='system')sys();else if(k==='guide')guide();else references(k)
 window.scrollTo(0,0)
}
function save(){
 const obj={}
 for(const el of document.querySelectorAll('.check')){
 const status=el.querySelector('select').value,note=el.querySelector('input').value.trim()
 if(['通过','不适用'].includes(status)&&!note){say('请填写证据或不适用理由');el.querySelector('input').focus();return false}
 obj[el.dataset.id]={status,note}
 }
 reviews[id(active)]=obj
 if(put('review',reviews))say('评审已保存')
 return true
}
app.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.tab){document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));renderTab(+b.dataset.tab);return}
 switch(b.dataset.act){
 case 'reset':cache[location.hash.slice(1)]=null;route();break
 case 'fav':{let a=id(active);fav=fav.includes(a)?fav.filter(x=>x!==a):[...fav,a];put('favorites',fav);b.textContent=fav.includes(a)?'取消收藏':'收藏';break}
 case 'save':save();break
 case 'export':if(save())download('HMI-Atlas-reviews',{version:1,reviews});break
 case 'import':$('#file').click();break
 case 'json':download(id(active),{...active,resources:refs.filter(x=>x.patterns.includes(id(active))),projects:D.projects.filter(x=>x.patterns.includes(id(active)))});break
 }
}
app.onchange=async e=>{
 if(e.target.id!=='file'||!e.target.files[0])return
 try{
 const x=JSON.parse(await e.target.files[0].text())
 if(x.version!==1||!x.reviews||typeof x.reviews!=='object'||Array.isArray(x.reviews))throw Error()
 for(const [k,v] of Object.entries(x.reviews)){
 if(!M[k]||Object.keys(v).length!==M[k].checklist.length)throw Error()
 for(const c of M[k].checklist){
 const r=v[c.Check_ID];if(!r||!['通过','未通过','未验证','不适用'].includes(r.status)||typeof r.note!=='string'||(['通过','不适用'].includes(r.status)&&!r.note.trim()))throw Error()
 }}
 if(!confirm('导入后将覆盖相同模式的评审记录，继续导入？'))return
 reviews={...reviews,...x.reviews};if(put('review',reviews))say('已导入评审');renderTab(6)
 }catch{say('评审文件的版本或内容不匹配')}
}
document.onkeydown=e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&$('#query')){e.preventDefault();$('#query').focus()}}
async function start(){
 ;[P,D]=await Promise.all(['patterns','library'].map(n=>fetch('data/'+n+'.json').then(r=>r.json())))
 M=Object.assign(Object.create(null),Object.fromEntries(P.map(p=>[id(p),p])))
 for(const p of P)Object.defineProperty(p,'_search',{value:norm(JSON.stringify(p))})
 const rules={'G-01':[1,2],'G-02':[7,8],'G-03':[9],'G-04':[4,21],'G-05':[5,6],'G-06':[22]}
 refs=D.globalSources.concat(D.sources.map(s=>{
 const num=+s.Source_ID.slice(-2)
 const ps=P.filter(p=>p.provenance.public_case_ids.includes(s.Source_ID.replace('SRC','CASE'))||p.provenance.general_principle_ids.some(g=>rules[g]?.includes(num))).map(id)
 return {archive:true,case:D.cases.find(c=>c.source_id===s.Source_ID),title:s.title,kind:s.class,date:s.accessed_at,url:s.url,obs:s.supported_claim,tip:s.scope+'。'+s.limitations,patterns:ps,common:ps.length>20}
 }))
 window.onhashchange=route;route()
}
start().catch(err=>{console.error(err);app.innerHTML='<section class="panel"><h2>资料加载失败</h2><p>请检查网络，或在 GitHub Pages 上重新打开。</p><a href="https://linjunwu985-alt.github.io/hmi-pattern-library/">打开公开站点 ›</a></section>'})

