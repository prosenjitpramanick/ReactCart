// // create a h1 element using js


// // const element = React.createElement('h1', { id: 'title' }, "Hello Coder Army");

// // // const element2 = React.createElement('div',null,
// // // React.createElement('h1',null, "Hello"),
// // // React.createElement('h2',null, "hi"));

// // // JSX: javascript XML: Look like HTML
// // // JSX --> React.createElement()

// // const element = { < h1 id = "title" > Hello Coder Army < /h1>}

// // console.log(element);

// // // React.createElement('div', null,
// // //     React.createElement("h1", null, "Hello Coder Army"),
// // //     React.createElement("h2", null, "Kaise ho")
// // // )

// // const element2 = { <div>
// //     <h1> Hell </h1> 
// //     <h2> hi < h2 >  
// //     </ div >
// // }

// // const root = ReactDOM.createRoot(document.getElementById('root'));
// // root.render(element);


// function App(name){

//     return (
//         <h1>Hello Coder Army {name} {10+20}</h1>
//     )
// }

// const root = ReactDOM.createRoot(document.getElementById('root'))

// // root.render(<h1>Hello Coder Army</h1>);|
// // root.render(<App/>);
// // root.render(App());

// // const a = App("Rohit");
// // text/element: Javascript ka expression aap iske andar likh sakte
// // Number, string, true false, null, undefined, array, object

// // Number, string, array => Render honge
// // true false null undefined (render honge lekin kuch display nahi hoga ).
// // object: Error

// // const element = <h1>Hello Coder {}</h1>

// // const age= 10;
// // const element2 = <h1>Hello Coder {age>10?"Adult":"Kid"}</h1>

// // const isLoggedIn = true;
// // const element = <h1>Hello Coder {isLoggedIn?<h2 >Logged In</h2>:<h2> Kindly SignIn</h2>}




// const courses = ["HTML", "CSS", "Javascript", "React"];
// // [<li>HTML</li>,<li>CSS</li>,<li>JavaScript</li>,<li>React</li>]
// const element = (
//     <ul>
//     {courses.map(course=><li>{course}</li>)}
//     </ul>
// )



// // function App(props){
// //     return (
// //        <h1>Hello Coder Army {props.name} {props.age}</h1>
// //     )
// // }

// // // {
// // // name:"Rohit",
// // // age:30
// // // }

// // const element = <App name="Rohit" age={30}></App>

// // const ab = {backgroundColor: "orange", color: "white"}
// // const element = <h1 id="title" className="first" style={ab}>Hello Coder Army</h1>

// const a = App("Prosenjit");
// root.render(a);


function Header({name}){
    return (
        <h1>{name} Indian Election Commission</h1>
    )
}

function Main({user}){
    return (
        <>
            <h2>{user.name}</h2>
            <h3>{user.age > 18? "Ypur are eligible for vote": "Your are not eligible for vote"}</h3>
            <p>Your city is {user.city}</p>
        </>
    )
}

function Footer(){
    return (
        <h3>Thansk for visiting our website</h3>
    )
}

function App(){
    // instead of <div> we can use <></> which is called fragment
    return (
        <>
        <Header name="Electoral"></Header>
        <Main user={{"name":"Rohit","age":30,"city":"Kotdwar"}}></Main>
        <Footer></Footer>
        </>
    )
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);