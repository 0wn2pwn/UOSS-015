import { useEffect, useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';

function App() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api')
      .then((res) => res.text())
      .then((data) => setMessage(data))
      .catch((err) => console.error('Failed to fetch:', err));
  }, []);

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gray-950">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="flex justify-center gap-8 mb-8">
          <a href="https://vite.dev" target="_blank" rel="noreferrer">
            <img
              src={viteLogo}
              className="h-24 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa]"
              alt="Vite logo"
            />
          </a>
          <a href="https://react.dev" target="_blank" rel="noreferrer">
            <img
              src={reactLogo}
              className="h-24 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#61dafbaa] animate-spin hover:animate-spin"
              style={{ animationDuration: '20s' }}
              alt="React logo"
            />
          </a>
        </div>
        <h1 className="text-5xl font-bold mb-6">Vite + React</h1>
        <div className="p-8 border border-gray-600 rounded-lg bg-gray-900">
          <button
            onClick={() => setCount((count) => count + 1)}
            className="px-6 py-3 mb-4 bg-gray-800 border border-transparent rounded-lg font-semibold cursor-pointer transition-all duration-300 hover:border-gray-600"
          >
            count is {count}
          </button>
          <p className="text-gray-300">
            Edit{' '}
            <code className="bg-gray-800 px-2 py-1 rounded">src/App.tsx</code>{' '}
            and save to test HMR
          </p>
        </div>
        <p className="text-gray-500 mt-8">
          Click on the Vite and React logos to learn more
        </p>

        {message && (
          <div className="mt-4 p-4 bg-green-900/20 border border-green-500 rounded-lg">
            {' '}
            <p className="text-green-400">
              Congrats, you have a message from the server: {message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
