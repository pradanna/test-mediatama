import { useEffect, useRef } from 'react';
import { router, usePage } from '@inertiajs/react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { ADMIN_TOUR_STEPS, CUSTOMER_TOUR_STEPS } from './tours';

export const TOUR_START_EVENT = 'mediatama:start-tour';

function isElementVisible(selector) {
    if (!selector) return true;
    const element = document.querySelector(selector);
    if (!element) return false;

    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') {
        return false;
    }

    return element.getClientRects().length > 0;
}

export function startOnboardingTour({ role, markComplete = false }) {
    const rawSteps = role === 'admin' ? ADMIN_TOUR_STEPS : CUSTOMER_TOUR_STEPS;
    const steps = rawSteps.filter((step) => !step.element || isElementVisible(step.element));

    if (steps.length === 0) return null;

    let completeSent = false;

    const driverObj = driver({
        showProgress: true,
        allowClose: true,
        nextBtnText: 'Lanjut',
        prevBtnText: 'Kembali',
        doneBtnText: 'Selesai',
        progressText: '{{current}} dari {{total}}',
        steps,
        onDestroyed: () => {
            if (markComplete && !completeSent) {
                completeSent = true;
                router.post('/tour/complete', {}, { preserveScroll: true, preserveState: true });
            }
        },
    });

    driverObj.drive();
    return driverObj;
}

export function useOnboardingTour(role) {
    const { props } = usePage();
    const user = props?.auth?.user;
    const tourCompleted = user?.tour_completed ?? true;
    const autoStartedRef = useRef(false);

    useEffect(() => {
        const handleManualStart = () => {
            startOnboardingTour({
                role,
                markComplete: tourCompleted === false,
            });
        };

        window.addEventListener(TOUR_START_EVENT, handleManualStart);

        const params = new URLSearchParams(window.location.search);
        const hasTourQuery = params.get('tour') === '1';

        let timerId = null;

        if (hasTourQuery) {
            params.delete('tour');
            const nextQuery = params.toString();
            const cleanUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
            window.history.replaceState({}, '', cleanUrl);

            timerId = setTimeout(() => {
                startOnboardingTour({
                    role,
                    markComplete: tourCompleted === false,
                });
            }, 300);
        } else if (tourCompleted === false && !autoStartedRef.current) {
            autoStartedRef.current = true;
            timerId = setTimeout(() => {
                startOnboardingTour({
                    role,
                    markComplete: true,
                });
            }, 300);
        }

        return () => {
            window.removeEventListener(TOUR_START_EVENT, handleManualStart);
            if (timerId) clearTimeout(timerId);
        };
    }, [role, tourCompleted]);
}
