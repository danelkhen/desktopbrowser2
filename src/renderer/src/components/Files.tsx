import React, { useCallback, useMemo } from "react"
import { IFile } from "../../../shared/IFile"
import { ISorting } from "../../../shared/ISorting"
import { calcItemsOnScreen } from "../hooks/calcItemsOnScreen"
import { SortDownIcon } from "../icons/SortDownIcon"
import { SortUpIcon } from "../icons/SortUpIcon"
import { createSelection } from "../lib/createSelection"
import { cx } from "../lib/cx"
import { formatFriendlyDate } from "../lib/formatFriendlyDate"
import { formatFriendlySize } from "../lib/formatFriendlySize"
import { progressStyle } from "../lib/progressStyle"
import { FileIcon } from "./FileIcon"
import { useVlcStatus } from "./useVlcStatus"

/**
 * The file list as a table. It's drawn twice, once with only the head (`noBody`, in the sticky header) and once with
 * only the body (`noHead`), so both share the column widths.
 */
export function Files({
    selectedFiles,
    allFiles,
    setSelectedFiles,
    files,
    noHead,
    noBody,
    open,
    orderBy,
    sorting,
    hasInnerSelection,
}: {
    setSelectedFiles: (v: IFile[]) => void
    selectedFiles: IFile[]
    allFiles: IFile[]
    files: IFile[]
    noHead?: boolean
    noBody?: boolean
    open: (file: IFile) => Promise<void>
    orderBy: (column: string) => void
    sorting: ISorting
    hasInnerSelection: (file: IFile) => boolean
}) {
    const selected = useMemo(() => new Set(selectedFiles), [selectedFiles])
    const vlcStatus = useVlcStatus()

    const onFileMouseDown = useCallback(
        (e: React.MouseEvent, file: IFile) => {
            const itemsOnScreen = calcItemsOnScreen(document.querySelector("[data-file-row]"))
            const selection = createSelection({ all: allFiles, selected, itemsOnScreen })
            const newSelection = selection.click(file, e)
            if (newSelection === selection) return
            setSelectedFiles(Array.from(newSelection.selected))
        },
        [allFiles, selected, setSelectedFiles]
    )

    const onFileClick = useCallback(
        (e: React.MouseEvent, file: IFile) => {
            const target = e.target as HTMLElement
            if (!target.matches("a[data-name]")) return
            e.preventDefault()
            void open(file)
        },
        [open]
    )

    const onFileDoubleClick = useCallback(
        (e: React.MouseEvent, file: IFile) => {
            e.preventDefault()
            void open(file)
        },
        [open]
    )

    const columns = {
        type: {
            header: "",
            width: "40px",
            className: "text-center *:inline *:align-middle",
            cell: (file: IFile) => <FileIcon file={file} vlcStatus={vlcStatus} />,
        },
        name: {
            header: "Name",
            width: undefined,
            className: undefined,
            cell: (file: IFile) => (
                <a data-name id={file.name} className="group-hover:cursor-pointer">
                    {file.name}
                </a>
            ),
        },
        modified: {
            header: "Modified",
            width: "150px",
            className: undefined,
            cell: (file: IFile) => formatFriendlyDate(file.modified ?? null),
        },
        size: {
            header: "Size",
            width: "150px",
            className: undefined,
            cell: (file: IFile) => formatFriendlySize(file.size),
        },
        ext: {
            header: "Ext",
            width: "150px",
            className: undefined,
            cell: (file: IFile) => !file.isFolder && file.ext,
        },
    }

    function rowClassName(file: IFile) {
        const isSelected = selected.has(file)
        const inner = hasInnerSelection(file)
        const opened = file.path === vlcStatus.path
        const x = cx(
            "group scroll-mt-[134px] border border-[#0c0c0c] bg-(--bg) transition-all duration-300",
            isSelected
                ? "[--bg:var(--color-selection)] hover:[--bg:var(--color-selection-light)]"
                : "[--bg:transparent] hover:[--bg:#000]",
            isSelected && (file.isFolder && inner ? "text-white/70" : "text-white"),
            !isSelected && (inner ? "text-fg/30" : "text-muted hover:text-selection"),
            opened && "text-white progress-fill"
        )
        return x
    }

    return (
        <table className="w-full table-fixed border-collapse select-none">
            <colgroup>
                {Object.entries(columns).map(([key, col]) => (
                    <col key={key} style={{ width: col.width }} />
                ))}
            </colgroup>
            {!noHead && (
                <thead>
                    <tr className="border-b border-[#333] bg-header">
                        {Object.entries(columns).map(([key, col]) => (
                            <th
                                key={key}
                                onClick={() => orderBy(key)}
                                className={cx(
                                    "cursor-pointer p-2.5 text-left align-middle whitespace-nowrap hover:bg-surface",
                                    "text-[10px] font-normal tracking-[1px] text-muted uppercase"
                                )}
                            >
                                {col.header}
                                {sorting[key] === "asc" && <SortUpIcon className="ml-1 inline size-[1em]" />}
                                {sorting[key] === "desc" && <SortDownIcon className="ml-1 inline size-[1em]" />}
                            </th>
                        ))}
                    </tr>
                </thead>
            )}
            {!noBody && (
                <tbody>
                    {files.map((file, i) => (
                        <tr
                            key={i}
                            data-file-row
                            data-selected={selected.has(file) || undefined}
                            className={rowClassName(file)}
                            style={progressStyle({
                                position: file.path === vlcStatus.path ? vlcStatus.position : undefined,
                                start: "36px",
                            })}
                            onMouseDown={e => onFileMouseDown(e, file)}
                            onClick={e => onFileClick(e, file)}
                            onDoubleClick={e => onFileDoubleClick(e, file)}
                        >
                            {Object.entries(columns).map(([key, col]) => (
                                <td
                                    key={key}
                                    className={cx(
                                        "overflow-hidden py-2.5 text-ellipsis whitespace-nowrap",
                                        col.className
                                    )}
                                >
                                    {col.cell(file)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            )}
        </table>
    )
}
