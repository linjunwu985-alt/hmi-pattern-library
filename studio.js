const sessionCases=[
 ['已插枪','连接信号已到，尚无充电回执。','当前会话 B','保留状态查询，等车辆确认。','插枪信号不能说明是否已预约。'],
 ['预约中','22:00 开始，当前未充电。','B · 计划生效','可查看或修改预约，原计划继续有效。','只有明确的生效计划才能给出时间。'],
 ['授权失败','本次充电未获授权。','B · 鉴权拒绝','查看原因。用户选择重新授权后再核对会话。','不自动重试扣费，也不把拒绝归因于硬件。'],
 ['有功率','车辆已确认充电，当前功率 42 kW。','B · 充电回执','查看进度与目标电量。','当前会话回执有效，功率仅作辅助信息。'],
 ['旧回执','上一次充电的消息迟到了。','当前 B · 收到 A','忽略旧消息，查询 B 的最新进度。','跨会话消息不能覆盖当前状态。'],
 ['消息冲突','同一时刻收到失败与充电两条回执。','B · 同序号冲突','保留最后确认时间，重新核对车辆状态。','不能按最后到达的消息决定显示结果。']
]
const signals=[{}, {plan:true},{denied:true},{active:true},{active:true,old:true},{active:true,denied:true}]
function classify(s){
 if(s.old||[s.plan,s.active,s.denied].filter(Boolean).length!==1)return '状态待确认'
 return s.plan?'等待预约':s.denied?'认证未通过':'正在充电'
}
const branches=[
 ['正常执行','读取脱敏样本 B','本地作者保存草稿 v1','复核员核对有效计划','规则检查通过，等待人审','人审同意，生成一份评审记录'],
 ['模型超时','读取脱敏样本 B','本地作者保存草稿 v1','复核请求超时，冻结提交','用相同任务号读取 v1，只重试复核','核对格式与依据，等待人审','人审同意，生成一份评审记录'],
 ['人工退回','读取脱敏样本 B','本地作者保存草稿 v1','人审发现缺少计划时间','保留 v1，仅修订对应字段到 v2','复核 v2，保留两版差异','人审同意，生成一份评审记录']
]
function lab(){
 app.innerHTML=title('HMI-028　 /　充电案例','已连接，能离开了吗？','同样是 68% 的电量，车主下一步要做的事可能完全不同。选一条消息，看车机如何回应。')+
 `<section class="bench"><div class="controls">${sessionCases.map((r,i)=>`<button data-case="${i}">${r[0]}</button>`).join('')}</div>
 <div id="scene" aria-live="polite"></div></section>
 <div class="explain"><article><h2>一条消息，三道检查</h2><p>先确认消息属于哪次充电，再看它是否过期，最后检查状态有没有冲突。任何一步无法确认，保留查询入口。</p>
 <p><b>公开观察</b>　Model Y 欧洲英文手册分别说明了已连接、准备中、充电中和完成。仅凭连接无法确认已开始充电。</p>
 ${link('https://www.tesla.com/ownersmanual/modely/en_eu/GUID-BEE08D47-0CE0-4BDD-83F2-9854FB3D578F.html','查看 Charging Instructions')}
 <p><b>概念推演</b>　会话编号、授权失败、冲突裁决和示例数值均为本案例设计。未连接车辆，未验证车型信号。</p></article>
 <div><video controls playsinline preload="none" poster="media/session.png" src="media/session.mp4" aria-label="15 秒无声概念演示"></video><p class="meta">15 秒无声演示　·　接入 → 预约 → 旧回执 → 拒绝 → 再次授权后充电</p></div></div>
 <h2>如果让 AI 来评审</h2><p class="intro">选择分支，逐步查看任务交接。这里演示理想流程，实际试跑数据另列。</p>
 <div class="panel"><div class="controls">${branches.map((b,i)=>`<button data-route="${i}">${b[0]}</button>`).join('')}</div>
 <div id="line" aria-live="polite"></div><div class="chips"><button class="pill primary" id="step">下一步</button><button class="pill" id="again">重播</button><button class="link" id="audit">导出演示记录</button></div></div>
 <div class="row"><h2>回到设计稿</h2></div>${chips(['HMI-028','HMI-029','HMI-027','HMI-070','AGT-011'])}`
 let selected=0,branch=0,index=0
 function setCase(i){
 selected=i
 const c=sessionCases[i],state=classify(signals[i])
 document.querySelectorAll('[data-case]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#scene').innerHTML=`<div class="cluster s${i}"><div><small>驻车　 /　${c[2]}</small><h2 id="stateName">${state}</h2><p>${c[1]}</p></div><div class="gauge">68%</div></div><div class="why"><div><small>下一步</small><p>${c[3]}</p></div><div><small>设计判断</small><p>${c[4]}</p></div></div>`
 }
 function draw(){
 const steps=branches[branch].slice(1)
 document.querySelectorAll('[data-route]').forEach((b,j)=>b.setAttribute('aria-pressed',branch===j))
 $('#line').innerHTML='<ol>'+steps.map((t,j)=>`<li class="${j===index?'now':j<index?'done':''}" ${j===index?'aria-current="step"':''}>${t}</li>`).join('')+'</ol>'
 $('#step').disabled=index===steps.length-1
 $('#step').textContent=$('#step').disabled?'已完成':'下一步'
 }
 document.querySelectorAll('[data-case]').forEach((b,i)=>b.onclick=()=>setCase(i))
 document.querySelectorAll('[data-route]').forEach((b,i)=>b.onclick=()=>{branch=i;index=0;draw()})
 $('#step').onclick=()=>{index++;draw()}
 $('#again').onclick=()=>{index=0;draw()}
 $('#audit').onclick=()=>download('HMI-028-demo',{type:'概念演示',uiScenario:sessionCases[selected],status:classify(signals[selected]),workflowSample:'独立演示 B',history:branches[branch].slice(0,index+2)})
 setCase(0);draw()
}
