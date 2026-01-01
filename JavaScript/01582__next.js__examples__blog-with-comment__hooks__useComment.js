"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = useComments;
const react_1 = require("react");
const swr_1 = __importDefault(require("swr"));
const auth0_react_1 = require("@auth0/auth0-react");
const fetcher = (url) => fetch(url).then((res) => {
    if (res.ok) {
        return res.json();
    }
    throw new Error(`${res.status} ${res.statusText} while fetching: ${url}`);
});
function useComments() {
    const { getAccessTokenSilently } = (0, auth0_react_1.useAuth0)();
    const [text, setText] = (0, react_1.useState)("");
    const { data: comments, mutate } = (0, swr_1.default)("/api/comment", fetcher, { fallbackData: [] });
    const onSubmit = async (e) => {
        e.preventDefault();
        const token = await getAccessTokenSilently();
        try {
            await fetch("/api/comment", {
                method: "POST",
                body: JSON.stringify({ text }),
                headers: {
                    Authorization: token,
                    "Content-Type": "application/json",
                },
            });
            setText("");
            await mutate();
        }
        catch (err) {
            console.log(err);
        }
    };
    const onDelete = async (comment) => {
        const token = await getAccessTokenSilently();
        try {
            await fetch("/api/comment", {
                method: "DELETE",
                body: JSON.stringify({ comment }),
                headers: {
                    Authorization: token,
                    "Content-Type": "application/json",
                },
            });
            await mutate();
        }
        catch (err) {
            console.log(err);
        }
    };
    return { text, setText, comments, onSubmit, onDelete };
}
