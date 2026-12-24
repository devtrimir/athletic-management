/**
 * Runs inside the written document, where React is gone: section checkboxes,
 * page orientation, and the Print and Back buttons.
 */
export function printScript(isSummaryReport: boolean): string {
    return `
        (function () {
            const isSummaryReport = ${isSummaryReport};

            function setOrientation(orientation) {
                const normalized = orientation === 'portrait' ? 'portrait' : 'landscape';
                const params = new URLSearchParams(window.location.search);
                params.set('page_mode', normalized);
                window.location.href =
                    window.location.pathname + '?' + params.toString();
            }

            const orientationControls = [
                'portrait',
                'landscape',
            ]
                .map((orientation) => {
                    const element = document.querySelector(
                        '[data-print-orientation="' +
                            orientation +
                            '"]',
                    );

                    return element instanceof HTMLInputElement
                        ? element
                        : null;
                })
                .filter((element) => element !== null);

            orientationControls.forEach((control) => {
                control?.addEventListener('change', function () {
                    if (!control.checked) {
                        return;
                    }

                    orientationControls.forEach((other) => {
                        if (other !== control) {
                            other.checked = false;
                        }
                    });

                    setOrientation(control.dataset.printOrientation);
                });
            });

            if (orientationControls.length === 1) {
                orientationControls[0].checked = true;
            } else if (
                !orientationControls.some((control) => control.checked)
            ) {
                orientationControls.forEach((control) => {
                    control.checked = control.dataset.printOrientation === 'landscape';
                });
            }

            function navigateBackToListing() {
                const currentParams = new URLSearchParams(
                    window.location.search,
                );
                const backParams = new URLSearchParams();
                const sessionId = currentParams.get('filter[session_id]');

                if (sessionId) {
                    backParams.set('filter[session_id]', sessionId);
                }

                const query = backParams.toString();

                window.location.href =
                    '/teams' + (query ? '?' + query : '');
            }

            if (isSummaryReport) {
                document
                    .getElementById('team-print-btn')
                    ?.addEventListener('click', function () {
                        window.print();
                    });
                document
                    .getElementById('team-print-back-btn')
                    ?.addEventListener('click', function () {
                        navigateBackToListing();
                    });

                return;
            }

            const controls = [
                'all',
                'gd',
                'sport_quota',
                'coaches',
                'removed',
            ].map((key) => {
                const element =
                    document.querySelector(
                        '[data-print-toggle="' + key + '"]',
                    );

                return {
                    key,
                    element:
                        element instanceof HTMLInputElement
                            ? element
                    : null,
                };
            });

            const playerSectionKeys = new Set([
                'all',
                'gd',
                'sport_quota',
            ]);

            function selectedSections() {
                return controls
                    .filter((control) => control.element?.checked)
                    .map((control) => control.key);
            }

            function syncSections() {
                const selected = new Set(selectedSections());
                const selectedPlayerSection =
                    controls.find(
                        (control) =>
                            playerSectionKeys.has(control.key) &&
                            control.element?.checked,
                    )?.key ?? 'all';

                controls.forEach((control) => {
                    const targets = document.querySelectorAll(
                        control.key === 'removed'
                            ? '[data-print-section^="removed-"]'
                            : '[data-print-section="' +
                                  control.key +
                                  '"]',
                    );

                    if (!targets.length) {
                        return;
                    }

                    targets.forEach((target) => {
                        if (target instanceof HTMLElement) {
                            const shouldShow =
                                control.key === 'removed'
                                    ? selected.has('removed') &&
                                      target.dataset.printSection ===
                                          'removed-' +
                                              selectedPlayerSection
                                    : selected.has(control.key);

                            target.style.display = shouldShow
                                ? 'block'
                                : 'none';
                        }
                    });
                });
            }

            function ensureSelection() {
                const playerSelections = controls.filter(
                    (control) =>
                        playerSectionKeys.has(control.key) &&
                        control.element?.checked,
                );

                if (playerSelections.length === 0) {
                    const activeSection = controls.find(
                        (control) => control.key === 'all',
                    )?.element;

                    if (activeSection) {
                        activeSection.checked = true;
                    }
                } else if (playerSelections.length > 1) {
                    const primaryPlayerKey = playerSelections.find(
                        (control) => control.key === 'all',
                    )
                        ? 'all'
                        : playerSelections[0].key;

                    controls.forEach((control) => {
                        if (
                            playerSectionKeys.has(control.key) &&
                            control.element
                        ) {
                            control.element.checked =
                                control.key === primaryPlayerKey;
                        }
                    });
                }

                const anyChecked = controls.some(
                    (control) => control.element?.checked,
                );

                if (!anyChecked && controls[0]?.element) {
                    controls[0].element.checked = true;
                }

                syncSections();
            }

            function applySectionSelectionsFromControls() {
                const selected = controls
                    .filter((control) => control.element?.checked)
                    .map((control) => control.key);

                const next = new URLSearchParams(window.location.search);

                next.set(
                    'print_sections',
                    selected.length ? selected.join(',') : 'all',
                );

                window.location.href =
                    window.location.pathname + '?' + next.toString();
            }

            controls.forEach((control) => {
                control.element?.addEventListener('change', () => {
                    if (
                        playerSectionKeys.has(control.key) &&
                        control.element?.checked
                    ) {
                        controls.forEach((item) => {
                            if (
                                item.key !== control.key &&
                                playerSectionKeys.has(item.key) &&
                                item.element
                            ) {
                                item.element.checked = false;
                            }
                        });
                    }

                    const hasAnyPlayerChecked = controls.some(
                        (item) =>
                            playerSectionKeys.has(item.key) &&
                            item.element?.checked,
                    );

                    if (!hasAnyPlayerChecked) {
                        if (control.element) {
                            control.element.checked = true;
                        }
                    }

                    syncSections();
                    applySectionSelectionsFromControls();
                });
            });

            ensureSelection();

            document
                .getElementById('team-print-btn')
                ?.addEventListener('click', function () {
                    window.print();
                });
            document
                .getElementById('team-print-back-btn')
                ?.addEventListener('click', function () {
                    navigateBackToListing();
                });
        })();
    `;
}
