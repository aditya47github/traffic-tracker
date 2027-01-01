(function() {
    const ENDPOINT = 'https://my-traffic-tracker.onrender.com';

    // 1. Generate or get Unique Visitor ID (यूजर की पहचान के लिए ID)
    let visitorId = localStorage.getItem('my_tracker_vid');
    if (!visitorId) {
        visitorId = 'vid_' + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('my_tracker_vid', visitorId);
    }

    // 2. Generate Session ID (एक विज़िट/सेशन की ID)
    let sessionId = sessionStorage.getItem('my_tracker_sid');
    if (!sessionId) {
        sessionId = 'sid_' + Date.now();
        sessionStorage.setItem('my_tracker_sid', sessionId);
    }

    // 3. Function to send data to server (सर्वर को डेटा भेजने का फंक्शन)
    function trackEvent(eventType) {
        const payload = {
            visitor_id: visitorId,
            session_id: sessionId,
            event_type: eventType,
            page_url: window.location.pathname,
            referrer: document.referrer || 'Direct'
        };

        // sendBeacon ensures data sends even if user closes tab
        if (navigator.sendBeacon) {
            const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
            navigator.sendBeacon(ENDPOINT, blob);
        } else {
            fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                keepalive: true
            });
        }
    }

    // Track Pageview automatically when page loads
    window.addEventListener('load', () => trackEvent('pageview'));

    // Expose global function for custom button clicks
    window.trackCustomEvent = trackEvent;
})();
