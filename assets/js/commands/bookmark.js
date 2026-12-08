function createBookmarkLink(bookmark) {
    const item = document.createElement('li');
    item.className = 'bookmark-item';

    const link = document.createElement('a');
    link.href = bookmark.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = bookmark.title || bookmark.url;
    link.title = bookmark.url;

    item.appendChild(link);
    return item;
}

function createBookmarkFolder(folder, expanded = false) {
    const item = document.createElement('li');
    item.className = 'bookmark-folder';

    const details = document.createElement('details');
    details.open = expanded;

    const summary = document.createElement('summary');
    summary.textContent = folder.title || 'Untitled folder';
    details.appendChild(summary);

    const children = document.createElement('ul');
    for (const child of folder.children || []) {
        children.appendChild(
            child.url
                ? createBookmarkLink(child)
                : createBookmarkFolder(child)
        );
    }

    if (children.childElementCount) {
        details.appendChild(children);
    } else {
        summary.classList.add('bookmark-empty-folder');
    }

    item.appendChild(details);
    return item;
}

function bookmark(args, { displayOutput }) {
    if (typeof chrome === 'undefined' || !chrome.bookmarks) {
        return displayOutput(
            'Bookmarks are only available in the browser extension.',
            'error'
        );
    }

    if (args[0] === '-s' && args.length > 1) {
        const query = args.slice(1).join(' ');
        chrome.bookmarks.search(query, (results) => {
            if (chrome.runtime.lastError) {
                displayOutput(`Could not search bookmarks: ${chrome.runtime.lastError.message}`, 'error');
                return;
            }

            const bookmarks = results.filter(bookmark => bookmark.url);
            if (!bookmarks.length) {
                displayOutput('No bookmarks found.', 'info');
                return;
            }

            const list = document.createElement('ul');
            list.className = 'bookmark-tree bookmark-search-results';
            bookmarks.forEach(bookmark => list.appendChild(createBookmarkLink(bookmark)));
            displayOutput(list, 'info');
        });
        return;
    }

    chrome.bookmarks.getTree((bookmarkTree) => {
        if (chrome.runtime.lastError) {
            displayOutput(`Could not load bookmarks: ${chrome.runtime.lastError.message}`, 'error');
            return;
        }

        const rootFolders = bookmarkTree[0]?.children || [];
        if (!rootFolders.length) {
            displayOutput('No bookmarks found.', 'info');
            return;
        }

        const tree = document.createElement('ul');
        tree.className = 'bookmark-tree';
        rootFolders.forEach(folder => {
            tree.appendChild(
                folder.url
                    ? createBookmarkLink(folder)
                    : createBookmarkFolder(folder, true)
            );
        });
        displayOutput(tree, 'info');
    });
}

export default bookmark;
