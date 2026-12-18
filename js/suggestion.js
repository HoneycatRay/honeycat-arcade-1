(() => {
    const form = document.getElementById("suggestionForm");
    const submitButton = document.getElementById("suggestionSubmit");
    const status = document.getElementById("suggestionStatus");
    const themeButton = document.getElementById("themeButton");

    // Formspree endpoint for the feedback and suggestion form.
    const formspreeEndpoint = "https://formspree.io/f/xljnenzj";

    function getFormspreeEndpoint(endpoint) {
        if (!endpoint) {
            return "";
        }

        try {
            const url = new URL(endpoint);

            if (
                url.protocol !== "https:" ||
                url.hostname !== "formspree.io" ||
                !/^\/f\/[A-Za-z0-9]+$/.test(url.pathname)
            ) {
                return "";
            }

            return url.href;
        } catch (error) {
            return "";
        }
    }

    function t(key, params) {
        if (
            window.MiniArcadeI18n &&
            typeof window.MiniArcadeI18n.t === "function"
        ) {
            return window.MiniArcadeI18n.t(key, params);
        }

        return key;
    }

    if (
        window.MiniArcadeI18n &&
        typeof window.MiniArcadeI18n.applyTranslations === "function"
    ) {
        window.MiniArcadeI18n.applyTranslations(document);
    }

    const endpoint = getFormspreeEndpoint(formspreeEndpoint);

    if (form && submitButton && status) {
        if (endpoint) {
            submitButton.disabled = false;
            status.textContent = "";
        } else if (formspreeEndpoint) {
            status.textContent = t("suggestion.statusInvalidEndpoint");
            status.classList.add("is-error");
        }

        form.addEventListener("submit", async event => {
            event.preventDefault();

            if (!endpoint) {
                status.textContent = t("suggestion.statusUnavailable");
                status.classList.add("is-error");
                return;
            }

            const formData = new FormData(form);
            const title = String(formData.get("title") || "").trim();
            const message = String(formData.get("message") || "").trim();
            const type = String(formData.get("type") || "").trim();

            if (!title || !message) {
                status.textContent = t("suggestion.statusMissingFields");
                status.classList.add("is-error");
                return;
            }

            formData.set("title", title);
            formData.set("message", message);
            formData.set("_subject", `[${type}] ${title}`);

            submitButton.disabled = true;
            status.classList.remove("is-error");
            status.textContent = t("suggestion.statusSending");

            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    body: formData,
                    headers: {
                        Accept: "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error(`Formspree error (${response.status}).`);
                }

                form.reset();
                status.textContent = t("suggestion.statusSuccess");
            } catch (error) {
                console.error("Honeycat Arcade: failed to submit feedback form.", error);
                status.textContent = t("suggestion.statusError");
                status.classList.add("is-error");
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    if (themeButton) {
        const storage = window.MiniArcadeStorage;
        const savedTheme =
            storage && typeof storage.getSetting === "function"
                ? storage.getSetting("miniArcade_theme")
                : null;
        const initialTheme =
            savedTheme === "dark" || savedTheme === "light"
                ? savedTheme
                : window.matchMedia("(prefers-color-scheme: dark)").matches
                    ? "dark"
                    : "light";

        function applyTheme(theme, persist = false) {
            document.documentElement.dataset.theme = theme;
            themeButton.textContent = theme === "dark" ? "☀" : "◐";
            const themeLabel =
                theme === "dark"
                    ? t("header.themeToLight")
                    : t("header.themeToDark");
            themeButton.setAttribute("aria-label", themeLabel);
            themeButton.setAttribute("title", themeLabel);

            if (
                persist &&
                storage &&
                typeof storage.setSetting === "function"
            ) {
                storage.setSetting("miniArcade_theme", theme);
            }
        }

        applyTheme(initialTheme);
        themeButton.addEventListener("click", () => {
            const nextTheme =
                document.documentElement.dataset.theme === "dark"
                    ? "light"
                    : "dark";
            applyTheme(nextTheme, true);
        });
    }

    let lastPointerDownButton = null;

    document.addEventListener(
        "pointerdown",
        event => {
            lastPointerDownButton =
                event.target instanceof Element
                    ? event.target.closest("button")
                    : null;
        },
        true
    );

    document.addEventListener(
        "keydown",
        () => {
            lastPointerDownButton = null;
        },
        true
    );

    document.addEventListener("click", event => {
        const clickedButton =
            event.target instanceof Element
                ? event.target.closest("button")
                : null;
        const isPointerClick =
            event.detail > 0 ||
            (clickedButton !== null && clickedButton === lastPointerDownButton);

        lastPointerDownButton = null;

        if (!isPointerClick) {
            return;
        }

        if (clickedButton instanceof HTMLButtonElement) {
            clickedButton.blur();
        }

        if (document.activeElement instanceof HTMLButtonElement) {
            document.activeElement.blur();
        }
    });

    function handlePointerRelease() {
        const pressedButton = lastPointerDownButton;

        if (pressedButton instanceof HTMLButtonElement) {
            window.setTimeout(() => {
                if (document.activeElement === pressedButton) {
                    pressedButton.blur();
                }
            }, 0);
        }
    }

    document.addEventListener("pointerup", handlePointerRelease);
    document.addEventListener("pointercancel", handlePointerRelease);
})();
