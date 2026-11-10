import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'

import './App.css'
import { useEffect } from 'react';

function App() {

  const [user, setUsers] = useState([])

  useEffect(() => {

    async function GithubProfile() {
      const response = await fetch("https://api.github.com/users");
      const data = await response.json();

      console.log(data);
      setUsers(data);
    }

    GithubProfile();

  },[])



  return (
    <>
    <h1>Github User</h1>
    <div style={{display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap"}}>
      {user.map((user) => (
        <div key={user.id} style={{margin: "10px", padding: "10px", border: "1px solid #ccc", borderRadius: "5px"}}>
          <img src={user.avatar_url} alt={user.login} style={{width: "100px", height: "100px", borderRadius: "50%"}} />
          <h3>{user.login}</h3>
          <a href={user.html_url} target="_blank" rel="noopener noreferrer">View Profile</a>
        </div>
      ))}
    </div>
    </>
  )
}

export default App
