import { useState } from "react";
import Login from "./components/Login";
import Home from "./pages/Home";
import "./App.css";

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("currentUser");

    if (savedUser) {
      return JSON.parse(savedUser);
    }

    return null;
  });

  function handleLogin(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);
  }

  function handleLogout() {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Home
      user={currentUser}
      onLogout={handleLogout}
    />
  );
}

export default App;