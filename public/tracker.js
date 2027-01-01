(function() {
    const BASE_URL = 'https://' + 'my-traffic-tracker' + '.onrender.com';
    const ENDPOINT = BASE_URL + '/api/collect';

    let visitorId = localStorage.getItem('my_tracker_vid');
    if (!visitorId) {
        visitorId = 'vid_' + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('my_tracker_vid', visitorId);
    }

    let sessionId = sessionStorage.getItem('my_tracker_sid');
    if (!sessionId) {
        sessionId = 'sid_' + Date.now();
        sessionStorage.setItem('my_tracker_sid', sessionId);
    }

    function trackEvent(eventType) {
        const payload = {
            visitor_id: visitorId,
            session_id: sessionId,
            event_type: eventType,
            page_url: window.location.pathname,
            referrer: document.referrer || 'Direct'
        };

        fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            keepalive: true
        }).catch(err => console.error('Tracker Error:', err));
    }

    window.addEventListener('load', () => trackEvent('pageview'));
    window.trackCustomEvent = trackEvent;
})();
