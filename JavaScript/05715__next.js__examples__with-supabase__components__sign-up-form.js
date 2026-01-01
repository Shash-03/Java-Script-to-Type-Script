"use client";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SignUpForm = SignUpForm;
const utils_1 = require("@/lib/utils");
const client_1 = require("@/lib/supabase/client");
const button_1 = require("@/components/ui/button");
const card_1 = require("@/components/ui/card");
const input_1 = require("@/components/ui/input");
const label_1 = require("@/components/ui/label");
const link_1 = __importDefault(require("next/link"));
const navigation_1 = require("next/navigation");
const react_1 = require("react");
function SignUpForm({ className, ...props }) {
    const [email, setEmail] = (0, react_1.useState)("");
    const [password, setPassword] = (0, react_1.useState)("");
    const [repeatPassword, setRepeatPassword] = (0, react_1.useState)("");
    const [error, setError] = (0, react_1.useState)(null);
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const router = (0, navigation_1.useRouter)();
    const handleSignUp = async (e) => {
        e.preventDefault();
        const supabase = (0, client_1.createClient)();
        setIsLoading(true);
        setError(null);
        if (password !== repeatPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }
        try {
            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/protected`,
                },
            });
            if (error)
                throw error;
            router.push("/auth/sign-up-success");
        }
        catch (error) {
            setError(error instanceof Error ? error.message : "An error occurred");
        }
        finally {
            setIsLoading(false);
        }
    };
    return (<div className={(0, utils_1.cn)("flex flex-col gap-6", className)} {...props}>
      <card_1.Card>
        <card_1.CardHeader>
          <card_1.CardTitle className="text-2xl">Sign up</card_1.CardTitle>
          <card_1.CardDescription>Create a new account</card_1.CardDescription>
        </card_1.CardHeader>
        <card_1.CardContent>
          <form onSubmit={handleSignUp}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <label_1.Label htmlFor="email">Email</label_1.Label>
                <input_1.Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)}/>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <label_1.Label htmlFor="password">Password</label_1.Label>
                </div>
                <input_1.Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}/>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <label_1.Label htmlFor="repeat-password">Repeat Password</label_1.Label>
                </div>
                <input_1.Input id="repeat-password" type="password" required value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)}/>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button_1.Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Creating an account..." : "Sign up"}
              </button_1.Button>
            </div>
            <div className="mt-4 text-center text-sm">
              Already have an account?{" "}
              <link_1.default href="/auth/login" className="underline underline-offset-4">
                Login
              </link_1.default>
            </div>
          </form>
        </card_1.CardContent>
      </card_1.Card>
    </div>);
}
