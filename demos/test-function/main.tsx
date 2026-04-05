import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
console.log('【引入的 React】', React);
console.log('【useState】', useState);
console.log('【类型】', typeof useState);
function App() {
	let [count] = useState(100);
	return <div>{count}</div>;
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<App />);
