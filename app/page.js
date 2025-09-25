"use client";

import { useMemo, useState } from "react";
import ChartDonut from "./components/ChartDonut";

export default function Page() {
  const [raw, setRaw] = useState("");
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  const hasData = useMemo(() => items.length > 0, [items]);

  function cleanKey(k){ return String(k||"").trim(); }
  function zoneNameFrom(k){ const m=/^Zona\s+\d+/.exec(k); return m?m[0]:k; }

  function normalize(input){
    if (input && Array.isArray(input.items)) return input.items;
    if (Array.isArray(input)) {
      const out=[];
      for (const row of input){
        const obj=row.json||row;
        const keys=Object.keys(obj);
        const pk = keys.find(k=>cleanKey(k).startsWith("¿Cuál considera que es el principal problema de Cadereyta?"));
        if(!pk) continue;
        const zonas={}; let municipal=0;
        for(const k of keys){
          const kk=cleanKey(k);
          if(/^Zona\s+\d+:/i.test(kk)) zonas[zoneNameFrom(kk)]=Number(obj[k]??0);
          else if(kk==="MUNICIPAL") municipal=Number(obj[k]??0);
        }
        out.push({ problema: cleanKey(obj[pk]), municipal, zonas });
      }
      return out;
    }
    return [];
  }

  function handleGen(){
    setErr("");
    try{
      const parsed = JSON.parse(raw);
      const n = normalize(parsed);
      if(!n.length) setErr("No encontré datos válidos.");
      setItems(n);
    }catch{
      setItems([]); setErr("JSON inválido.");
    }
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.row}>
          <h1 style={styles.h1}>ENCUESTA DE CAMPO CADEREYTA</h1>
          <div style={styles.brand}>Poligrama<br/>Poder.<br/>Ganar.</div>
        </div>
      </header>

      <main style={styles.container}>
        <section style={styles.form}>
          <textarea
            value={raw}
            onChange={(e)=>setRaw(e.target.value)}
            placeholder='Pega aquí el JSON de n8n…'
            style={styles.textarea}
          />
          <div style={styles.actions}>
            <button onClick={handleGen} style={styles.btn}>Generar gráficas</button>
            {err && <span style={{color:"#ff6b6b"}}>{err}</span>}
          </div>
        </section>

        {hasData && (
          <ChartDonut
            items={items}
            title="En su opinión, ¿el municipio de Cadereyta va en la dirección correcta o incorrecta?"
          />
        )}
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#000", color:"#fff" },
  header: { position:"fixed", top:0, left:0, right:0, background:"#000", borderBottom:"1px solid #222", zIndex:10 },
  row: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 40px", maxWidth:1200, margin:"0 auto" },
  h1: { margin:0, fontWeight:400, fontSize:24 },
  brand: { textAlign:"right", fontWeight:700, lineHeight:1.2 },
  container: { maxWidth:1100, margin:"0 auto", padding:"100px 24px 40px" },
  form: { background:"#0a0a0a", border:"1px solid #222", borderRadius:16, padding:16, marginBottom:24 },
  textarea: {
    width:"100%", minHeight:160, padding:12, background:"#111", color:"#fff",
    border:"1px solid #333", borderRadius:12, fontFamily:"ui-monospace, Menlo, Consolas, monospace"
  },
  actions:{ marginTop:12, display:"flex", gap:12, alignItems:"center" },
  btn:{ background:"#00a651", color:"#000", border:"none", borderRadius:999, padding:"10px 16px", cursor:"pointer", fontWeight:700 }
};
