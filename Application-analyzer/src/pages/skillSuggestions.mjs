const skill = (name, signal, exercise) => ({name, signal, exercise})
const communication = skill('Clear communication', /\b(?:briefing notes?|progress updates?|stakeholder reports?|presentation|presented|wrote a brief)\b/i, 'Write a one-page update that explains what changed, why it matters, and what should happen next.')
export const roles = {
  marketing: {label:'Marketing & communications', skills:[
    skill('Campaign content', /\b(?:campaign content|content calendar|social media posts?|email campaign|newsletter)\b/i,'Plan and draft three posts for a local green enterprise, with one goal and audience.'),
    skill('Campaign measurement', /\b(?:conversion rate|click.through rate|campaign report|engagement rate|utm tracking|campaign analytics)\b/i,'Create a short campaign report with two measures, a finding, and your next recommendation.'),
    communication]},
  field: {label:'Conservation & fieldwork', skills:[
    skill('Field data collection', /\b(?:field survey|quadrat|transect|field notes|sample plots?|seedling counts?)\b/i,'Plan a repeatable survey for one plot and record the observations in a simple field sheet.'),
    skill('Monitoring & quality checks', /\b(?:survival rate|quality checks?|baseline survey|data validation|follow.up survey)\b/i,'Compare two visits to a plot, flag unclear observations, and explain what should be rechecked.'),
    communication]},
  data: {label:'Data & research', skills:[
    skill('Data preparation', /\b(?:cleaned data|data cleaning|data validation|removed duplicates|spreadsheet|sql query)\b/i,'Clean a small public dataset and keep a short log of each decision you made.'),
    skill('Analysis & interpretation', /\b(?:data analysis|analysed|analyzed|visualiz(?:ed|ation)|visualis(?:ed|ation)|summary statistics)\b/i,'Turn a public dataset into one clear chart and explain what you can and cannot conclude.'),
    communication]},
  project: {label:'Project & operations support', skills:[
    skill('Prioritisation & time management', /\b(?:project plan|task tracker|prioriti[sz]ed|project timeline|delivery schedule)\b/i,'Make a one-week plan with three priorities, owners, and a realistic deadline.'),
    skill('Taking ownership', /\b(?:led a project|owned the|coordinated|managed a project|responsible for)\b/i,'Take ownership of one small deliverable and record the decisions, next steps, and handover.'),
    communication]},
}
export function suggestSkills(role, evidence) {
  if (!Object.hasOwn(roles, role)) return null
  const input = String(evidence ?? '').trim().slice(0,1200)
  if (!input) return null
  const sentences = input.split(/[.!?\r\n]+/).map(s=>s.trim()).filter(Boolean)
  const result = {matched:[], missing:[]}
  for (const item of roles[role].skills) {
    const matching = sentences.find(s => item.signal.test(s) &&
      !/\b(?:not|never|no|learning|want to|need to|plan to|interested in|would like|hope to|haven.t|didn.t|don.t)\b/i.test(s))
    if (matching) result.matched.push(item.name)
    else result.missing.push({name:item.name,exercise:item.exercise})
  }
  return result
}

export function mountSkillSuggestions(host) {
  const shell = host.ownerDocument.createElement('div')
  host.append(shell)
  const root = shell.attachShadow({mode:'open'})
  root.innerHTML = `<style>
    :host{display:block;min-width:0}
    *{box-sizing:border-box}
    section{font:inherit;color:#202b36;background:#f0faf6;border:1px solid #badbcd;border-radius:18px;padding:clamp(14px,4vw,24px);margin-block:24px 4px;overflow-wrap:anywhere}
    h2,h3{color:#153d30;margin:0 0 8px}
    h2{font-size:1.35rem} h3{font-size:1.05rem}
    p{margin:0 0 14px;line-height:1.55} .small{font-size:.9rem;color:#385448}
    label{display:block;font-weight:700;margin:12px 0 5px}
    select,textarea{display:block;width:100%;min-width:0;max-width:100%;font:inherit;border:1px solid #6c8b7e;border-radius:9px;padding:10px;background:white;color:#1e293b}
    textarea{resize:vertical;min-height:98px}
    .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
    button{font:inherit;font-weight:700;min-height:44px;border:1px solid #0e6649;border-radius:9px;padding:9px 14px;cursor:pointer;background:#0e6649;color:white}
    button.secondary{background:white;color:#0e6649} :focus-visible{outline:3px solid #2554cd;outline-offset:3px}
    .output{margin-top:16px} .result{background:#fff;border:1px solid #cfe3db;border-radius:10px;padding:14px}
    ul{padding-left:20px;margin:0 0 14px}
  </style><section aria-labelledby="skills-title">
    <h2 id="skills-title">Get skills suggestions</h2>
    <p>Pick a path you’re interested in. Add a few lines about work you’ve done, from your profile, CV, or portfolio.</p>
    <label for="skills-role">Target role</label>
    <select id="skills-role" required><option value="">Choose a target role</option></select>
    <label for="skills-evidence">Work sample or experience</label>
    <p class="small" id="skills-privacy">Only paste what you want to use. Leave out contact details and private project information. This check runs in your browser; it doesn’t save or send your text.</p>
    <textarea id="skills-evidence" maxlength="1200" required aria-describedby="skills-privacy" placeholder="For example: I made a content calendar for a recycling campaign."></textarea>
    <div class="actions"><button type="button" id="skills-run">Get suggestions</button><button type="button" class="secondary" id="skills-clear">Clear</button></div>
    <div class="output" id="skills-result" role="status" aria-live="polite" hidden></div>
  </section>`
  const doc = host.ownerDocument
  const role = root.querySelector('#skills-role')
  const evidence = root.querySelector('#skills-evidence')
  const output = root.querySelector('#skills-result')
  for (const [key,current] of Object.entries(roles)) {
    const option = doc.createElement('option')
    option.value = key
    option.textContent = current.label
    role.append(option)
  }
  const node=(tag,text)=>{const el=doc.createElement(tag);el.textContent=text;return el}
  const list=items=>{const ul=doc.createElement('ul');for(const item of items) ul.append(node('li',item));return ul}
  const reset=()=>{output.replaceChildren();output.hidden=true}
  const run=()=>{
    if (!role.reportValidity()) return
    if (!evidence.value.trim()) { evidence.setCustomValidity('Add a short example of work you’ve done.');evidence.reportValidity();return }
    const result=suggestSkills(role.value,evidence.value)
    if (!result) return
    const card=doc.createElement('div')
    card.className='result'
    card.append(node('h3','Skills mentioned in your example'),
      result.matched.length ? list(result.matched) : node('p','I couldn’t identify a clear match in this example. Adding one specific task you completed can help.'),
      node('h3','Skills not yet shown in this example'),
      result.missing.length ? list(result.missing.map(x=>x.name)) : node('p','Your example mentions every skill in this starter checklist.'),
      node('p','This is guidance, not an assessment. Missing evidence doesn’t mean you lack a skill.'))
    const next=result.missing[0]?.exercise ?? 'Add a specific outcome to your example so someone else can see what your work achieved.'
    card.append(node('h3','One thing to try next'),node('p',next))
    output.replaceChildren(card)
    output.hidden=false
  }
  role.addEventListener('change',reset)
  evidence.addEventListener('input',()=>{evidence.setCustomValidity('');reset()})
  root.querySelector('#skills-run').addEventListener('click',run)
  root.querySelector('#skills-clear').addEventListener('click',()=>{role.value='';evidence.value='';evidence.setCustomValidity('');reset();role.focus()})
  return ()=>shell.remove()
}
