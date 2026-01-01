"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const image_1 = __importDefault(require("next/image"));
const head_1 = __importDefault(require("next/head"));
const react_1 = __importStar(require("react"));
const EachToDo_1 = __importDefault(require("../components/EachToDo"));
const LoaderWave_1 = __importDefault(require("../components/LoaderWave"));
const Home_module_css_1 = __importDefault(require("../styles/Home.module.css"));
const Home = () => {
    // This is the input field
    const [textInput, setTextInput] = (0, react_1.useState)("");
    // Todo list array which displays the todo items
    const [todoList, setTodoList] = (0, react_1.useState)([]);
    // Loading and Error flags for the template
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [isError, setIsError] = (0, react_1.useState)(false);
    // This is use to animate the input text field
    const [wiggleError, setWiggleError] = (0, react_1.useState)(false);
    const [viewMode, setViewMode] = (0, react_1.useState)("list");
    // Util search query/input check
    /*
    The is a helper util method, that validates the input field via a regex and returns a true or false.
    This also wiggles the text input if the regex doesn't find any match.
    */
    const queryCheckWiggle = () => {
        const result = textInput.match("^\\S.{0,100}$");
        if (result === null) {
            setWiggleError(true);
            return true;
        }
        return false;
    };
    (0, react_1.useEffect)(() => {
        if (!wiggleError) {
            return;
        }
        const timeOut = setTimeout(() => {
            setWiggleError(false);
        }, 500);
        return () => clearTimeout(timeOut);
    }, [wiggleError]);
    // Search query
    /*
    'searchQuery' method takes the state from 'textInput' and send it over to the 'api/items/search' endpoint via a query param 'q'.
    The response is the same as the response from "fetch('/api/items')", an array of TodoItems if successful.
    */
    const searchQuery = () => {
        if (queryCheckWiggle()) {
            return;
        }
        setIsLoading(true);
        fetch(`/api/items/search?q=${encodeURI(textInput)}`, {
            method: "GET",
        })
            .then((response) => response.json())
            .then((data) => {
            setIsLoading(false);
            if (data.result) {
                setViewMode("search");
                setTodoList(data.result);
            }
        });
    };
    // Fetch Todo List
    /*
     'fetchListItems' is the first method that's called when the component is mounted from the useEffect below.
     This sets some of the state like 'isLoading' and 'isError' before it fetches for data from the endpoint defined under 'pages/api/items/index'.
     The api endpoint returns a json with the key 'result' and a status 200 if successful or returns a status 500 along with the 'error' key.
     If the 'result' key is present we safely set the 'todoList'.
    */
    const fetchListItems = () => {
        setIsLoading(true);
        setIsError(false);
        fetch("/api/items")
            .then((response) => response.json())
            .then((data) => {
            setIsLoading(false);
            if (data.result) {
                setViewMode("list");
                setTodoList(data.result);
            }
            else {
                setIsError(true);
            }
        })
            .catch(() => {
            setIsLoading(false);
            setIsError(true);
        });
    };
    // Load the initial list of todo-items
    (0, react_1.useEffect)(() => {
        fetchListItems();
    }, []);
    // Add a new todo-item
    /*
    'addToDoItem' takes the 'textInput' state, creates a 'TodoItem' & converts it to a JSON.
    Sends it over as body payload to the api endpoint; which is how the api expects and is defined in 'pages/api/items' 'POST' switch.
    */
    const addToDoItem = () => {
        if (queryCheckWiggle()) {
            return;
        }
        setIsLoading(true);
        fetch("/api/items", {
            method: "POST",
            body: JSON.stringify({ text: textInput, completed: false }),
        }).then(() => {
            setIsLoading(false);
            setTextInput("");
            fetchListItems();
        });
    };
    // Delete Todo-item
    /*
    'deleteTodoItem' requires an id value of the TodoItem. When the user presses the 'delete'(cross) button from a TodoItem, this method is invoked.
    It calls the endpoint 'api/item/<id>' with the 'DELETE' method. Read the method 'handleDelete' under pages/api/item/[id]' to learn more how the api handles deletion.
    */
    const deleteTodoItem = (id) => {
        setIsLoading(true);
        fetch("/api/item/" + id, {
            method: "DELETE",
        }).then(() => {
            setIsLoading(false);
            if (viewMode === "list") {
                fetchListItems();
            }
            else {
                searchQuery();
            }
        });
    };
    // Update Todo-item (mark complete/incomplete)
    /*
    'updateTodoItem' takes the TodoItem object, inverts the 'completed' boolean and calls the same endpoint as 'deletion' but with a different method 'PUT'.
    Navigate to 'api/item/[id]' and read more how the api handles updates under the 'handlePut' method.
    */
    const updateTodoItem = (item) => {
        item.completed = !item.completed;
        setIsLoading(true);
        fetch("/api/item/" + item.id, {
            method: "PUT",
            body: JSON.stringify(item),
        }).then(() => {
            setIsLoading(false);
            if (viewMode === "list") {
                fetchListItems();
            }
            else {
                searchQuery();
            }
        });
    };
    return (<div>
      <head_1.default>
        <title>Todo App using Next.js + Tigris</title>
        <meta name="description" content="Tigris app tutorial"/>
      </head_1.default>

      <div className={Home_module_css_1.default.container}>
        <h2>Sample Todo app using Next.js and Tigris</h2>

        {/* Search Header */}
        <div className={Home_module_css_1.default.searchHeader}>
          <input className={`${Home_module_css_1.default.searchInput} ${wiggleError ? Home_module_css_1.default.invalid : ""}`} value={textInput} onChange={(e) => {
            setWiggleError(false);
            setTextInput(e.target.value);
        }} placeholder="Type an item to add or search"/>
          <button onClick={addToDoItem}>Add</button>
          <button onClick={searchQuery}>Search</button>
        </div>

        {/* Results section */}
        <div className={Home_module_css_1.default.results}>
          {/* Loader, Errors and Back to List mode */}
          {isError && (<p className={Home_module_css_1.default.errorText}>Something went wrong.. </p>)}
          {isLoading && <LoaderWave_1.default />}
          {viewMode === "search" && (<button className={Home_module_css_1.default.clearSearch} onClick={() => {
                setTextInput("");
                fetchListItems();
            }}>
              Go back to list
            </button>)}

          {/* Todo Item List */}
          {todoList.length < 1 ? (<p className={Home_module_css_1.default.noItems}>
              {viewMode === "search"
                ? "No items found.. "
                : "Add a todo by typing in the field above and hit Add!"}
            </p>) : (<ul>
              {todoList.map((each) => {
                return (<EachToDo_1.default key={each.id} toDoItem={each} deleteHandler={deleteTodoItem} updateHandler={updateTodoItem}/>);
            })}
            </ul>)}
        </div>

        <a href="https://tigrisdata.com/">
          <image_1.default src="/tigris_logo.svg" alt="Tigris Logo" width={100} height={100}/>
        </a>
      </div>
    </div>);
};
exports.default = Home;
