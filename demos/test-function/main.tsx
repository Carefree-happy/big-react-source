import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
console.log('【引入的 React】', React);
console.log('【useState】', useState);
console.log('【类型】', typeof useState);
function App() {
	const [num, setNum] = useState(1);

	window.setNum = setNum;

	return num === 3 ? <div>{num}</div> : <Child />;
}

function Child() {
	return <span>big-react</span>;
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<App />);
