import logoWe from './logo-we.svg';
import logoTm from './logo-tm.svg';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logoWe} className="App-logo" alt="logo" />
        <img src={logoTm} className="App-logo" alt="logo" />
      </header>
    </div>
  );
}

export default App;
