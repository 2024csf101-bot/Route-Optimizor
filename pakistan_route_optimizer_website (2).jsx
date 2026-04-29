// ==============================
// Pakistan Route Optimizer (PRODUCTION READY)
// Vite + React Setup (Vercel Compatible)
// ==============================

/* =====================
📁 package.json
===================== */
{
  "name": "pakistan-route-optimizer",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "lucide-react": "^0.300.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0"
  }
}

/* =====================
📁 vite.config.js
===================== */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()]
})

/* =====================
📁 index.html
===================== */
<!DOCTYPE html>
<html>
  <head>
    <title>Pakistan Route Optimizer</title>
    <meta charset="UTF-8" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

/* =====================
📁 src/main.jsx
===================== */
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

/* =====================
📁 src/App.jsx
===================== */
import React, { useState } from 'react'
import { AlertTriangle, Route } from 'lucide-react'

const roads = {
  Karachi: { Hyderabad: 2, Lahore: 8, Quetta: 7 },
  Hyderabad: { Karachi: 2, Multan: 5 },
  Lahore: { Karachi: 8, Islamabad: 4, Multan: 3 },
  Islamabad: { Lahore: 4, Peshawar: 2 },
  Multan: { Hyderabad: 5, Lahore: 3, Quetta: 4 },
  Quetta: { Karachi: 7, Multan: 4, Peshawar: 6 },
  Peshawar: { Islamabad: 2, Quetta: 6 }
}

const traffic = [['Lahore','Islamabad'], ['Karachi','Hyderabad']]

function dijkstra(start,end){
  const dist={}, prev={}, q=new Set(Object.keys(roads))
  Object.keys(roads).forEach(n=>dist[n]=Infinity)
  dist[start]=0

  while(q.size){
    let u=[...q].reduce((a,b)=>dist[a]<dist[b]?a:b)
    q.delete(u)
    for(const [v,w] of Object.entries(roads[u]||{})){
      if(!q.has(v)) continue
      let alt=dist[u]+w
      if(alt<dist[v]){dist[v]=alt;prev[v]=u}
    }
  }

  let path=[],cur=end
  while(cur){path.unshift(cur);cur=prev[cur]}
  return path
}

function hasTraffic(path){
  for(let i=0;i<path.length-1;i++){
    if(traffic.some(([a,b])=>(a===path[i]&&b===path[i+1])||(b===path[i]&&a===path[i+1]))) return true
  }
  return false
}

export default function App(){
  const cities=Object.keys(roads)
  const [from,setFrom]=useState('Karachi')
  const [to,setTo]=useState('Lahore')
  const [result,setResult]=useState(null)

  const calculate=()=>{
    const path=dijkstra(from,to)
    setResult({path,traffic:hasTraffic(path)})
  }

  return (
    <div style={{padding:20,fontFamily:'sans-serif'}}>
      <h1>Pakistan Route Optimizer 🚗</h1>

      <iframe
        title="map"
        width="100%"
        height="300"
        src="https://www.google.com/maps?q=Pakistan&output=embed"
      />

      <div style={{marginTop:20}}>
        <select onChange={e=>setFrom(e.target.value)} value={from}>
          {cities.map(c=><option key={c}>{c}</option>)}
        </select>

        <select onChange={e=>setTo(e.target.value)} value={to}>
          {cities.map(c=><option key={c}>{c}</option>)}
        </select>

        <button onClick={calculate}>Find Route</button>
      </div>

      {result && (
        <div style={{marginTop:20}}>
          <h2><Route/> Route</h2>
          <p>{result.path.join(' → ')}</p>

          {result.traffic && (
            <div style={{color:'red'}}>
              <AlertTriangle/> Traffic detected! Try later or reroute.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* =====================
🚀 DEPLOY STEPS (IMPORTANT)
===================== */
// 1. Put ALL files in GitHub repo
// 2. Open Vercel
// 3. Import repo
// 4. Framework: Vite
// 5. Click Deploy
// ✅ DONE → You get live link
