import { CSSProperties, ReactNode } from "react"
import { Column } from "../../../shared/Column"
import { IFile } from "../../../shared/IFile"
import { IListFilesReq } from "../../../shared/IListFilesReq"
import { IListFilesRes } from "../../../shared/IListFilesRes"
import { ISorting } from "../../../shared/ISorting"
import { useMediaQuery } from "../hooks/useMediaQuery"
import { scrollToSelection } from "../hooks/useSelection"
import { ArrowBackIcon } from "../icons/ArrowBackIcon"
import { ArrowForwardIcon } from "../icons/ArrowForwardIcon"
import { ArrowUpIcon } from "../icons/ArrowUpIcon"
import { ExploreIcon } from "../icons/ExploreIcon"
import { FolderIcon } from "../icons/FolderIcon"
import { MoreIcon } from "../icons/MoreIcon"
import { QueuePlayNextIcon } from "../icons/QueuePlayNextIcon"
import { RefreshIcon } from "../icons/RefreshIcon"
import { SearchIcon } from "../icons/SearchIcon"
import { SortIcon } from "../icons/SortIcon"
import { SubtitleIcon } from "../icons/SubtitleIcon"
import { TrashIcon } from "../icons/TrashIcon"
import { cx } from "../lib/cx"
import { getGoogleSearchLink } from "../lib/getGoogleSearchLink"
import { getSubtitleSearchLink } from "../lib/getSubtitleSearchLink"
import { progressStyle } from "../lib/progressStyle"
import { api } from "../services/api"
import { Clock } from "./Clock"
import { GetNavUrl } from "./GetNavUrl"
import { MenuGroup } from "./MenuGroup"
import { MenuItem } from "./MenuItem"
import { Pagination } from "./Pagination"
import { ToolbarGroup } from "./ToolbarGroup"
import { useVlcStatus } from "./useVlcStatus"

/** Wide enough to show the More menu's items in the toolbar itself. */
const wideQuery = "(min-width: 1200px)"

/** The toolbar: navigation, actions on the selected file, sorting and view settings, VLC, pages and the clock. */
export function MainMenu({
    req,
    selectedFile,
    res,
    pageIndex,
    totalPages,
    setPageIndex,
    reloadFiles,
    isSortedBy,
    getNavUrl,
    getSortBy,
}: {
    req: IListFilesReq
    res: IListFilesRes
    selectedFile?: IFile
    totalPages: number | null
    pageIndex: number
    setPageIndex: (v: number) => void
    reloadFiles: () => unknown
    isSortedBy: (key: string, desc?: boolean | undefined) => boolean
    getSortBy: (column: string) => ISorting
    getNavUrl: GetNavUrl
}) {
    const wide = useMediaQuery(wideQuery)
    const vlcStatus = useVlcStatus()
    const contextFile = selectedFile ?? res.file ?? null

    async function deleteAndRefresh(file: IFile) {
        if (!file.path) return
        const fileOrFolder = file.isFolder ? "folder" : "file"
        if (!window.confirm(`Are you sure you want to delete the ${fileOrFolder}?\n${file.path}`)) return
        await api.del({ path: file.path })
        reloadFiles()
    }

    async function trashAndRefresh(file: IFile) {
        if (!file.path) return
        await api.trash({ path: file.path })
        reloadFiles()
    }

    /** Moves the selected file to the trash, or with Shift held, deletes it for good. */
    async function deleteOrTrash({ shift }: { shift?: boolean } = {}) {
        if (!selectedFile) return
        if (shift) {
            await deleteAndRefresh(selectedFile)
            return
        }
        await trashAndRefresh(selectedFile)
    }

    return (
        <div className="flex items-center gap-1.5 px-1.5 pt-1.5">
            <ToolbarGroup>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, path: res.parent?.path ?? "/" }))}
                    disabled={req.path === "/"}
                    icon={<ArrowUpIcon />}
                >
                    Up
                </MenuItem>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, path: res.prev?.path }))}
                    disabled={!res.prev?.path}
                    icon={<ArrowBackIcon />}
                >
                    Prev
                </MenuItem>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, path: res.next?.path }))}
                    disabled={!res.next?.path}
                    icon={<ArrowForwardIcon />}
                >
                    Next
                </MenuItem>
                <MenuItem onClick={reloadFiles} icon={<RefreshIcon />}>
                    Refresh
                </MenuItem>
            </ToolbarGroup>
            <MenuGroup inline={wide} header={toggle => <GroupHeader onClick={toggle}>More</GroupHeader>}>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, folderSize: !req.folderSize }))}
                    selected={!!req.folderSize}
                    icon={<FolderIcon />}
                >
                    Folder
                </MenuItem>
                <MenuItem href={res.file && getGoogleSearchLink(res.file)} icon={<SearchIcon />}>
                    Google
                </MenuItem>
                <MenuItem href={res.file && getSubtitleSearchLink(res.file)} icon={<SubtitleIcon />}>
                    Subs
                </MenuItem>
                <MenuItem
                    onClick={() => contextFile?.path && api.explore({ path: contextFile.path })}
                    disabled={!contextFile}
                    icon={<ExploreIcon />}
                >
                    Explore
                </MenuItem>
                <MenuItem disabled={!selectedFile} onClick={scrollToSelection} icon={<QueuePlayNextIcon />}>
                    Selection
                </MenuItem>
                <MenuItem onClick={() => deleteOrTrash()} icon={<TrashIcon />}>
                    Delete
                </MenuItem>
            </MenuGroup>
            <MenuGroup
                header={toggle => (
                    <GroupHeader onClick={toggle} icon={<SortIcon />}>
                        Sort
                    </GroupHeader>
                )}
            >
                <MenuItem
                    to={getNavUrl(t => ({ ...t, sort: getSortBy(Column.hasInnerSelection) }))}
                    selected={isSortedBy(Column.hasInnerSelection)}
                >
                    Watched
                </MenuItem>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, foldersFirst: !req.foldersFirst }))}
                    selected={!!req.foldersFirst}
                >
                    Folders first
                </MenuItem>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, sort: getSortBy(Column.name) }))}
                    selected={isSortedBy(Column.name)}
                >
                    Name
                </MenuItem>
                <MenuItem
                    to={getNavUrl(t => ({ ...t, foldersFirst: undefined, sort: undefined }))}
                    disabled={!req.foldersFirst && !req.sort}
                >
                    Clear sorting
                </MenuItem>
            </MenuGroup>
            <MenuGroup
                header={toggle => (
                    <GroupHeader onClick={toggle} icon={<MoreIcon />}>
                        More
                    </GroupHeader>
                )}
            >
                <MenuItem to={getNavUrl(t => ({ ...t, hideWatched: !req.hideWatched }))} selected={!!req.hideWatched}>
                    Unwatched
                </MenuItem>
                <MenuItem to={getNavUrl(t => ({ ...t, hideFolders: !req.hideFolders }))} selected={!!req.hideFolders}>
                    Hide folders
                </MenuItem>
                <MenuItem to={getNavUrl(t => ({ ...t, hideFiles: !req.hideFiles }))} selected={!!req.hideFiles}>
                    Hide files
                </MenuItem>
                <MenuItem to={getNavUrl(t => ({ ...t, recursive: !req.recursive }))} selected={!!req.recursive}>
                    Recursive
                </MenuItem>
                <MenuItem to={getNavUrl(t => ({ ...t, keepView: !req.keepView }))} selected={!!req.keepView}>
                    Keep view
                </MenuItem>
                <MenuItem to={getNavUrl(t => ({ ...t, hidden: !req.hidden }))} selected={!!req.hidden}>
                    Hidden
                </MenuItem>
            </MenuGroup>
            {!req.vlc ? (
                <ToolbarGroup>
                    <MenuItem to={getNavUrl(t => ({ ...t, vlc: true }))}>VLC</MenuItem>
                </ToolbarGroup>
            ) : (
                <MenuGroup
                    header={toggle => (
                        <GroupHeader
                            onClick={toggle}
                            style={progressStyle({ position: vlcStatus.position })}
                            className={cx(
                                "block max-w-[20ch] overflow-hidden text-ellipsis",
                                "bg-selection-dark text-white [--bg:var(--color-selection-dark)]",
                                (vlcStatus.playing || vlcStatus.paused) && "progress-fill"
                            )}
                        >
                            {vlcStatus.path ? posixBaseName(vlcStatus.path) : "VLC"}
                        </GroupHeader>
                    )}
                >
                    <MenuItem
                        to={vlcStatus.path && getNavUrl(t => ({ ...t, path: posixDirName(vlcStatus.path!) }))}
                        disabled={!vlcStatus.path}
                        style={progressStyle({ position: vlcStatus.position, start: "10px" })}
                        className="text-white [--bg:var(--color-selection-dark)] progress-fill"
                    >
                        Open folder
                    </MenuItem>
                    <MenuItem to={getNavUrl(t => ({ ...t, vlc: false }))} selected>
                        Disable
                    </MenuItem>
                </MenuGroup>
            )}
            <Pagination count={totalPages || 1} page={pageIndex + 1} onChange={t => setPageIndex(t - 1)} />
            <Clock />
        </div>
    )
}

/** The button that opens a menu group: a pill on its own. */
function GroupHeader({
    onClick,
    icon,
    children,
    className,
    style,
}: {
    onClick: () => void
    icon?: ReactNode
    children: ReactNode
    className?: string
    style?: CSSProperties
}) {
    return (
        <MenuItem onClick={onClick} icon={icon} className={cx("rounded-full px-5", className)} style={style}>
            {children}
        </MenuItem>
    )
}

function posixBaseName(path: string) {
    const x = path.split("/").pop()
    return x
}

function posixDirName(path: string) {
    const x = path.split("/")
    x.pop()
    return x.join("/")
}
