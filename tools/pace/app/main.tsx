import {createRoot} from "react-dom/client";
import "./globals.css";
import "./motion.css";
import AccountApp from "./account";
createRoot(document.getElementById("root")!).render(<AccountApp/>);
