// The demo is a set of example transcripts. Only a reader action changes the thread.
const people = { NK: 'Nora Kim', LP: 'Leo Park', MC: 'Maya Chen', DO: 'Daniel Ortiz', JW: 'Jonah Weiss' }

const threads = {
  marketing: {
    name: 'Marketing',
    agents: ['Marketing analyst'],
    sources: ['Google Analytics', 'Google Ads', 'BigQuery'],
    messages: [
      ['NK', '@Alp compare sessions, leads and conversion rates across our four paid networks last week.'],
      ['alp', `<p><strong>Network C generated the most leads</strong> with just a fifth of the traffic.</p>
        <table aria-label="Last week’s paid traffic by network">
          <thead><tr><th scope="col">Network</th><th scope="col">Sessions</th><th scope="col">Leads</th><th scope="col">Leads / 1k</th></tr></thead>
          <tbody>
            <tr><th scope="row">A</th><td>48,210</td><td>391</td><td>8.1</td></tr>
            <tr><th scope="row">B</th><td>31,904</td><td>212</td><td>6.6</td></tr>
            <tr class="best"><th scope="row">C</th><td>22,617</td><td>402</td><td>17.8</td></tr>
            <tr><th scope="row">D</th><td>9,380</td><td>41</td><td>4.4</td></tr>
          </tbody>
        </table>
        <p class="aside-note">The table excludes 212 phone leads with no recorded channel.</p>`]
    ]
  },
  support: {
    name: 'Customer service',
    agents: ['Support assistant'],
    sources: ['Support knowledge base · BIL-14'],
    messages: [
      ['LP', "@Alp a customer changed plans and can’t find last month’s invoice. What should we tell them?"],
      ['alp', `<p>They can download a PDF of their earlier invoices under <strong>Billing → History</strong>.</p>
        <p>If the invoice is missing, the previous provider billed the old plan. Open a billing request with the customer’s account ID.</p>`]
    ]
  },
  product: {
    name: 'Product',
    agents: ['Product analyst', 'Backend engineer', 'Frontend engineer', 'Reviewer', 'QA'],
    sources: ['Code search', 'Change impact', 'PR history', 'Jira', 'Bitbucket', 'Jenkins'],
    messages: [
      ['MC', '@Alp can we send a weekly email digest for saved searches this sprint?'],
      ['alp', '<p><strong>PRD-212 · Plan ready</strong></p><p>We can reuse the favourites digest. The changes to search and notifications should take about two days of agent work.</p><p>Reply “approve” to start or tell me what to change.</p>'],
      ['MC', 'Approve.'],
      ['alp', '<p>The backend and frontend agents worked in parallel. Both reviews passed, the build is green and QA passed on the preview.</p><p><strong>Ready for your release decision.</strong></p>']
    ]
  },
  sales: {
    name: 'Sales & finance',
    agents: ['Data analyst'],
    sources: ['BigQuery', 'Postgres', 'NPS surveys'],
    messages: [
      ['DO', '@Alp which renewals are at risk this month, and why? A chart would help.'],
      ['alp', `<p><strong>360 of 1,143 renewals are at risk.</strong> Inactivity is the biggest factor.</p>
        <div class="risk-chart" role="img" aria-label="Relative frequency of risk factors, highest first: no usage in 30 days, low NPS, unpaid invoices, downgrades">
          <span>No use in 30 days</span><i style="width:100%"></i>
          <span>Low NPS</span><i style="width:66%"></i>
          <span>Unpaid invoices</span><i style="width:45%"></i>
          <span>Downgrade</span><i style="width:27%"></i>
        </div>
        <p>Last quarter, 48% of inactive accounts renewed, compared with 83% overall.</p>
        <p class="aside-note">renewals-at-risk.xlsx · 360 rows</p>`]
    ]
  },
  ops: {
    name: 'Operations',
    agents: ['SRE', 'Backend engineer'],
    sources: ['Uptime monitor', 'New Relic', 'Instana', 'Kibana', 'Cloudflare', 'Change impact', 'Jenkins'],
    messages: [
      ['alp', '<p><strong>INC-88 · Checkout failures in two regions</strong></p><p>Since 14:02, 3.8% of checkouts have failed. A retry rule in the 14:00 release causes the payment client to time out.</p><p>I added the fix to the incident. It needs your approval.</p>'],
      ['JW', '@Alp roll back the retry rule. I’ll review the fix tomorrow.'],
      ['alp', 'I rolled back the retry rule. Checkout errors are back to <strong>0.1%</strong>.']
    ]
  },
  leads: {
    name: 'Leadership',
    agents: [],
    sources: ['Jira', 'BigQuery', 'Team memory', 'PR history'],
    messages: [
      ['alp', '<p><strong>Weekly report · 14–20 October</strong></p><p>14 tasks shipped, including 9 built by agents. Three are blocked. PRD-198 is waiting for Maya’s approval.</p><p>QA sent back 12% of tasks, down from 19%.</p>'],
      ['DO', '@Alp why did QA returns drop?'],
      ['alp', 'Most returns were due to missing test data on mobile. Since the 9th, agents have attached test data to every task. Mobile returns fell from 7 to 1.']
    ]
  }
}

const stage = document.querySelector('#demo .stage')
const feed = stage.querySelector('#feed')
const picker = stage.querySelector('select')
const list = stage.querySelector('.clist')
const apps = [...stage.querySelectorAll('.ptabs button')]
const details = stage.querySelector('details')
const keys = Object.keys(threads)
let active = keys[0]
let platform = 'teams'

const choices = keys.map(key => {
  const name = threads[key].name
  picker.add(new Option(name, key))
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'citem'
  button.setAttribute('role', 'tab')
  button.setAttribute('aria-controls', 'feed')
  button.id = 'tab-' + key
  button.textContent = name
  button.onclick = () => selectChat(key)
  list.append(button)
  return button
})

function message([sender, body]) {
  const bot = sender === 'alp'
  const avatar = bot ? '<svg aria-hidden="true"><use href="#alp"/></svg>' : sender
  const markup = body.replace('@Alp', `<span class="mention">${platform === 'teams' ? 'Alp' : '@Alp'}</span>`)
  return `<div class="message${bot ? ' from-alp' : ''}">
    <span class="avatar" aria-hidden="true">${avatar}</span>
    <div class="copy"><div class="author">${bot ? 'Alp' : people[sender]}</div>${markup}</div>
  </div>`
}

export function selectChat(key) {
  active = key
  const chat = threads[key]
  picker.value = key
  stage.dataset.p = platform
  apps.forEach(button => button.setAttribute('aria-pressed',button.dataset.p===platform))
  choices.forEach((button, i) => {
    const on = keys[i] === key
    button.setAttribute('aria-selected',on)
    button.tabIndex = on ? 0 : -1
  })
  const title = platform === 'teams' ? chat.name : '# ' + chat.name.toLowerCase().replace(' & ', '-').replaceAll(' ', '-')
  stage.querySelector('#ctitle').textContent = title
  feed.setAttribute('aria-label', chat.name + (platform === 'teams' ? ' in Microsoft Teams' : ' in Slack'))
  feed.innerHTML = chat.messages.map(message).join('')
  const rows = [
    ['Chat', [platform === 'teams' ? 'Microsoft Teams' : 'Slack']],
    [chat.agents.length === 1 ? 'Agent' : 'Agents', chat.agents],
    ['Sources & tools', chat.sources]
  ]
  details.querySelector('dl').innerHTML = rows.filter(([,items])=>items.length)
    .map(([label,items])=>`<dt>${label}</dt><dd>${items.join(' · ')}</dd>`).join('')
}

list.addEventListener('keydown', e => {
  const pos = keys.indexOf(active)
  const next = {ArrowDown:pos+1, ArrowUp:pos-1, Home:0, End:keys.length-1}[e.key]
  if(next === undefined) return
  e.preventDefault()
  const i = (next+keys.length)%keys.length
  selectChat(keys[i])
  choices[i].focus({preventScroll:true})
})
picker.addEventListener('change', () => selectChat(picker.value))
apps.forEach(button => button.onclick = () => {
  platform = button.dataset.p
  selectChat(active)
})
selectChat(active)

