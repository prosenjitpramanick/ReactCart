import { useState } from "react";

function App(){

  // ---------------------------------------------------------------------------------
  // Traditional method update DOM manually
  // ---------------------------------------------------------------------------------
  // function increaseNumber(){
  //   count++;
  //   // console.log(count);
  //   const para = document.querySelector('p');
  //   para.textContent = `Counter: ${count}`;
  //   const button = document.querySelector('button');
  //   button.textContent = `Increment: ${count}`;
  // }


  // ---------------------------------------------------------------------------------
  // # setCount function re-renders the component and updates the DOM automatically
  // ---------------------------------------------------------------------------------

  // ---------------------------------------------------------------------------------
  // Method 1) Use Let
  // ---------------------------------------------------------------------------------
  // let [count, setCount] = useState(0);
  
  // function increaseNumber(){
    //   count++;
  //   setCount(count);
  // }


  
  // ---------------------------------------------------------------------------------
    // Method 2) Use Const
  // ---------------------------------------------------------------------------------
  const [count, setCount] = useState(0);
  
  function increaseNumber(){
    setCount(count+1);
  }

  return (
    <>
      <p>Count is {count}</p> 
      <button onClick={increaseNumber}>Count is {count}</button> 
    </>
  )
}

export default App;