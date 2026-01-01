"use client";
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
exports.default = ElementsForm;
const React = __importStar(require("react"));
const react_stripe_js_1 = require("@stripe/react-stripe-js");
const CustomDonationInput_1 = __importDefault(require("./CustomDonationInput"));
const StripeTestCards_1 = __importDefault(require("./StripeTestCards"));
const stripe_helpers_1 = require("@/utils/stripe-helpers");
const config = __importStar(require("@/config"));
const get_stripejs_1 = __importDefault(require("@/utils/get-stripejs"));
const stripe_1 = require("@/actions/stripe");
function CheckoutForm() {
    const [input, setInput] = React.useState({
        customDonation: Math.round(config.MAX_AMOUNT / config.AMOUNT_STEP),
        cardholderName: "",
    });
    const [paymentType, setPaymentType] = React.useState("");
    const [payment, setPayment] = React.useState({ status: "initial" });
    const [errorMessage, setErrorMessage] = React.useState("");
    const stripe = (0, react_stripe_js_1.useStripe)();
    const elements = (0, react_stripe_js_1.useElements)();
    const PaymentStatus = ({ status }) => {
        switch (status) {
            case "processing":
            case "requires_payment_method":
            case "requires_confirmation":
                return <h2>Processing...</h2>;
            case "requires_action":
                return <h2>Authenticating...</h2>;
            case "succeeded":
                return <h2>Payment Succeeded 🥳</h2>;
            case "error":
                return (<>
            <h2>Error 😭</h2>
            <p className="error-message">{errorMessage}</p>
          </>);
            default:
                return null;
        }
    };
    const handleInputChange = (e) => {
        setInput({
            ...input,
            [e.currentTarget.name]: e.currentTarget.value,
        });
        elements?.update({ amount: input.customDonation * 100 });
    };
    const handleSubmit = async (e) => {
        try {
            e.preventDefault();
            // Abort if form isn't valid
            if (!e.currentTarget.reportValidity())
                return;
            if (!elements || !stripe)
                return;
            setPayment({ status: "processing" });
            const { error: submitError } = await elements.submit();
            if (submitError) {
                setPayment({ status: "error" });
                setErrorMessage(submitError.message ?? "An unknown error occurred");
                return;
            }
            // Create a PaymentIntent with the specified amount.
            const { client_secret: clientSecret } = await (0, stripe_1.createPaymentIntent)(new FormData(e.target));
            // Use your card Element with other Stripe.js APIs
            const { error: confirmError } = await stripe.confirmPayment({
                elements,
                clientSecret,
                confirmParams: {
                    return_url: `${window.location.origin}/donate-with-elements/result`,
                    payment_method_data: {
                        billing_details: {
                            name: input.cardholderName,
                        },
                    },
                },
            });
            if (confirmError) {
                setPayment({ status: "error" });
                setErrorMessage(confirmError.message ?? "An unknown error occurred");
            }
        }
        catch (err) {
            const { message } = err;
            setPayment({ status: "error" });
            setErrorMessage(message ?? "An unknown error occurred");
        }
    };
    return (<>
      <form onSubmit={handleSubmit}>
        <CustomDonationInput_1.default className="elements-style" name="customDonation" value={input.customDonation} min={config.MIN_AMOUNT} max={config.MAX_AMOUNT} step={config.AMOUNT_STEP} currency={config.CURRENCY} onChange={handleInputChange}/>
        <StripeTestCards_1.default />
        <fieldset className="elements-style">
          <legend>Your payment details:</legend>
          {paymentType === "card" ? (<input placeholder="Cardholder name" className="elements-style" type="Text" name="cardholderName" onChange={handleInputChange} required/>) : null}
          <div className="FormRow elements-style">
            <react_stripe_js_1.PaymentElement onChange={(e) => {
            setPaymentType(e.value.type);
        }}/>
          </div>
        </fieldset>
        <button className="elements-style-background" type="submit" disabled={!["initial", "succeeded", "error"].includes(payment.status) ||
            !stripe}>
          Donate {(0, stripe_helpers_1.formatAmountForDisplay)(input.customDonation, config.CURRENCY)}
        </button>
      </form>
      <PaymentStatus status={payment.status}/>
    </>);
}
function ElementsForm() {
    return (<react_stripe_js_1.Elements stripe={(0, get_stripejs_1.default)()} options={{
            appearance: {
                variables: {
                    colorIcon: "#6772e5",
                    fontFamily: "Roboto, Open Sans, Segoe UI, sans-serif",
                },
            },
            currency: config.CURRENCY,
            mode: "payment",
            amount: Math.round(config.MAX_AMOUNT / config.AMOUNT_STEP),
        }}>
      <CheckoutForm />
    </react_stripe_js_1.Elements>);
}
