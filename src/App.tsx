import { useState } from 'react';
import './App.css';
import { Complex } from './complex';
import { multiplyMatrixVector } from './matrix';
import Scene from './Scene';
import BlockSphere from './BlochSphere';  
import { applyCNOT, initializeState, applySingleQubitGate } from './gates';
import { DndContext, useDraggable, type DragEndEvent, DragOverlay } from '@dnd-kit/core';
import { MOLECULES } from './molecules';

function DraggableGate({ id, children }: {id: string, children: React.ReactNode}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id });
  return (
    <div 
      ref={setNodeRef} 
      style={{ opacity: isDragging ? 0 : 1, cursor: 'grab', transition: isDragging ? 'none' : 'opacity 0.1s ease' }} 
      {...listeners} 
      {...attributes}
    >
      {children}
    </div>
  );
}

export default function App() {
  const [qubitState, setQubitState] = useState<Complex[]>([new Complex(1, 0), new Complex(0, 0)]);
  const [statusText, setStatustext] = useState("Ожидание команды");
  const [numQubits, setNumQubits] = useState(2);
  const [multiQubitState, setMultiQubitState] = useState<Complex[]>(initializeState(2));
  const [appMode, setAppMode] = useState<'sandbox' | 'molecule' | 'finance' | 'crypto' | 'ai'>('sandbox');
  const [gateHistory, setGateHistory] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleApplyH = () => {
    const val = 1/Math.sqrt(2);
    const H_matrix = [
      [new Complex(val, 0), new Complex(val, 0)],
      [new Complex(val, 0), new Complex(-val, 0)]
    ];
    setQubitState(prev => multiplyMatrixVector(H_matrix, prev));
    setStatustext("Применён гейт H (Суперпозиция)");
    setGateHistory(prev => [...prev, 'h']);
  };

  const handleApplyX = () => {
    const X_matrix = [
      [new Complex(0, 0), new Complex(1, 0)],
      [new Complex(1, 0), new Complex(0, 0)]
    ];
    setQubitState(prev => multiplyMatrixVector(X_matrix, prev));
    setStatustext("Применён гейт X (Переворот)");
    setGateHistory(prev => [...prev, 'x']);
  };

  const handleApplyZ = () => {
    const Z_matrix = [
      [new Complex(1, 0), new Complex(0, 0)],
      [new Complex(0, 0), new Complex(-1, 0)]
    ];
    setQubitState(prev => multiplyMatrixVector(Z_matrix, prev));
    setStatustext("Применён гейт Z (Сдвиг фазы)");
    setGateHistory(prev => [...prev, 'z']);
  };

  const handleApplyCNOT = () => {
    const newState = applyCNOT(multiQubitState, numQubits, 0, 1);
    setMultiQubitState(newState);
    setStatustext(`Применён гейт CNOT (кубит 0 -> кубит 1, всего кубитов : ${numQubits})`);
    setGateHistory([...gateHistory, 'cx']);
  };

  const handleReset = () => {
    setQubitState([new Complex(1, 0), new Complex(0, 0)]);
    setMultiQubitState(initializeState(numQubits));
    setGateHistory([]);
    setStatustext("Система сброшена. Ожидание команды.");
  };

  const handleMeasure = () => {
    const random = Math.random();
    let cumulative = 0;
    let selectedIndex = 0;
    for (let i = 0; i<allProbabilities.length; i++) {
      cumulative+=allProbabilities[i];
      if (random < cumulative) {
        selectedIndex = i;
        break;
      }
    }
    const newState = Array(allProbabilities.length).fill(null).map(() => new Complex(0, 0));
    newState[selectedIndex] = new Complex(1, 0);
    setMultiQubitState(newState);
    const binaryResult = selectedIndex.toString(2).padStart(numQubits, '0');
    setStatustext(`Измерение: выпало состояние |${binaryResult}⟩ (Коллапс)`);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const gateType = active.id as string;
    const targetQubit = over.id as string;
    const qubitIndex = targetQubit === 'qubit-0' ? 0 : 1;
    const val = 1/Math.sqrt(2);
    const H_matrix = [
      [new Complex(val, 0), new Complex(val, 0)],
      [new Complex(val, 0), new Complex(-val, 0)]
    ];
    const X_matrix = [
      [new Complex(0, 0), new Complex(1, 0)],
      [new Complex(1, 0), new Complex(0, 0)]
    ];
    const Z_matrix = [
      [new Complex(1, 0), new Complex(0, 0)],
      [new Complex(0, 0), new Complex(-1, 0)]
    ];
    let matrix;
    if (gateType === 'h') matrix=H_matrix;
    if (gateType === 'x') matrix=X_matrix;
    if (gateType === 'z') matrix=Z_matrix;
    if (matrix) {
      setMultiQubitState(prev => applySingleQubitGate(prev, numQubits, qubitIndex, matrix));
      setStatustext(`Гейт ${gateType.toUpperCase()} применён к кубиту ${qubitIndex}`);
      setGateHistory(prev =>  [...prev, gateType]);
    }
  };

  const allProbabilities = multiQubitState.map(complex => complex.square());
  const qubitProbabilities = Array.from({ length: numQubits }).map((_, qIndex) => {
    let prob = 0;
    for (let i = 0; i<allProbabilities.length; i++) {
      if (((i >> qIndex) & 1) === 0) {
        prob+=allProbabilities[i];
      }
    }
    return prob;
  }); 

  const angle = 180 - (qubitProbabilities[0] || 0)*180;

  const exportToQASM = () =>{
    let qasm = `OPENQASM 2.0;\ninclude "qelib1.inc";\n\nqreg q[${numQubits}];\ncreg c[${numQubits}];\n\n`;
    gateHistory.forEach(gate => {
      if (gate === 'h') qasm += 'h q[0];\n';
      if (gate === 'x') qasm += 'x q[0];\n';
      if (gate === 'z') qasm += 'z q[0];\n';
      if (gate === 'cx') qasm += 'cx q[0], q[1];\n';
    });
    qasm += '\nmeasure q -> c;\n';
    const blob = new Blob([qasm], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'entangle_circuit.qasm';
    a.click();
    URL.revokeObjectURL(url);
    setStatustext("Схема экспортирована в QASM!");
  };

  return (
    <DndContext 
    onDragEnd={(event) => {
      handleDragEnd(event);
      setActiveId(null);
    }}
    onDragStart={(event) => {
      setActiveId(event.active.id as string);
    }}    
    >
    <div className="app-container">

      <div className="sidebar">
        <h2>Гейты</h2>
        <DraggableGate id="h">
        <div className="gate-box cyan-border" title="Гейт Адамара: создает суперпозицию">
          <span className="gate-letter cyan-text">H</span>
        </div>
        </DraggableGate>
        <DraggableGate id="x">
        <div className="gate-box magenta-border" title="Гейт X (NOT): переворачивает кубит (0 -> 1, 1 -> 0)">
          <span className="gate-letter magenta-text">X</span>
        </div>
        </DraggableGate>
        <DraggableGate id="z">
        <div className="gate-box purple-border" title="Гейт Z: меняет фазу кубита">
          <span className="gate-letter purple-text">Z</span>
        </div>
        </DraggableGate>
        <div className="gate-box white-border" onClick={handleApplyCNOT} title="CNOT: запутывает два кубита">
          <span className="gate-letter white-text">C</span>
        </div>
        <div className="gate-box" onClick={handleMeasure} title="Измерение: коллапс волновой функции" style={{ borderColor: '#ffaa00', background: 'rgba(255, 170, 0, 0.1)', height: '60px' }}>
          <span className="gate-letter" style={{ color: '#ffaa00', fontSize: '12px', textAlign: 'center' }}>ИЗМЕРИТЬ</span>
        </div>  
        <div 
        className="gate-box"
        onClick={exportToQASM}
        style={{ borderColor: '#00ff88', background: 'rgba(0, 255, 136, 0.1)', height: '50px', marginTop: 'auto' }}
        >
          <span className="gate-letter" style={{ color: '#00ff88', fontSize: '11px', textAlign: 'center' }}>ЭКСПОРТ QASM</span>
        </div>
        {appMode !== 'sandbox' && (
          <div 
          className="gate-box"
          onClick={() => alert("Сделай бэк и отправка в IBM будет работать")}
          style={{ borderColor: '#ff00ff', background: 'rgba(255, 0, 255, 0.1)', height: '50px' }}
          >
            <span className="gate-letter" style={{ color: '#ff00ff', fontSize: '11px', textAlign: 'center' }}>ОТПРАВИТЬ В IBM</span>
          </div>
        )}
        <div className="gate-box reset-border" onClick={handleReset} style={{ height:'50px'}}>
          <span className="gate-letter reset-text" style={{ fontSize: '18px', fontWeight: 'bold'}}>СБРОС</span>
        </div>
      </div>

      <div className="main-scene">
        <h1 className="logo">ENTANGLE</h1>
        {appMode === 'sandbox' && (
        <div className="top-bar">
          <span className="top-bar-label">Количество кубитов: </span>
          <div className="qubit-selector">
          {[2, 3, 4, 5, 6].map(n => (
            <button 
            key={n}
            className={numQubits === n ? 'active' : ''}
            onClick={() => {
              setNumQubits(n);
              setMultiQubitState(initializeState(n));
              setStatustext(`Система из ${n} кубитов. Ожидание.`)
            }}
            >
            {n}
            </button>
          ))}
          </div>  
        </div>
        )}
        
        <div className="graph-area">
          <Scene 
          qubitState={qubitState} 
          isEntangled={statusText.includes("CNOT")} 
          numQubits={numQubits}
          qubitProbabilities={qubitProbabilities}
          />
        </div>

        <div className="status-panel">
          <p><span className="cyan-text">Система:</span> {statusText}</p>
        </div>
      </div>

      <div className="data-panel">
        <div className="mode-selector">
          <label>Режим:</label>
          <select value={appMode} onChange={(e) => setAppMode(e.target.value as any)}>
            <option value="sandbox">Песочница</option>
            <option value="molecule">Симуляция молекул</option>
            <option value="finance">Оптимизация (Финансы)</option>
            <option value="crypto">Криптография</option>
            <option value="ai">Квантовый ИИ</option>
            </select>
        </div>
        {appMode === 'molecule' && (
          <div className="molecule-panel">
            <h4>Выберите молекулу:</h4>
            <select 
            className="molecule-select"
            onChange={(e) => {
              const mol = MOLECULES.find(m => m.id === e.target.value);
              if (!mol) return;
              setNumQubits(mol.qubits);
              let newState = initializeState(mol.qubits);
              mol.gates.forEach(gate => {
                const val = 1/Math.sqrt(2);
                const H_matrix = [
                  [new Complex(val, 0), new Complex(val, 0)], 
                  [new Complex(val, 0), new Complex(-val, 0)]
                ];
                const X_matrix = [
                  [new Complex(0, 0), new Complex(1, 0)], 
                  [new Complex(1, 0), new Complex(0, 0)]
                ];
                const Z_matrix = [
                  [new Complex(1, 0), new Complex(0, 0)], 
                  [new Complex(0, 0), new Complex(-1, 0)]
                ];
                let matrix;
                if (gate === 'h') newState = applySingleQubitGate(newState, mol.qubits, 0, H_matrix);
                if (gate === 'x') newState = applySingleQubitGate(newState, mol.qubits, 0, X_matrix);
                if (gate === 'z') newState = applySingleQubitGate(newState, mol.qubits, 0, Z_matrix);
                if (gate === 'cx') newState = applyCNOT(newState, mol.qubits, 0, 1);
                if (matrix) {
                  newState = applySingleQubitGate(newState, mol.qubits, 0, matrix);
                }
              });
              setMultiQubitState(newState);
              setStatustext(`Загружена схема для ${mol.formula}. Эталонная энергия: ${mol.energy}`);
            }}
            >
              <option value="">-- Выберите --</option>
              {MOLECULES.map(mol => (
                <option key={mol.id} value={mol.id}>
                  {mol.formula} ({mol.qubits} кубитов)
                </option>
              ))}
            </select>
            <p style={{ marginTop: '10px', fontSize: '12px', color: '#888'}}>
              Схема VQE загрузится автоматически. Проверьте вероятности.
            </p>
          </div> 
        )}
          
        <h3>Сфера Блоха</h3>
        <BlockSphere angle={angle} />

        <h3>Вероятности</h3>
        <div className="chart-mockup" style={{ gap: '8px', overflowX: 'hidden' }}>
          {(() => { 
            const statesWithProbs = allProbabilities.map((prob, index) => ({
              state: index.toString(2).padStart(numQubits, '0'),
              prob: prob
            }));
            statesWithProbs.sort((a, b) => b.prob - a.prob);
            const maxBars = 4;
            const isTooMany = numQubits > 2;
            let displayStates = isTooMany ? statesWithProbs.slice(0, maxBars) : statesWithProbs;
            if (isTooMany && statesWithProbs.length > maxBars) {
              const othersProb = statesWithProbs.slice(maxBars).reduce((sum, item) => sum+item.prob, 0);
              if (othersProb > 0.0001) {
                displayStates.push({ state: '...', prob: othersProb });
              }
            }

            return displayStates.map((item, i) => {
              const percent = item.prob*100;
              const isTop1 = i === 0;
              const color = isTop1 ? '#ffaa00' : (i % 2 === 0 ? '#00ffff' : '#ff00ff');
            return (
              <div className="bar-container" key={i} style={{ minWidth: '40px' }}>
                <div 
                className="chart-bar"
                style={{
                  height: `${Math.max(percent, 2)}%`,
                  background: color,
                  boxShadow: `0 0 10px ${color}`,
                  transition: 'height 0.3s ease'
                }}  
                > </div>
                <span className="bar-label" style={{ fontSize: '10px', marginTop: '5px' }}>|{item.state}⟩</span>
              </div>
            );
          });
        })()}
        </div>
      </div>
    </div>
    <DragOverlay dropAnimation={null} style={{ display: activeId ? 'block' : 'none'}}>
      {activeId ? (
        <div 
        className={`gate-box ${
          activeId === 'h' ? 'cyan-border' :
          activeId === 'x' ? 'magenta-border' : 'purple-border'
        }`}
        style={{ opacity: 0.9, transform: 'scale(1.1)', cursor: 'grabbing', background: '#05050A' }}
        >
          <span
          className={`gate-letter ${
            activeId === 'h' ? 'cyan-text' :
            activeId === 'x' ? 'magenta-text' : 'purple-text'
          }`}
          >
            {activeId.toUpperCase()}
          </span>
        </div>
        ) : null}
    </DragOverlay>
    </DndContext>
  );
}