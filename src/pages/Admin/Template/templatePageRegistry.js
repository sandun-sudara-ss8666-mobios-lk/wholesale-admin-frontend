import EditLoginCom from "../../../components/Template/LoginPage/index.jsx";
import EditSignupCom from "../../../components/Template/SignupPage/index.jsx";
import EditCartCom from "../../../components/Template/CartPage/EditCartCom";
import EditProductCom from "../../../components/Template/ProductPage";
import EditForgetPasswordCom from "../../../components/Template/ForgetPassword/index.jsx";
import EditContactPageCom from "../../../components/Template/Contact-Page/index.jsx";
import EditTermsPageCom from "../../../components/Template/Terms-Page/index.jsx";
import EditPrivacyPolicyPageCom from "../../../components/Template/PrivacyPolicy-Page/index.jsx";
import EditHomeCom from "../../../components/Template/HomePage/index.jsx";
import EditNotFoundCom from "../../../components/Template/404-Page/index.jsx";
import EditPromotionPopupCom from "../../../components/Template/PromotionPopup/index.jsx";

export const DEFAULT_PAGES = [
    { id: 1, name: "Login", component: "EditLoginCom", ComponentRef: EditLoginCom },
    { id: 2, name: "SignUp", component: "EditSignupCom", ComponentRef: EditSignupCom },
    { id: 3, name: "Home", component: "EditHomeCom", ComponentRef: EditHomeCom },
    {
        id: 4,
        name: "Promotion Popup",
        component: "EditPromotionPopupCom",
        ComponentRef: EditPromotionPopupCom,
    },
    { id: 5, name: "Cart", component: "EditCartCom", ComponentRef: EditCartCom },
    { id: 6, name: "Product", component: "EditProductCom", ComponentRef: EditProductCom },
    {
        id: 7,
        name: "ContactPage",
        component: "EditContactPageCom",
        ComponentRef: EditContactPageCom,
    },
    {
        id: 10,
        name: "Terms & Conditions",
        component: "EditTermsPageCom",
        ComponentRef: EditTermsPageCom,
    },
    {
        id: 11,
        name: "Privacy Policy",
        component: "EditPrivacyPolicyPageCom",
        ComponentRef: EditPrivacyPolicyPageCom,
    },
    { id: 8, name: "NotFound", component: "EditNotFoundCom", ComponentRef: EditNotFoundCom },
    {
        id: 9,
        name: "Forget Password",
        component: "EditForgetPasswordCom",
        ComponentRef: EditForgetPasswordCom,
    },
];
