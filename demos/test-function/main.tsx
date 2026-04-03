import React from 'react';
import ReactDOM from 'react-dom/client';

function Child() {
	return <span>世界☄️☄️真大</span>;
}

function App() {
	return (
		<div>
			<Child />
		</div>
	);
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
