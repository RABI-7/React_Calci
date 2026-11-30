import Calculator from './components/Calculator.jsx';
import './App.css';

export default function App() {
  return (
    <main className="app-shell">
      <div className="app-ambient app-ambient--top" aria-hidden="true" />
      <div className="app-ambient app-ambient--bottom" aria-hidden="true" />

      <div className="app-content">
        <Calculator />
        <p className="keyboard-hint" aria-label="Keyboard shortcuts">
          <span>0–9</span>
          <span>+ − * /</span>
          <span>Enter =</span>
          <span>Backspace DEL</span>
          <span>Esc AC</span>
        </p>
      </div>
    </main>
  );
}
