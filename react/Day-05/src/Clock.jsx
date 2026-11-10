import { useState, useEffect } from 'react';

function Clock() {

    const [time, setTime] = useState(new Date().toLocaleTimeString());
    const [show, showTime] = useState(true);

    // --------------------------------------------------------
    // run multiple times
    // --------------------------------------------------------

    // setInterval(() => {
    //     setTime(new Date().toLocaleTimeString());
    //     console.log("Time updated:", new Date().toLocaleTimeString());
    // }, 1000);

    useEffect(() => {

        if(!show) { 
            console.log("Clock is hidden");
            return; 
        }
        
        // setInterval(() => {
        //     setTime(new Date().toLocaleTimeString());
        //     console.log("Time") ; //  updated:", new Date().toLocaleTimeString());
        // }, 1000);
        
        const intervalId = setInterval(() => {
            setTime(new Date().toLocaleTimeString());
            console.log("Time") ; 

        }, 1000);


        // --------------------------------------------------------
        // following callback function will be called when the component is unmounted 
        // or when the dependencies change  
        // here when the show state changes, 
        // the interval will be cleared and a new interval will be set up

        return () => clearInterval(intervalId);
        // --------------------------------------------------------


    }, [show]);    // <== injected dependemncy array to run the useEffect only when the show state changes

    return (
        <>
        <button onClick={() => showTime(!show)}>{ show ? "hide" : "show" }</button>
        {
            show && <h1>Current Time: {time}</h1>

        }
        </>
    );
}

export default Clock;