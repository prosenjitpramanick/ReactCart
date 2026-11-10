// create a h1 element using js


const React = {
    createElement: function(type, props, children) {
        return {
            type: type,
            props: {
                ...props,
                children: children
            }
        }
    }
}

// const reactElement = {
//     type: 'h1',
//     props: {
//         className: "element",
//         id: "first",
//         style: { fontSize: "30px", backgroundColor: "orange", color: "white" },
//         children: "Hello Coder Army"
//     }
// }

const ReactDOM = {
    render: function(reactElement, root) {

        root.innerHTML = ''; // Clear the root element before rendering

        const element = document.createElement(reactElement.type);

        const { props } = reactElement;

        for (const key in props) {
            if (key === 'style') {
                Object.assign(element.style, props.style);
            } else if (key === 'children') {
                element.textContent = props[key];
            } else {
                element[key] = props[key];
            }
        }
    }
}

const element1 = React.createElement("h1", { className: "element", id: "first", style: { fontSize: "30px", backgroundColor: "orange", color: "white" } }, "Hello Coder Arg");
const element2 = React.createElement("h1", { className: "element", id: "first", style: { fontSize: "30px", backgroundColor: "orange", color: "white" } }, "Hello Coder Arg");
// const root = document.getElementById('root');
// ReactDOM.render(element1, root);

const div = React.createElement('div', null, element1, element2, "Hello Coders");

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(div);