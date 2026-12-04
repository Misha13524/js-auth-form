import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LoginForm } from './LoginForm';
import './styles.css';

function App() {
  return (
    <>
      <header>
        <p>Учебный проект по JavaScript</p>
      </header>
      <main>
        <h1>Вход в аккаунт</h1>
        <LoginForm />
      </main>
      <footer>
        <p>Самостоятельная работа по курсу «Разработка на JS»</p>
      </footer>
    </>
  );
}

const root = document.getElementById('root');

if (!root) {
  throw new Error('В разметке отсутствует элемент #root');
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
