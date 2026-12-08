import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router"
import { App } from "./renderer/App"
import "./renderer.css"

const container = document.querySelector("#root") as HTMLElement
const root = createRoot(container)
root.render(
    <BrowserRouter>
        <App />
    </BrowserRouter>
)
