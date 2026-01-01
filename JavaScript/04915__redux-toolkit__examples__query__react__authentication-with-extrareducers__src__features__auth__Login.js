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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Login = void 0;
const react_1 = require("@chakra-ui/react");
const React = __importStar(require("react"));
const react_redux_1 = require("react-redux");
const react_router_dom_1 = require("react-router-dom");
const auth_1 = require("../../app/services/auth");
const ProtectedComponent_1 = require("./ProtectedComponent");
function PasswordInput({ name, onChange, }) {
    const [show, setShow] = React.useState(false);
    const handleClick = () => setShow(!show);
    return (<react_1.InputGroup size="md">
      <react_1.Input pr="4.5rem" type={show ? 'text' : 'password'} placeholder="Enter password" name={name} onChange={onChange}/>
      <react_1.InputRightElement width="4.5rem">
        <react_1.Button h="1.75rem" size="sm" onClick={handleClick}>
          {show ? 'Hide' : 'Show'}
        </react_1.Button>
      </react_1.InputRightElement>
    </react_1.InputGroup>);
}
const Login = () => {
    const dispatch = (0, react_redux_1.useDispatch)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    const toast = (0, react_1.useToast)();
    const [formState, setFormState] = React.useState({
        username: '',
        password: '',
    });
    const [login, { isLoading }] = (0, auth_1.useLoginMutation)();
    const handleChange = ({ target: { name, value }, }) => setFormState((prev) => ({ ...prev, [name]: value }));
    return (<react_1.Center h="500px">
      <react_1.VStack spacing="4">
        <react_1.Box>Hint: enter anything, or leave it blank and hit login</react_1.Box>
        <react_1.InputGroup>
          <react_1.Input onChange={handleChange} name="username" type="text" placeholder="Email"/>
        </react_1.InputGroup>

        <react_1.InputGroup>
          <PasswordInput onChange={handleChange} name="password"/>
        </react_1.InputGroup>
        <react_1.Button width="100%" onClick={async () => {
            try {
                await login(formState).unwrap();
                // Being that the result is handled in extraReducers in authSlice,
                // we know that we're authenticated after this, so the user
                // and token will be present in the store
                navigate('/');
            }
            catch (err) {
                toast({
                    status: 'error',
                    title: 'Error',
                    description: 'Oh no, there was an error!',
                    isClosable: true,
                });
            }
        }} colorScheme="green" isLoading={isLoading}>
          Login
        </react_1.Button>
        <react_1.Divider />
        <ProtectedComponent_1.ProtectedComponent />
      </react_1.VStack>
    </react_1.Center>);
};
exports.Login = Login;
exports.default = exports.Login;
