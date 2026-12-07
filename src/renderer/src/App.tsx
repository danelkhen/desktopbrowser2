import { Route, Routes } from "react-router"
import { Tray } from "./Tray/Tray"
import { Version } from "./Version"
import { FileBrowser } from "./components/FileBrowser"
import { paths } from "./paths"

export function App() {
    return (
        <Routes>
            <Route path={paths.tray} element={<Tray />} />
            <Route path={paths.version} element={<Version />} />
            <Route path="*" element={<FileBrowser />} />
        </Routes>
    )
}
