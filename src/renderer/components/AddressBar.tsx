/** The path being browsed, editable (Enter goes there), and the search box filtering the list. */
export function AddressBar({
    gotoPath,
    path,
    search,
    setPath,
    setSearchText,
}: {
    path: string
    search: string
    setPath: (v: string) => void
    setSearchText: (v: string) => void
    gotoPath: () => void
}) {
    return (
        <div className="flex px-0.5 py-1.5">
            <form
                className="flex-1"
                onSubmit={e => {
                    e.preventDefault()
                    gotoPath()
                }}
            >
                <input
                    type="text"
                    name="path"
                    placeholder="Path"
                    value={path}
                    onChange={e => setPath(e.currentTarget.value)}
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    className="w-full rounded-[10px] bg-black px-5 py-1 outline-none"
                />
            </form>
            <input
                type="text"
                id="tbSearch"
                value={search}
                onChange={e => setSearchText(e.currentTarget.value)}
                placeholder="Search"
                className="bg-transparent px-2 outline-none"
            />
        </div>
    )
}
