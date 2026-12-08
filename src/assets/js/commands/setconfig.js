function setconfig(args, context) {
    const {
        displayOutput,
        userConfig,
        applyTheme,
        updatePrompt,
        setEditingMode
    } = context;

    const inputField = document.getElementById('input');
    const container = document.createElement('div');
    container.className = 'settings-container';

    const textarea = document.createElement('textarea');
    textarea.className = 'config-textarea';
    textarea.autocomplete = 'off';
    textarea.spellcheck = false;
    textarea.value = JSON.stringify(userConfig, null, 2);

    const btnGroup = document.createElement('div');
    btnGroup.className = 'button-group';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-save';
    saveBtn.textContent = 'Save';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-cancel';
    cancelBtn.textContent = 'Cancel';

    setEditingMode?.(true);

    const closeEditor = () => {
        container.remove();
        setEditingMode?.(false);
        inputField.focus();
    };

    const saveSettings = () => {
        try {
            const newConfig = JSON.parse(textarea.value);
            if (!newConfig || typeof newConfig !== 'object' || Array.isArray(newConfig)) {
                throw new Error('Configuration must be a JSON object');
            }

            Object.assign(userConfig, newConfig);
            userConfig.aliases = userConfig.aliases || {};
            userConfig.OpenCommands = userConfig.OpenCommands || {};

            if (newConfig.theme !== undefined) applyTheme(newConfig.theme);
            if (newConfig.fontSize !== undefined) {
                document.documentElement.style.setProperty('--font-size', `${Number(newConfig.fontSize) || 14}px`);
            }
            if (newConfig.prompt !== undefined) updatePrompt(newConfig.prompt);
            if (newConfig.promptcolor !== undefined) {
                document.documentElement.style.setProperty('--prompt', newConfig.promptcolor);
            }
            if (newConfig.margin !== undefined) {
                document.documentElement.style.setProperty('--margin', `${Number(newConfig.margin) || 32}px`);
            }
            if (newConfig.background !== undefined) {
                const bgWrapper = document.querySelector('.bg-wrapper');
                const overlay = document.querySelector('#background-overlay');
                if (newConfig.background === 'none') {
                    bgWrapper?.remove();
                    overlay?.remove();
                }
            }

            localStorage.setItem('userConfig', JSON.stringify(userConfig));
            closeEditor();
            displayOutput('Settings saved successfully.', 'info');
        } catch (error) {
            displayOutput(`Could not save settings: ${error.message}`, 'error');
            textarea.focus();
        }
    };

    saveBtn.addEventListener('click', saveSettings);
    cancelBtn.addEventListener('click', closeEditor);

    textarea.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
            event.preventDefault();
            saveSettings();
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            closeEditor();
        }
    });

    btnGroup.append(saveBtn, cancelBtn);
    container.append(textarea, btnGroup);
    displayOutput(container, 'info');

    requestAnimationFrame(() => {
        textarea.focus();
        textarea.setSelectionRange(0, 0);
    });
}

export default setconfig;
