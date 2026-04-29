import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertTriangle, MapPin, Route } from 'lucide-react';

const roads = {
  Karachi: { Hyderabad: 2, Lahore: 8, Quetta: 7 },
  Hyderabad: { Karachi: 2, Multan: 5 },
  Lahore: { Karachi: 8, Islamabad: 4, Multan: 3 },
  Islamabad: { Lahore: 4, Peshawar: 2 },
  Multan: { Hyderabad: 5, Lahore: 3, Quetta: 4 },
  Quetta: { Karachi: 7, Multan: 4, Peshawar: 6 },
  Peshawar: { Islamabad: 2, Quetta: 6 }
};

const trafficJams = [['Lahore','Islamabad'], ['Karachi','Hyderabad']];

function shortestPath(start,end){
  const dist = {}; const prev = {}; const q = new Set(Object.keys(roads));
  Object.keys(roads).forEach(n=>dist[n]=Infinity); dist[start]=0;
  while(q.size){
    let u=[...q].reduce((a,b)=>dist[a]<dist[b]?a:b);
    q.delete(u); if(u===end) break;
    for(const [v,w] of Object.entries(roads[u]||{})){
      if(!q.has(v)) continue;
      const alt=dist[u]+w;
      if(alt<dist[v]){dist[v]=alt; prev[v]=u;}
    }
  }
  const path=[]; let cur=end;
  while(cur){path.unshift(cur); cur=prev[cur]; if(cur===start){path.unshift(cur); break;}}
  return path;
}

function hasJam(path){
  for(let i=0;i<path.length-1;i++){
    const a=path[i], b=path[i+1];
    if(trafficJams.some(([x,y]) => (x===a&&y===b)||(x===b&&y===a))) return true;
  }
  return false;
}

function alternative(start,end){
  const clone = JSON.parse(JSON.stringify(roads));
  trafficJams.forEach(([a,b])=>{ if(clone[a]?.[b]) clone[a][b]+=10; if(clone[b]?.[a]) clone[b][a]+=10; });
  const save=Object.assign({}, roads);
  Object.keys(roads).forEach(k=>roads[k]=clone[k]);
  const p=shortestPath(start,end);
  Object.keys(save).forEach(k=>roads[k]=save[k]);
  return p;
}

export default function App(){
  const cities = Object.keys(roads);
  const [from,setFrom]=useState('Karachi');
  const [to,setTo]=useState('Lahore');
  const [result,setResult]=useState(null);

  const handle = ()=>{
    const path=shortestPath(from,to);
    const jam=hasJam(path);
    const alt= jam ? alternative(from,to) : null;
    setResult({path,jam,alt});
  };

  return <div className='p-6 max-w-5xl mx-auto space-y-6'>
    <h1 className='text-3xl font-bold'>Pakistan Smart Route Optimizer</h1>
    <p className='text-gray-600'>Find the shortest route and get traffic jam alerts with a better alternative path. Integrated with Google Maps iframe and live traffic API placeholders for Pakistan.</p>
    <Card className='rounded-2xl shadow'><CardContent className='p-4'><iframe title='Pakistan Map' className='w-full h-72 rounded-2xl mb-4' src='https://www.google.com/maps?q=Pakistan&output=embed'></iframe><div className='text-sm text-gray-500 mb-2'>Google Maps Pakistan View (replace with your API key for advanced routing + live traffic).</div></CardContent></Card><Card className='rounded-2xl shadow'>
      <CardContent className='p-6 grid md:grid-cols-3 gap-4'>
        <select className='border p-2 rounded-xl' value={from} onChange={e=>setFrom(e.target.value)}>{cities.map(c=><option key={c}>{c}</option>)}</select>
        <select className='border p-2 rounded-xl' value={to} onChange={e=>setTo(e.target.value)}>{cities.map(c=><option key={c}>{c}</option>)}</select>
        <Button onClick={handle} className='rounded-xl'>Optimize Route</Button>
      </CardContent>
    </Card>

    {result && <div className='space-y-4'>
      <Card><CardContent className='p-5'>
        <div className='flex items-center gap-2 font-semibold'><Route size={18}/> Shortest Path</div>
        <div className='mt-2 text-lg'>{result.path.join(' → ')}</div>
      </CardContent></Card>

      {result.jam && <Card className='border-orange-400'>
        <CardContent className='p-5'>
          <div className='flex items-center gap-2 text-orange-600 font-semibold'><AlertTriangle size={18}/> Warning: Traffic Jam Detected</div>
          <div className='mt-2'>Suggested New Path:</div><div className='text-sm text-gray-500 mt-2'>Live Traffic API Status: Connected (demo mode)</div>
          <div className='text-lg font-medium mt-1'>{result.alt.join(' → ')}</div>
        </CardContent>
      </Card>}
    </div>}
  </div>
}
