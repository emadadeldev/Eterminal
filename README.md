# Eterminal

Eterminal is a lightweight Chromium extension that turns the new-tab page into a fast, customizable command-line interface.

## Features

- Open saved websites with short keywords
- Create and remove custom URL commands
- Search Google, DuckDuckGo, Startpage, or YouTube
- Search and browse browser bookmarks
- Create personal command aliases
- Customize the prompt, colors, font size, margin, theme, and background
- Export and import configuration files
- Keep command history in the browser
- Store configuration locally with `localStorage`

## Installation

### From source

1. Clone or download this repository.
2. Open `chrome://extensions` in Chromium.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the Eterminal project folder.
6. Open a new tab.

## Commands

| Command | Description |
| --- | --- |
| `help` | Show all available commands |
| `about` | Show project and developer information |
| `clear` | Clear terminal output |
| `open <keyword\|url>` | Open a saved keyword or URL |
| `newurl <keyword> <url>` | Save a URL shortcut |
| `mycommands` | List saved URL shortcuts |
| `rm <keyword>` | Remove a saved URL shortcut |
| `alias [name="command"]` | Create or list aliases |
| `bookmarks` | List browser bookmarks |
| `bookmarks -s <query>` | Search browser bookmarks |
| `search <query>` | Search with the configured search engine |
| `search -g <query>` | Search Google |
| `search -d <query>` | Search DuckDuckGo |
| `search -s <query>` | Search Startpage |
| `search -y <query>` | Search YouTube |
| `setconfig` | Open the configuration editor |
| `export` | Download the current configuration |
| `import` | Import a JSON configuration file |

Command aliases include:

| Alias | Command |
| --- | --- |
| `h` | `help` |
| `dev` | `about` |
| `o` | `open` |
| `s` | `search` |
| `b` | `bookmark` |
| `cls` | `clear` |
| `mc` | `mycommands` |
| `sc` | `setconfig` |
| `ex` | `exportConfig` |
| `im` | `importConfig` |

## Examples

```text
open github
newurl docs https://developer.mozilla.org
rm docs
alias yt="open https://www.youtube.com"
search -g terminal extensions
bookmarks -s github
setconfig
```

Use `Arrow Up` and `Arrow Down` to navigate command history. Press `Tab` to complete an available command.

## Configuration

Run `setconfig` to edit the JSON configuration.

```json
{
  "fontSize": 14,
  "theme": "auto",
  "background": "none",
  "prompt": "emadadel@eterminal:~$",
  "promptcolor": "#79c0ff",
  "tips": "true",
  "margin": "50",
  "searchEngine": "duckduckgo",
  "OpenCommands": {
    "yt": "https://www.youtube.com/",
    "github": "https://github.com/emadadeldev"
  },
  "aliases": {}
}
```

Supported search engine values are:

- `duckduckgo`
- `google`
- `startpage`

Set `background` to `picsum` to load a random Picsum background.

When editing configuration:

- Press `Ctrl+S` or `Cmd+S` to save
- Press `Escape` to cancel

## Keyboard Shortcut

The extension includes `Ctrl+Shift+F` as the default shortcut for opening the search box.

The shortcut can be changed on `chrome://extensions/shortcuts`.

## Data and Privacy

Eterminal stores configuration and command history in browser `localStorage`. No account or remote database is used.

Commands such as bookmarks access local browser data through the extension permissions. Random backgrounds require an image request to Picsum when enabled.

## Development

The project is a plain HTML, CSS, and JavaScript extension with no build step.

```text
index.html
manifest.json
assets/
  css/
  icons/
  js/
    commands/
```

Serve the project locally with any static server for basic testing:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`.

## License

See [LICENSE](LICENSE).
