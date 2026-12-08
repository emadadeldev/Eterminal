// <!-- <#
// .NOTES
//     Developer      : Emad Adel
//     GitHub         : https://github.com/emadadeldev
//     © 2026 Emad Adel. All rights reserved.
// #> -->

import { commands } from './getcmd.js';

let isEditingConfig = false;
const inputField = document.getElementById('input');
const outputDiv = document.getElementById('output');
const terminalBody = document.getElementById('terminal-body');

let commandHistory = [];
try {
    commandHistory = JSON.parse(localStorage.getItem('commandHistory')) || [];
} catch {
    commandHistory = [];
}
let commandHistoryIndex = commandHistory.length;

const Welcome = [
`ETERMINAL
A clean, fast terminal for your browser.

Type 'help' to see commands or 'setconfig' to personalize.
`
];

// Load default config
const defaultConfig = {
    fontSize: 14,
    theme: "auto",
    background: "none",
    prompt: "emadadel@eterminal:~$",
    promptcolor: "#79c0ff",
    tips: "true",
    margin: "50",
    searchEngine: "duckduckgo",
    OpenCommands: {
      "yt": "https://www.youtube.com/",
      "github": "https://github.com/emadadeldev",
    }
  }

// Load user config from localStorage or use defaults
let userConfig = { ...defaultConfig };
try {
    const storedConfig = JSON.parse(localStorage.getItem('userConfig'));
    if (storedConfig && typeof storedConfig === 'object') {
        userConfig = {
            ...defaultConfig,
            ...storedConfig,
            OpenCommands: {
                ...defaultConfig.OpenCommands,
                ...(storedConfig.OpenCommands || storedConfig.openCommands || {})
            },
            aliases: storedConfig.aliases || {}
        };
    }
} catch (error) {
    console.warn('Could not load saved configuration:', error);
}

// Function to load background asynchronously without blocking
function loadBackgroundAsync() {
    if (userConfig.background !== "picsum") return;
    
    // Check if background already exists
    if (document.querySelector('.bg-wrapper')) return;
    
    // Create placeholder/overlay first (optional)
    let overlay = document.getElementById('background-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'background-overlay';
        overlay.className = 'bg-overlay';
        document.body.appendChild(overlay);
    }
    
    // Load image in background without blocking
    const schedule = window.requestIdleCallback
        ? window.requestIdleCallback
        : (callback) => window.setTimeout(callback, 50);

    schedule(() => {
        const highRes = `https://picsum.photos/1920/1080?random=${Date.now()}`;
        
        const img = new Image();
        img.src = highRes;
        img.decoding = "async";
        img.loading = "eager";
        img.className = 'bg-img';
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.3s ease-in-out';
        
        img.onload = () => {
            const bgWrapper = document.createElement('div');
            bgWrapper.className = 'bg-wrapper';
            bgWrapper.appendChild(img);
            document.body.appendChild(bgWrapper);
            
            // Fade in the background
            setTimeout(() => {
                img.style.opacity = '1';
            }, 10);
            img.classList.add('loaded');
        };
        
        img.onerror = () => {
            console.warn('Failed to load background image');
        };
    }, { timeout: 2000 });
}

// Apply config on page load - without waiting for background
window.addEventListener('DOMContentLoaded', () => {
    
    // Apply settings immediately (these don't block)
    if(userConfig.fontSize){document.documentElement.style.setProperty('--font-size', `${userConfig.fontSize}px`);}
    if(userConfig.prompt){updatePrompt(userConfig.prompt);}
    if(userConfig.promptcolor != "none"){document.documentElement.style.setProperty('--prompt', `${userConfig.promptcolor}`);}


    if (userConfig.tips == "true") {

        let welcomeText = Welcome[0];

        const isDefaultConfig =
            JSON.stringify(userConfig) === JSON.stringify({
                ...defaultConfig,
                aliases: userConfig.aliases || {}
            });

        if (!isDefaultConfig) {
            welcomeText = welcomeText
                .split("\n")
                .filter(line =>
                    !line.includes("Type 'setconfig") &&
                    !line.includes("sc'")
                )
                .join("\n");
        }

        displayOutput(welcomeText, "info", "1");
    }

    if(userConfig.margin){document.documentElement.style.setProperty('--margin', `${userConfig.margin}px`);}
    
    // Load background asynchronously (non-blocking)
    loadBackgroundAsync();
});

// Apply theme
function applyTheme(themeName) {
    let themeLink = document.getElementById('theme-style');
    
    if (themeName === "auto") {
        if (themeLink) {
            themeLink.href = '';
        }
        return;
    }

    if (!themeLink) {
        themeLink = document.createElement('link');
        themeLink.rel = 'stylesheet';
        themeLink.id = 'theme-style';
        document.head.appendChild(themeLink);
    }

    themeLink.href = `assets/css/themes/${themeName}.css`;
}

// Update prompt
function updatePrompt(newPrompt) {
    const promptElement = document.querySelector('.prompt');

    if (promptElement) {
        promptElement.textContent = newPrompt;
    }

}

function setEditingMode(editing) {
    isEditingConfig = editing;
    inputField.disabled = editing;
}

// Focus input field on click
document.addEventListener("click", (event) => {
    const ignoredTags = ["INPUT", "TEXTAREA", "BUTTON", "A"];
    if (!ignoredTags.includes(event.target.tagName)) {
        inputField.focus();
    }
});

// Input Handling
inputField.addEventListener('keydown', function(event) {
    if (isEditingConfig) return;

    if (event.key === 'Enter') {
        const userInput = inputField.value.trim();
        
        if (userInput) {
            const promptText = document.querySelector('.prompt')?.textContent || '';
            const echo = document.createElement('div');
            echo.className = 'command-echo';
            const echoPrompt = document.createElement('span');
            echoPrompt.className = 'prompt';
            echoPrompt.textContent = promptText;
            const echoText = document.createElement('span');
            echoText.textContent = userInput;
            echo.append(echoPrompt, echoText);
            outputDiv.appendChild(echo);

            const args = userInput.split(/\s+/).filter(arg => arg.length > 0);
            const commandKey = Object.keys(commands).find(
                key => key.toLowerCase() === args[0].toLowerCase()
            );
        
            processCommand(userInput);
        
            if (commandHistory[commandHistory.length - 1] !== userInput) {
                commandHistory.push(userInput);
                commandHistoryIndex = commandHistory.length;
                localStorage.setItem('commandHistory', JSON.stringify(commandHistory));
            }
        }

        inputField.value = '';
    } else if (event.key === 'ArrowUp') {
        if (commandHistoryIndex > 0) {
            commandHistoryIndex--;
            inputField.value = commandHistory[commandHistoryIndex];
            inputField.setSelectionRange(inputField.value.length, inputField.value.length);
        }

        event.preventDefault();

    } else if (event.key === 'ArrowDown') {
        if (commandHistoryIndex < commandHistory.length - 1) {
            commandHistoryIndex++;
            inputField.value = commandHistory[commandHistoryIndex];
            inputField.setSelectionRange(inputField.value.length, inputField.value.length);
        } else {
            commandHistoryIndex = commandHistory.length;
            inputField.value = '';
        }
        event.preventDefault();
    } else if (event.key === 'Tab') {
        event.preventDefault();
        const currentInput = inputField.value.trim();
        if (currentInput) {
            const lowerInput = currentInput.toLowerCase();
            const matchingCommands = Object.keys(commands).filter(cmd => 
                cmd.toLowerCase().startsWith(lowerInput)
            );
            
            if (matchingCommands.length === 1) {
                inputField.value = matchingCommands[0] + ' ';
                inputField.setSelectionRange(inputField.value.length, inputField.value.length);
            } else if (matchingCommands.length > 1) {
                displayOutput(`Possible commands: ${matchingCommands.join(', ')}`);
            }
        }
    }
});

// Process command
function processCommand(input) {

    const args = input.trim().split(/\s+/).filter(arg => arg.length > 0);

    if (args.length === 0) return;

    let commandName = args[0];

    if (userConfig.aliases && userConfig.aliases[commandName]) {
        const aliasedCommand = userConfig.aliases[commandName];
        const aliasedArgs = aliasedCommand.split(/\s+/);
        args.splice(0, 1, ...aliasedArgs);
        commandName = args[0];
    }

    const commandKey = Object.keys(commands).find(
        key => key.toLowerCase() === commandName.toLowerCase()
    );

    if (commandKey) {
        const result = commands[commandKey](args.slice(1), {
            displayOutput,
            userConfig,
            commands,
            defaultConfig,
            applyTheme,
            updatePrompt,
            outputDiv,
            setEditingMode
        });

        if (result instanceof Promise) {
            result.catch(error => {
                displayOutput(`Error: ${error.message}`, "error");
            });
        } else if (result !== undefined) {
            displayOutput(result, "info");
        }
    } else {
        displayOutput(`'${commandName}' is not a valid command. Type 'help' for available commands.`, "info");
    }
}

// Display Output
function displayOutput(output, level = "info") {
    
    const outputLine = document.createElement('div');
    outputLine.className = level;
    
    if (typeof output === 'string' || output instanceof String) {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        let lastIndex = 0;
        for (const match of String(output).matchAll(urlRegex)) {
            outputLine.appendChild(document.createTextNode(String(output).slice(lastIndex, match.index)));
            const link = document.createElement('a');
            link.href = match[0];
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = match[0];
            outputLine.appendChild(link);
            lastIndex = match.index + match[0].length;
        }
        outputLine.appendChild(document.createTextNode(String(output).slice(lastIndex)));
    } else if (output instanceof HTMLElement) {
        outputLine.appendChild(output);
    } else {
        outputLine.textContent = String(output);
    }

    outputDiv.appendChild(outputLine);
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

// Get matching commands
function getMatchingCommands(input) {
    return Object.keys(commands).filter(cmd => cmd.startsWith(input));
}

document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    inputField.focus();
});