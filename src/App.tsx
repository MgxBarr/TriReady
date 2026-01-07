import React, { useState, useEffect } from 'react';
// @ts-ignore
import { CheckCircle, Circle, Timer, Utensils, Trophy, Lock, Key, Activity, X, Droplet, Zap, Info, Printer, Coffee, Brain, AlertTriangle, Scissors, RefreshCw } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('checklist');
  const [showConfetti, setShowConfetti] = useState(false);
  
  // --- ÉTATS ---
  const [isPremium, setIsPremium] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [licenseKey, setLicenseKey] = useState('');
  
  const [hourlyPlan, setHourlyPlan] = useState<any[]>([]);

  // --- 1. LOGIQUE CHECKLIST ---
  const initialChecklist = {
    natation: [
      { id: 'n1', name: 'Combinaison', checked: false },
      { id: 'n2', name: 'Lunettes (+ secours)', checked: false },
      { id: 'n3', name: 'Bonnet organisateur', checked: false },
      { id: 'n4', name: 'Crème anti-frottement', checked: false },
    ],
    velo: [
      { id: 'v1', name: 'Vélo (Pneus gonflés)', checked: false },
      { id: 'v2', name: 'Casque', checked: false },
      { id: 'v3', name: 'Chaussures vélo', checked: false },
      { id: 'v4', name: 'Bidons (Iso + Eau)', checked: false },
      { id: 'v5', name: 'Ceinture porte-dossard', checked: false },
    ],
    course: [
      { id: 'c1', name: 'Chaussures Running', checked: false },
      { id: 'c2', name: 'Casquette / Visière', checked: false },
      { id: 'c3', name: 'Gels énergétiques', checked: false },
      { id: 'c4', name: 'Ceinture Nutrition', checked: false },
    ]
  };

  const [checklist, setChecklist] = useState(() => {
    // @ts-ignore
    const saved = localStorage.getItem('triChecklist');
    return saved ? JSON.parse(saved) : initialChecklist;
  });

  useEffect(() => {
    localStorage.setItem('triChecklist', JSON.stringify(checklist));
    // @ts-ignore
    const total = Object.values(checklist).flat().length;
    // @ts-ignore
    const checked = Object.values(checklist).flat().filter(i => i.checked).length;
    if (total > 0 && checked === total && !showConfetti) setShowConfetti(true);
  }, [checklist]);

  const toggleItem = (category: string, id: string) => {
    setChecklist((prev: any) => ({
      ...prev,
      [category]: prev[category].map((item: any) => 
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    }));
  };

  const resetChecklist = () => {
    if(confirm('Tout décocher ?')) {
      setChecklist(initialChecklist);
      setShowConfetti(false);
    }
  };

  // @ts-ignore
  const allItems = Object.values(checklist).flat();
  // @ts-ignore
  const checkedCount = allItems.filter(i => i.checked).length;
  const progress = Math.round((checkedCount / allItems.length) * 100);


  // --- 2. LOGIQUE PACING ---
  const [raceFormat, setRaceFormat] = useState('M');
  const distances: any = {
    'S': { s: 0.75, b: 20, r: 5, name: 'Sprint' },
    'M': { s: 1.5, b: 40, r: 10, name: 'Olympique' },
    'L': { s: 1.9, b: 90, r: 21.1, name: 'Half (70.3)' },
    'XL': { s: 3.8, b: 180, r: 42.2, name: 'Ironman' }
  };
  const [paces, setPaces] = useState({
    swimMin: 2, swimSec: 0, t1: 4, bikeSpeed: 30, t2: 3, runMin: 5, runSec: 0
  });

  const calculateData = () => {
    const d = distances[raceFormat];
    const swimMin = (d.s * 10) * (paces.swimMin + paces.swimSec/60);
    const bikeMin = (d.b / paces.bikeSpeed) * 60;
    const runMin = d.r * (paces.runMin + paces.runSec/60);
    const totalMin = swimMin + bikeMin + runMin + paces.t1 + paces.t2;
    const h = Math.floor(totalMin / 60);
    const m = Math.floor(totalMin % 60);
    
    const formatTime = (min: number) => {
        const _h = Math.floor(min/60);
        const _m = Math.floor(min%60);
        return `${_h}h${_m < 10 ? '0'+_m : _m}`;
    }

    return { 
        text: formatTime(totalMin), 
        bikeMin, 
        runMin,
        bikeText: formatTime(bikeMin),
        runText: formatTime(runMin)
    };
  };

  // --- 3. SMART ENGINE ---
  const [nutri, setNutri] = useState({ weight: 75 });

  const handleUnlock = () => {
    if (licenseKey.toUpperCase() === 'TRI2026' || licenseKey.length > 8) {
        setIsPremium(true);
        setShowUnlockModal(false);
        alert("Licence validée !");
        setTimeout(generateSmartPlan, 500);
    } else {
        alert("Clé invalide. Essayez 'TRI2026'.");
    }
  };

  const generateSmartPlan = () => {
    const { bikeMin, runMin } = calculateData();
    const blocks = [];

    // BLOC 0: HYDRATATION
    blocks.push({
        phase: 'Global',
        hourIndex: 0,
        color: '#00C2FF',
        bg: 'rgba(0, 194, 255, 0.05)',
        borderColor: '#00C2FF',
        title: 'HYDRATATION & SELS',
        subTitle: 'Règle d\'or',
        items: [
            { min: 'Vol.', text: "Viser 500 à 750ml / heure", icon: <Droplet size={12}/> },
            { min: 'Mix', text: "Alterner Eau et Boisson Iso", icon: <RefreshCw size={12}/> },
            { min: 'Timing', text: "1 gorgée toutes les 10-15 min", icon: <Timer size={12}/> }
        ]
    });

    // LOGIQUE VÉLO
    const bikeHours = Math.ceil(bikeMin / 60);
    const bikeCarbsPerHour = Math.min(nutri.weight * 1.0, 90); 
    
    for (let h = 1; h <= bikeHours; h++) {
        const subItems = [];
        let strategyTitle = "Routine Glucides";
        let isSalty = false;
        
        if ((raceFormat === 'L' || raceFormat === 'XL') && h === 3) {
            strategyTitle = "Break Salé";
            isSalty = true;
        }

        const t20 = (h - 1) * 60 + 20;
        const t40 = (h - 1) * 60 + 40;
        const t60 = (h - 1) * 60 + 60;

        if (t20 <= bikeMin) {
            subItems.push({
                min: 20,
                text: isSalty ? "Aliment Salé" : `~${Math.round(bikeCarbsPerHour/3)}g (Solide/Gel)`,
                icon: isSalty ? <Utensils size={12}/> : <Zap size={12}/>
            });
        }
        if (t40 <= bikeMin) {
            subItems.push({
                min: 40,
                text: `~${Math.round(bikeCarbsPerHour/3)}g (${h > bikeHours/2 ? 'Gel' : 'Solide'})`,
                icon: <Zap size={12}/>
            });
        }
        if (t60 <= bikeMin) {
             subItems.push({
                min: 60,
                text: "Boire 250ml Iso",
                icon: <Droplet size={12}/>
            });
        }

        if (subItems.length > 0) {
            blocks.push({
                phase: 'Vélo',
                hourIndex: h,
                color: '#CCFF00',
                bg: 'rgba(204, 255, 0, 0.05)',
                borderColor: '#CCFF00',
                title: `VÉLO • H${h}`,
                subTitle: strategyTitle,
                items: subItems
            });
        }
    }

    // LOGIQUE COURSE
    const runHours = Math.ceil(runMin / 60);
    const runCarbsPerHour = Math.min(nutri.weight * 0.7, 60);

    for (let h = 1; h <= runHours; h++) {
        const subItems = [];
        let strategyTitle = "Gels & Eau";
        let isCaffeine = false;

        if (h === runHours && runHours > 1) {
            strategyTitle = "Final Push";
            isCaffeine = true;
        }

        const t20 = (h - 1) * 60 + 20;
        const t40 = (h - 1) * 60 + 40;
        const t60 = (h - 1) * 60 + 60;

        if (t20 <= runMin) subItems.push({ min: 20, text: "Eau + Sel", icon: <Droplet size={12}/> });
        
        if (t40 <= runMin) {
            subItems.push({ 
                min: 40, 
                text: isCaffeine ? "GEL CAFÉINE ⚡" : `1 Gel (~${Math.round(runCarbsPerHour/2)}g)`, 
                icon: <Zap size={12}/> 
            });
        }
        
        if (t60 <= runMin) subItems.push({ min: 60, text: "Hydratation", icon: <Droplet size={12}/> });

        if (subItems.length > 0) {
            blocks.push({
                phase: 'Course',
                hourIndex: h,
                color: '#FF006E',
                bg: 'rgba(255, 0, 110, 0.05)',
                borderColor: '#FF006E',
                title: `COURSE • H${h}`,
                subTitle: strategyTitle,
                items: subItems
            });
        }
    }

    setHourlyPlan(blocks);
  };

  const handlePrint = () => {
    window.print();
  };


  // --- RENDER ---
  return (
    <div className="app-container">
      {/* CSS IMPRESSION CHEAT SHEET + TABLEAU */}
      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          body { background: white !important; color: black !important; font-family: sans-serif; -webkit-print-color-adjust: exact; }
          .app-container { max-width: none; min-height: auto; padding: 0; }
          .no-print, .navbar, .header, button, .card-input, .timeline-view { display: none !important; }
          .print-only { display: block !important; }
          
          /* LAYOUT CHEAT SHEET */
          .cheat-sheet-container {
             display: flex;
             gap: 30px;
             align-items: flex-start;
             margin-bottom: 40px;
          }

          /* 1. BANDEAU VÉLO */
          .bike-strip {
             width: 250px;
             border: 3px solid #000;
             padding: 0;
          }
          .strip-header {
             background: black;
             color: #CCFF00;
             font-weight: bold;
             text-align: center;
             padding: 5px;
             font-size: 16px;
             text-transform: uppercase;
          }
          .strip-row {
             display: flex;
             border-bottom: 1px solid #000;
          }
          .strip-time {
             width: 50px;
             background: #eee;
             display: flex;
             align-items: center;
             justify-content: center;
             font-weight: bold;
             font-size: 12px;
             border-right: 1px solid #000;
          }
          .strip-content {
             flex: 1;
             padding: 5px;
             font-size: 11px;
          }

          /* 2. CARTE COURSE */
          .run-card {
             width: 220px;
             border: 2px solid #000;
             border-radius: 8px;
             overflow: hidden;
          }
          .run-header {
             background: #FF006E;
             color: white;
             font-weight: bold;
             padding: 8px;
             text-align: center;
          }
          .run-content {
             padding: 10px;
             font-size: 11px;
          }

          /* 3. TABLEAU DÉTAILLÉ */
          .print-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; page-break-inside: auto; }
          .print-table th { background: #eee; padding: 8px; text-align: left; border-bottom: 2px solid #000; }
          .print-table td { padding: 6px; border-bottom: 1px solid #ddd; }
          .print-section-title { font-weight: bold; font-size: 14px; margin-top: 20px; border-bottom: 2px solid #000; display: inline-block; }
        }
      `}</style>
      
      {/* VUE IMPRESSION (CHEAT SHEET + TABLEAU) */}
      <div className="print-only" style={{display:'none'}}>
          <div style={{marginBottom:'20px', borderBottom:'1px solid #ccc', paddingBottom:'10px'}}>
            <h1 style={{margin:0, fontSize:'24px'}}>TriReady • Plan Nutrition</h1>
            <p style={{margin:0, color:'#666'}}>Poids: {nutri.weight}kg | {raceFormat}</p>
          </div>

          {/* PARTIE 1 : À DÉCOUPER */}
          <div className="cheat-sheet-container">
              {/* BANDEAU VÉLO */}
              <div>
                  <div style={{marginBottom:'5px', fontWeight:'bold', fontSize:'12px', display:'flex', alignItems:'center', gap:'5px'}}>
                    <Scissors size={12}/> SCOTCH CADRE VÉLO
                  </div>
                  <div className="bike-strip">
                      <div className="strip-header">VÉLO ({calculateData().bikeText})</div>
                      {hourlyPlan.filter(b => b.phase === 'Vélo').map((block, i) => (
                          <div key={i}>
                              {block.items.map((item:any, j:number) => (
                                  <div key={j} className="strip-row">
                                      <div className="strip-time">
                                        {block.hourIndex-1}h{item.min}
                                      </div>
                                      <div className="strip-content">
                                        <strong>{item.text.split('(')[0]}</strong><br/>
                                        <span style={{color:'#666'}}>{item.text.split('(')[1] ? '('+item.text.split('(')[1] : ''}</span>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      ))}
                      <div className="strip-row" style={{background:'#eee'}}>
                         <div className="strip-content" style={{textAlign:'center', fontStyle:'italic'}}>
                            1 gorgée / 10min
                         </div>
                      </div>
                  </div>
              </div>

              {/* CARTE COURSE */}
              <div>
                  <div style={{marginBottom:'5px', fontWeight:'bold', fontSize:'12px', display:'flex', alignItems:'center', gap:'5px'}}>
                    <Scissors size={12}/> POCHE / FLASQUE
                  </div>
                  <div className="run-card">
                      <div className="run-header">MEMO COURSE ({calculateData().runText})</div>
                      <div className="run-content">
                          <ul style={{paddingLeft:'20px', margin:0}}>
                              <li style={{marginBottom:'10px'}}><strong>Routine :</strong> 1 Gel toutes les 30 min.</li>
                              <li style={{marginBottom:'10px'}}><strong>Hydratation :</strong> Eau + Sel à chaque ravito.</li>
                              {hourlyPlan.some(b => b.subTitle.includes('Caféine')) && (
                                  <li style={{marginBottom:'10px', color:'#FF006E', fontWeight:'bold'}}>⚠️ Gel Caféine au coup de mou.</li>
                              )}
                          </ul>
                      </div>
                  </div>
              </div>
          </div>

          {/* PARTIE 2 : TABLEAU DÉTAILLÉ */}
          <div>
            <div className="print-section-title">VUE DÉTAILLÉE</div>
            <table className="print-table">
                <thead>
                    <tr>
                        <th>Heure</th>
                        <th>Phase</th>
                        <th>Minute 20</th>
                        <th>Minute 40</th>
                        <th>Minute 60</th>
                    </tr>
                </thead>
                <tbody>
                    {hourlyPlan.filter(b => b.hourIndex > 0).map((block, idx) => (
                        <tr key={idx}>
                            <td style={{fontWeight:'bold'}}>Heure {block.hourIndex}</td>
                            <td style={{color: block.phase === 'Vélo' ? 'green' : 'magenta', fontWeight:'bold'}}>{block.phase}</td>
                            <td>{block.items.find((i:any) => i.min === 20)?.text || '-'}</td>
                            <td>{block.items.find((i:any) => i.min === 40)?.text || '-'}</td>
                            <td>{block.items.find((i:any) => i.min === 60)?.text || '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div style={{marginTop:'20px', fontSize:'10px', color:'#999', textAlign:'center'}}>
                 Ce plan est une estimation basée sur vos données. Testez toujours votre stratégie à l'entraînement.
            </div>
          </div>
      </div>

      {/* MODALES */}
      {showConfetti && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.95)', zIndex:200, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'20px', textAlign:'center'}} className="no-print">
          <Trophy size={80} color="#CCFF00" className="animate-bounce mb-6" />
          <h2 className="text-3xl font-bold text-white mb-2">PRÊT À PARTIR !</h2>
          <button onClick={() => setShowConfetti(false)} className="btn-primary">LET'S GO ! 🚀</button>
        </div>
      )}

      {showInfoModal && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.9)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', backdropFilter:'blur(5px)'}} className="no-print">
           <div className="card" style={{width:'100%', maxWidth:'400px', border:'1px solid #666', boxShadow:'0 0 30px rgba(0,0,0,0.5)'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'15px'}}>
                  <h3 style={{fontSize:'18px', fontWeight:'bold', color:'white'}}>Logique Scientifique</h3>
                  <button onClick={() => setShowInfoModal(false)}><X size={24} color="#fff"/></button>
              </div>
              <div className="space-y-4 text-sm text-gray-300">
                  <p><strong style={{color:'#CCFF00'}}>Vélo :</strong> On charge (~80g/h). Solide OK.</p>
                  <p><strong style={{color:'#FF006E'}}>Course :</strong> On réduit (~50g/h). Liquide/Gel uniquement.</p>
                  <p><strong style={{color:'#00C2FF'}}>Hydratation :</strong> Ne jamais attendre la soif.</p>
              </div>
           </div>
        </div>
      )}

      {showUnlockModal && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.9)', zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', backdropFilter:'blur(5px)'}} className="no-print">
           <div className="card" style={{width:'100%', maxWidth:'400px', border:'1px solid #CCFF00', boxShadow:'0 0 30px rgba(0,0,0,0.2)'}}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
                  <h3 style={{margin:0, fontSize:'20px', fontWeight:'bold', color:'white'}}>Version Pro ⚡</h3>
                  <button onClick={() => setShowUnlockModal(false)} style={{background:'none', border:'none', color:'#888', cursor:'pointer'}}><X size={24}/></button>
              </div>
              {/* RETOUR DU DESIGN D'ORIGINE */}
              <div style={{textAlign:'center', marginBottom:'25px'}}>
                  <p style={{color:'#aaa', marginBottom:'10px'}}>Débloquez le plan illimité à vie.</p>
                  <button onClick={() => alert("Lien Stripe")} className="btn-primary" style={{background:'linear-gradient(45deg, #CCFF00, #fff)', color:'black', margin:0}}>
                    ACHETER (5,99€)
                  </button>
              </div>

              <div style={{textAlign:'center', color:'#555', fontSize:'12px', margin:'15px 0'}}>— OU —</div>

              <div style={{background:'#121212', padding:'15px', borderRadius:'10px'}}>
                  <label style={{marginBottom:'5px', display:'block'}}>Code de licence</label>
                  <div style={{display:'flex', gap:'8px'}}>
                      <input 
                        type="text" 
                        placeholder="TRI2026" 
                        value={licenseKey} 
                        onChange={e => setLicenseKey(e.target.value)} 
                        style={{textTransform:'uppercase', letterSpacing:'1px'}}
                      />
                      <button onClick={handleUnlock} style={{background:'#333', border:'1px solid #555', borderRadius:'8px', width:'50px', color:'white', cursor:'pointer'}}>
                        OK
                      </button>
                  </div>
              </div>
           </div>
        </div>
      )}

      {/* Header */}
      <div className="header">
        <h1 className="title">Tri<span className="text-accent">Ready</span> <Trophy size={24} color="#CCFF00"/></h1>
        {activeTab === 'checklist' && (
          <div className="progress-container">
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      <div className="content">
        
        {/* ONGLET 1: CHECKLIST */}
        {activeTab === 'checklist' && (
          <div>
            {Object.entries(checklist).map(([cat, items]: [string, any]) => (
              <div key={cat} style={{marginBottom: '20px'}}>
                <h2 style={{textTransform:'uppercase', fontSize:'14px', color:'#CCFF00', marginBottom:'10px'}}>{cat}</h2>
                {items.map((item: any) => (
                  <div key={item.id} onClick={() => toggleItem(cat, item.id)} className={`check-item ${item.checked ? 'checked' : ''}`}>
                    <span>{item.name}</span>
                    {item.checked ? <CheckCircle color="#CCFF00" /> : <Circle color="#666" />}
                  </div>
                ))}
              </div>
            ))}
             <button onClick={() => setShowUnlockModal(true)} style={{width:'100%', padding:'15px', border:'2px dashed #333', borderRadius:'12px', background:'transparent', color:'#666', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', marginBottom:'20px', cursor:'pointer'}} className="no-print">
              <Lock size={20} /> Ajouter un item perso
            </button>
            <button onClick={resetChecklist} className="btn-reset no-print">Réinitialiser</button>
          </div>
        )}

        {/* ONGLET 2: PACING */}
        {activeTab === 'pacing' && (
          <div>
            <div className="card" style={{textAlign:'center', background:'linear-gradient(180deg, #1e1e1e 0%, #121212 100%)', border:'1px solid #CCFF00'}}>
              <div style={{fontSize:'12px', textTransform:'uppercase', color:'#888', marginBottom:'5px'}}>{distances[raceFormat].name}</div>
              <div style={{fontSize:'56px', fontWeight:'bold', lineHeight:1, color:'white'}}>{calculateData().text}</div>
            </div>
            {/* Inputs Pacing */}
            <div style={{display:'flex', gap:'10px', marginBottom:'20px'}} className="no-print">
              {['S', 'M', 'L', 'XL'].map(fmt => (
                <button key={fmt} onClick={() => setRaceFormat(fmt)} style={{flex:1, padding:'10px', borderRadius:'8px', border:'1px solid #333', background: raceFormat === fmt ? '#CCFF00' : '#000', color: raceFormat === fmt ? 'black' : 'gray', fontWeight:'bold', cursor:'pointer'}}>{fmt}</button>
              ))}
            </div>
            <div className="card"><label>🏊‍♂️ Nage (min/100m)</label><div style={{display:'flex', gap:'10px'}}><input type="number" value={paces.swimMin} onChange={e => setPaces({...paces, swimMin: Number(e.target.value)})} style={{flex:1}} /><input type="number" value={paces.swimSec} onChange={e => setPaces({...paces, swimSec: Number(e.target.value)})} style={{flex:1}} /></div></div>
            <div className="card"><label>🚴‍♂️ Vélo (km/h)</label><input type="number" value={paces.bikeSpeed} onChange={e => setPaces({...paces, bikeSpeed: Number(e.target.value)})} /></div>
            <div className="card"><label>🏃‍♂️ Course (min/km)</label><div style={{display:'flex', gap:'10px'}}><input type="number" value={paces.runMin} onChange={e => setPaces({...paces, runMin: Number(e.target.value)})} style={{flex:1}} /><input type="number" value={paces.runSec} onChange={e => setPaces({...paces, runSec: Number(e.target.value)})} style={{flex:1}} /></div></div>
            <div className="card" style={{display:'flex', gap:'10px'}}><div style={{flex:1}}><label>⚡ T1 (min)</label><input type="number" value={paces.t1} onChange={e => setPaces({...paces, t1: Number(e.target.value)})}/></div><div style={{flex:1}}><label>⚡ T2 (min)</label><input type="number" value={paces.t2} onChange={e => setPaces({...paces, t2: Number(e.target.value)})}/></div></div>
          </div>
        )}

        {/* ONGLET 3: NUTRITION (MODE CARTE HORAIRE) */}
        {activeTab === 'fueling' && (
          <div>
            <div className="card no-print">
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'15px'}}>
                    <h3 style={{fontSize:'16px', fontWeight:'bold', display:'flex', gap:'10px', alignItems:'center'}}>
                        <Activity size={18} color="#CCFF00"/> Stratégie Nutrition
                    </h3>
                    <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                        <button onClick={() => setShowInfoModal(true)} style={{background:'none', border:'none', cursor:'pointer', padding:0}}><Info size={20} color="#888" /></button>
                        {isPremium ? (
                            <span style={{background:'#CCFF00', color:'black', padding:'2px 6px', borderRadius:'4px', fontSize:'10px', fontWeight:'bold'}}>PRO</span>
                        ) : (
                            <Lock size={16} color="#666"/>
                        )}
                    </div>
                </div>

                <div style={{background:'rgba(255, 165, 0, 0.1)', borderLeft:'3px solid #FFA500', padding:'10px', borderRadius:'4px', marginBottom:'15px', display:'flex', gap:'10px', alignItems:'start'}}>
                    <AlertTriangle size={16} color="#FFA500" style={{marginTop:'2px', flexShrink:0}}/>
                    <div style={{fontSize:'11px', color:'#aaa', lineHeight:'1.4'}}>
                        <strong style={{color:'#FFA500', display:'block', marginBottom:'2px'}}>Base de calcul :</strong>
                         Votre temps vélo estimé ({calculateData().bikeText}) et course ({calculateData().runText}) dépendent de vos réglages dans l'onglet <strong>Allure</strong>.
                    </div>
                </div>

                <label>Format de course</label>
                <div style={{display:'flex', gap:'10px', marginBottom:'15px'}}>
                  {['S', 'M', 'L', 'XL'].map(fmt => (
                    <button key={fmt} onClick={() => setRaceFormat(fmt)} style={{flex:1, padding:'10px', borderRadius:'8px', border:'1px solid #333', background: raceFormat === fmt ? '#CCFF00' : '#000', color: raceFormat === fmt ? 'black' : 'gray', fontWeight:'bold', cursor:'pointer'}}>{fmt}</button>
                  ))}
                </div>

                <label>Poids du corps (kg)</label>
                <input type="number" value={nutri.weight} onChange={e => setNutri({...nutri, weight: Number(e.target.value)})} />
                
                {isPremium && (
                    <button onClick={generateSmartPlan} className="btn-primary" style={{marginTop:'15px'}}>Recalculer le plan</button>
                )}
            </div>

            <div style={{position:'relative', marginTop:'20px'}}>
                {!isPremium ? (
                    <div style={{position:'relative'}}>
                         <div style={{opacity:0.4, filter:'blur(4px)', pointerEvents:'none', userSelect:'none'}}>
                             <div className="card" style={{borderLeft:'4px solid #CCFF00'}}>
                                 <div style={{fontWeight:'bold', color:'white', marginBottom:'5px'}}>Vélo • Heure 1</div>
                                 <div style={{color:'#aaa'}}>Routine: Barre + Gel...</div>
                             </div>
                         </div>
                         <div style={{position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center'}}>
                             <button onClick={() => setShowUnlockModal(true)} className="btn-primary" style={{width:'auto', padding:'12px 30px', boxShadow:'0 10px 40px rgba(0,0,0,0.8)', border:'1px solid #CCFF00', animation: 'pulse 2s infinite'}}>DÉBLOQUER MAINTENANT 🔒</button>
                         </div>
                    </div>
                ) : (
                    <div className="timeline-view">
                        {hourlyPlan.length > 0 ? (
                            <div style={{animation:'fadeIn 0.5s ease'}}>
                                {hourlyPlan.map((block, idx) => (
                                    <div key={idx} className="card" style={{
                                        borderLeft:`4px solid ${block.borderColor}`,
                                        background: block.bg,
                                        marginBottom:'15px',
                                        padding:'0'
                                    }}>
                                        <div style={{
                                            padding:'12px 15px', 
                                            borderBottom:'1px solid rgba(255,255,255,0.1)', 
                                            display:'flex', 
                                            justifyContent:'space-between',
                                            alignItems:'center'
                                        }}>
                                            <span style={{fontWeight:'bold', color:'white', fontSize:'15px'}}>{block.title}</span>
                                            <span style={{fontSize:'11px', color: block.color, border:`1px solid ${block.color}`, padding:'2px 6px', borderRadius:'10px'}}>{block.subTitle}</span>
                                        </div>
                                        
                                        <div style={{padding:'10px 15px'}}>
                                            {block.items.map((item:any, i:number) => (
                                                <div key={i} style={{display:'flex', alignItems:'center', gap:'15px', marginBottom:'10px'}}>
                                                    <div style={{
                                                        width:'40px', 
                                                        fontSize:'12px', 
                                                        color:'#888', 
                                                        fontWeight:'bold', 
                                                        textAlign:'right'
                                                    }}>{item.min === 'Vol.' || item.min === 'Mix' || item.min === 'Timing' ? item.min : item.min + ' min'}</div>
                                                    
                                                    <div style={{flex:1, fontSize:'13px', color:'#ddd', display:'flex', alignItems:'center', gap:'8px'}}>
                                                        {item.icon} {item.text}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                <button onClick={handlePrint} className="btn-primary no-print" style={{background:'#333', border:'1px solid #555', color:'white', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', marginTop:'20px'}}>
                                    <Printer size={18}/> Télécharger PDF / Imprimer
                                </button>
                            </div>
                        ) : (
                            <div style={{textAlign:'center', color:'#666', marginTop:'20px'}}>Appuie sur "Recalculer" 👆</div>
                        )}
                    </div>
                )}
            </div>
          </div>
        )}
      </div>

      <div className="navbar">
        <button onClick={() => setActiveTab('checklist')} className={`nav-btn ${activeTab === 'checklist' ? 'active' : ''}`}><CheckCircle size={20} /> Liste</button>
        <button onClick={() => setActiveTab('pacing')} className={`nav-btn ${activeTab === 'pacing' ? 'active' : ''}`}><Timer size={20} /> Allure</button>
        <button onClick={() => setActiveTab('fueling')} className={`nav-btn ${activeTab === 'fueling' ? 'active' : ''}`}><Utensils size={20} /> Nutri</button>
      </div>
    </div>
  );
}