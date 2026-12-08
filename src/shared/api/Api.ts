import { IListFilesReq } from "../IListFilesReq"
import { IListFilesRes } from "../IListFilesRes"
import { ExecuteRequest, FolderRequest, FolderSelection, IVlcStatus, PathRequest } from "./types"

/**
 * The contract between the UI and the app's server: route name → RouteDef. The UI implements it as `ApiClient`, the
 * server as `ApiHandlers`.
 */
export interface Api {
    /** A folder's files, filtered, sorted and paged as asked, with its parent, siblings and folder selections. */
    listFiles: { method: "POST"; path: "/files/list"; request: IListFilesReq; response: IListFilesRes }
    /** Opens a file with its default app, or in VLC (`vlc`). */
    execute: { method: "POST"; path: "/files/execute"; request: ExecuteRequest; response: void }
    /** Shows a file in the system's file manager. */
    explore: { method: "POST"; path: "/files/explore"; request: PathRequest; response: void }
    /** Deletes a file or folder for good. */
    del: { method: "POST"; path: "/files/delete"; request: PathRequest; response: void }
    trash: { method: "POST"; path: "/files/trash"; request: PathRequest; response: void }
    saveFolderSelection: { method: "PUT"; path: "/selections"; request: FolderSelection; response: void }
    deleteFolderSelection: { method: "DELETE"; path: "/selections"; request: FolderRequest; response: void }
    vlcStatus: { method: "GET"; path: "/vlc/status"; response: IVlcStatus }
    /** Connects to VLC, starting it if it isn't running. */
    openVlc: { method: "POST"; path: "/vlc/open"; response: IVlcStatus }
    appGetVersion: { method: "GET"; path: "/app/version"; response: string }
    /** Starts checking for an update; answers what's happening, for the tray window to show. */
    checkForUpdates: { method: "POST"; path: "/app/check-for-updates"; response: string }
    /** Opens the focused window's dev tools. */
    appInspect: { method: "POST"; path: "/app/inspect"; response: void }
    /** Opens the UI in the default browser. */
    appOpen: { method: "POST"; path: "/app/open"; response: void }
    /** Hides all of the app's windows. */
    appHide: { method: "POST"; path: "/app/hide"; response: void }
    appExit: { method: "POST"; path: "/app/exit"; response: void }
}
